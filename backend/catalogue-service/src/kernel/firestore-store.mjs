import { AlreadyExists, TxConflict } from './errors.mjs';

// Adapter from the document store interface to Firestore (ADR-0003, database not yet confirmed by the user: OD-1).
// Only this file knows the database, so a different database replaces one file. Each document carries its own id field.
const ALREADY_EXISTS = 6;
const ABORTED = 10;

function translate(err) {
  if (err.code === ALREADY_EXISTS) return new AlreadyExists(err.message);
  if (err.code === ABORTED) return new TxConflict(err.message);
  return err;
}

async function guarded(action) {
  try {
    return await action();
  } catch (err) {
    throw translate(err);
  }
}

export function createFirestoreStore(db) {
  const ref = (col, id) => db.collection(col).doc(id);
  const query = (col, options) => {
    let q = db.collection(col);
    for (const [field, op, value] of options.where) q = q.where(field, op, value);
    return q;
  };
  return {
    async get(col, id) {
      const snap = await ref(col, id).get();
      return snap.exists ? snap.data() : null;
    },
    create: (col, id, doc) => guarded(() => ref(col, id).create(doc)),
    set: (col, id, doc) => guarded(() => ref(col, id).set(doc)),
    delete: (col, id) => guarded(() => ref(col, id).delete()),
    async list(col, options) {
      let q = query(col, options);
      for (const [field, dir] of options.orderBy) q = q.orderBy(field, dir);
      if (options.offset !== undefined) q = q.offset(options.offset);
      if (options.limit !== undefined) q = q.limit(options.limit);
      const snap = await q.get();
      return snap.docs.map((d) => d.data());
    },
    async count(col, where) {
      const snap = await query(col, { where }).count().get();
      return snap.data().count;
    },
    // Firestore refuses a read after a write inside one transaction (and a read never sees the transaction's own writes), but the services read and write in the
    // order that suits them: the writes are therefore kept and handed to Firestore when the function has finished reading (found on the first real deployment).
    transaction: (fn) => guarded(() => db.runTransaction(async (t) => {
      const writes = [];
      const result = await fn({
        async get(col, id) {
          const snap = await t.get(ref(col, id));
          return snap.exists ? snap.data() : null;
        },
        create: (col, id, doc) => { writes.push(() => t.create(ref(col, id), doc)); },
        set: (col, id, doc) => { writes.push(() => t.set(ref(col, id), doc)); },
        delete: (col, id) => { writes.push(() => t.delete(ref(col, id))); },
      });
      for (const write of writes) write();
      return result;
    })),
  };
}
