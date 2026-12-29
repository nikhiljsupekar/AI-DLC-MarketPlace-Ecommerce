// Input validation by field specification: the function validates every input itself (SC-17).
// A spec is { type, required, min, max, pattern, enum, format, items, fields, default }.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function check(value, spec, path, errors, coerce) {
  let v = value;
  if (coerce && typeof v === 'string' && (spec.type === 'integer' || spec.type === 'number') && v.trim() !== '') v = Number(v);
  if (coerce && typeof v === 'string' && spec.type === 'boolean' && (v === 'true' || v === 'false')) v = v === 'true';
  const bad = (message) => errors.push({ field: path, message });
  if (spec.type === 'string') {
    if (typeof v !== 'string') return bad('must be a string');
    if (spec.min !== undefined && v.length < spec.min) bad(`must have at least ${spec.min} characters`);
    if (spec.max !== undefined && v.length > spec.max) bad(`must have at most ${spec.max} characters`);
    if (spec.pattern && !spec.pattern.test(v)) bad('has an invalid format');
    if (spec.format === 'email' && !EMAIL.test(v)) bad('must be an email address');
    if (spec.format === 'uuid' && !UUID.test(v)) bad('must be a UUID');
    if (spec.enum && !spec.enum.includes(v)) bad(`must be one of ${spec.enum.join(', ')}`);
  } else if (spec.type === 'integer' || spec.type === 'number') {
    if (typeof v !== 'number' || !Number.isFinite(v) || (spec.type === 'integer' && !Number.isInteger(v))) return bad(`must be ${spec.type === 'integer' ? 'a whole number' : 'a number'}`);
    if (spec.min !== undefined && v < spec.min) bad(`must be at least ${spec.min}`);
    if (spec.max !== undefined && v > spec.max) bad(`must be at most ${spec.max}`);
  } else if (spec.type === 'boolean') {
    if (typeof v !== 'boolean') return bad('must be true or false');
    if (spec.enum && !spec.enum.includes(v)) bad(`must be ${spec.enum.join(', ')}`);
  } else if (spec.type === 'array') {
    if (!Array.isArray(v)) return bad('must be a list');
    if (spec.max !== undefined && v.length > spec.max) bad(`must have at most ${spec.max} items`);
    v.forEach((item, i) => check(item, spec.items, `${path}[${i}]`, errors, false));
  } else {
    if (v === null || typeof v !== 'object' || Array.isArray(v)) return bad('must be an object');
    for (const [name, sub] of Object.entries(spec.fields)) {
      if (v[name] === undefined) {
        if (sub.required) errors.push({ field: `${path}.${name}`, message: 'is required' });
      } else check(v[name], sub, `${path}.${name}`, errors, false);
    }
  }
  return v;
}

// Returns { errors, value }: query values are coerced from text, defaults are applied.
export function validate(input, specs, options) {
  const errors = [];
  const value = {};
  for (const [name, spec] of Object.entries(specs)) {
    const raw = input[name];
    if (raw === undefined || raw === '') {
      if (spec.required) errors.push({ field: name, message: 'is required' });
      else if (spec.default !== undefined) value[name] = spec.default;
    } else {
      const before = errors.length;
      const checked = check(raw, spec, name, errors, options.coerce);
      if (errors.length === before) value[name] = options.coerce && spec.type !== 'string' && spec.type !== 'object' ? checked : raw;
    }
  }
  return { errors, value };
}
