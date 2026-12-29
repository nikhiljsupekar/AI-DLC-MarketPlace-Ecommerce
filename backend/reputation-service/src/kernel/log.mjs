// Structured JSON log lines: only allow-listed fields are written, so a card number or a token never reaches the log (SC-7).
const ALLOWED = new Set(['operation', 'status', 'request_id', 'event_type', 'subject_id', 'attempt', 'reason_code', 'duration_ms']);

export function createLogger(service, sink) {
  const write = (severity, message, fields) => {
    const line = { severity, service, message };
    for (const [name, value] of Object.entries(fields)) if (ALLOWED.has(name)) line[name] = value;
    sink(JSON.stringify(line));
  };
  return {
    info: (message, fields) => write('INFO', message, fields),
    warn: (message, fields) => write('WARNING', message, fields),
    error: (message, fields) => write('ERROR', message, fields),
  };
}
