import { AlreadyExists, TxConflict } from './errors.mjs';

// In-memory document store with the same interface as the Firestore adapter: used by unit tests and the local stand-in.
// Transactions are optimistic: a commit fails with TxConflict when a document it read has changed.
const OPS = {
  '==': (a, b) => a === b,
  '>=': (a, b) => a >= b,
  '<=': (a, b) => a <= b,
  'array-contains': (a, b) => Array.isArray(a) && a.includes(b),
};

function compare(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

export function createMemoryStore() {
  const cols = new Map();
  const versions = new Map();
  const table = (col) => {
    if (!cols.has(col)) cols.set(col, new Map());
    return cols.get(col);
  };
  const key = (col, id) => `${col}/${id}`;
  const bump = (col, id) => versions.set(key(col, id), (versions.get(key(col, id)) || 0) + 1);
  const read = (col, id) => {
    const doc = table(col).get(id);
    return doc === undefined ? null : structuredClone(doc);
  };
  const write = (col, id, doc) => {
    table(col).set(id, structuredClone(doc));
    bump(col, id);
  };
  const filtered = (col, where) => [...table(col).values()].filter((doc) => where.every(([f, op, v]) => OPS[op](doc[f], v)));
  const store = {
    async get(col, id) {
      return read(col, id);
    },
    async create(col, id, doc) {
      if (table(col).has(id)) throw new AlreadyExists(key(col, id));
      write(col, id, doc);
    },
    async set(col, id, doc) {
      write(col, id, doc);
    },
    async delete(col, id) {
      table(col).delete(id);
      bump(col, id);
    },
    async list(col, options) {
      let docs = filtered(col, options.where);
      for (const [field, dir] of [...options.orderBy].reverse()) docs = docs.sort((a, b) => (dir === 'desc' ? -1 : 1) * compare(a[field], b[field]));
      const start = options.offset === undefined ? 0 : options.offset;
      const end = options.limit === undefined ? undefined : start + options.limit;
      return docs.slice(start, end).map((d) => structuredClone(d));
    },
    async count(col, where) {
      return filtered(col, where).length;
    },
    async transaction(fn) {
      const seen = new Map();
      const staged = [];
      const tx = {
        async get(col, id) {
          seen.set(key(col, id), versions.get(key(col, id)) || 0);
          return read(col, id);
        },
        create(col, id, doc) {
          staged.push(['create', col, id, doc]);
        },
        set(col, id, doc) {
          staged.push(['set', col, id, doc]);
        },
        delete(col, id) {
          staged.push(['delete', col, id]);
        },
      };
      const result = await fn(tx);
      for (const [k, v] of seen) if ((versions.get(k) || 0) !== v) throw new TxConflict(k);
      for (const [kind, col, id, doc] of staged) if (kind === 'create' && table(col).has(id)) throw new AlreadyExists(key(col, id));
      for (const [kind, col, id, doc] of staged) {
        if (kind === 'delete') store.delete(col, id);
        else write(col, id, doc);
      }
      return result;
    },
  };
  return store;
}
