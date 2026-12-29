import { useEffect, useRef, useState } from 'react';
import { BRANDS, applyBrand, readBrand, saveBrand } from './brand.js';
import { useCountUp } from './motion.js';
import { messageOf } from './api-core.js';
import { MIN_REASON, formatMoney } from './format.js';
import { useResource } from './use-resource.js';

// Components of the design system (docs/design/components): they use the classes of styles/app.css, which use design tokens only.

export function Button({ variant, busy, children, ...rest }) {
  return (
    <button className={`btn btn-${variant}`} data-component="button" aria-busy={busy} disabled={busy || rest.disabled} {...rest}>
      {children}
    </button>
  );
}

// floating: shown as a toast in the corner of the screen (a confirmation that should not move the page).
export function Alert({ kind, floating, children }) {
  return (
    <div role="alert" className={`alert alert-${kind}${floating ? ' alert-floating' : ''}`} data-component="alert">
      {children}
    </div>
  );
}

// skeleton: grey blocks that shimmer where a list of cards will appear.
// A confirmation in the corner that goes away by itself after ms milliseconds (a bar shows the time left).
export function Toast({ kind, onClose, ms = 6000, children }) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const timer = setTimeout(() => close.current(), ms);
    return () => clearTimeout(timer);
  }, [ms]);
  return (
    <Alert kind={kind} floating>
      {children}
      <span className="toast-bar" style={{ animationDuration: `${ms}ms` }} aria-hidden="true" />
    </Alert>
  );
}

// Colour theme switcher: one round swatch per theme; the choice is kept in the browser.
export function ThemePicker() {
  const storage = () => window.localStorage;
  const [brand, setBrand] = useState(() => readBrand(storage));
  useEffect(() => applyBrand(document.documentElement, brand), [brand]);
  const pick = (id) => {
    saveBrand(storage, id);
    setBrand(id);
  };
  return (
    <div role="group" aria-label="Colour theme" className="theme-picker" data-component="theme-picker">
      {BRANDS.map((b) => (
        <button key={b.id} type="button" className="swatch" aria-pressed={b.id === brand} aria-label={b.label} title={b.label} style={{ '--swatch-a': b.swatch[0], '--swatch-b': b.swatch[1] }} onClick={() => pick(b.id)} />
      ))}
    </div>
  );
}

export function Loading({ label, skeleton }) {
  return (
    <div data-component="loading">
      <p role="status" className="muted">
        {label}
      </p>
      {skeleton ? (
        <div className="skeleton-row" aria-hidden="true">
          <div className="skeleton" />
          <div className="skeleton" />
          <div className="skeleton" />
        </div>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <section className="empty-state" data-component="empty-state">
      <h2>{title}</h2>
      <p>{text}</p>
      {action}
    </section>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={`badge badge-${status}`} data-component="status-badge">
      {status}
    </span>
  );
}

// animate: when the amount changes, the number counts to the new amount instead of jumping.
export function PriceDisplay({ minor, currency, animate }) {
  const shown = useCountUp(minor, Boolean(animate));
  return (
    <span className="price" data-component="price-display">
      {formatMoney(shown, currency)}
    </span>
  );
}

export function Rating({ average, count }) {
  const text = average === undefined ? 'No ratings yet' : `${average} of 5 (${count})`;
  return (
    <span className="rating" data-component="rating" aria-label={`Rating: ${text}`}>
      {text}
    </span>
  );
}

export function Field({ label, id, hint, error, children }) {
  return (
    <div className="field" data-component="form-field">
      <label htmlFor={id}>{label}</label>
      {children}
      <span className="muted">{hint}</span>
      <span className="field-error" aria-live="polite">
        {error}
      </span>
    </div>
  );
}

// A focused number box changes its value when the mouse wheel turns over it while the page scrolls; losing the focus first stops that.
export const blurOnWheel = (event) => event.currentTarget.blur();

export function TextInput({ label, id, value, onChange, hint, error, type, multiline }) {
  const common = { id, value, 'aria-invalid': error !== '', onChange: (event) => onChange(event.target.value) };
  return (
    <Field label={label} id={id} hint={hint} error={error}>
      {multiline ? <textarea data-component="textarea" rows={4} {...common} /> : <input data-component="text-input" type={type} onWheel={blurOnWheel} {...common} />}
    </Field>
  );
}

export function Select({ label, id, value, onChange, options }) {
  return (
    <Field label={label} id={id} hint="" error="">
      <select id={id} data-component="select" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

// The page of a screen: the title is the main heading and the root carries the data-screen marker given by the caller.
// hero: an optional banner above the page title (the home page).
export function Screen({ title, hero, children, ...rest }) {
  return (
    <main className="screen" {...rest}>
      {hero}
      <h1>{title}</h1>
      {children}
    </main>
  );
}

// Shows the state of a resource: loading, the error with a retry, the empty state or the data.
export function ResourceView({ resource, isEmpty, empty, loadingLabel, skeleton, children }) {
  if (resource.status === 'loading') return <Loading label={loadingLabel} skeleton={skeleton} />;
  if (resource.status === 'error') {
    return (
      <div>
        <Alert kind="error">{messageOf(resource.error)}</Alert>
        <Button variant="secondary" onClick={resource.reload}>
          Try again
        </Button>
      </div>
    );
  }
  if (isEmpty(resource.data)) return <EmptyState title={empty.title} text={empty.text} action={empty.action} />;
  return children(resource.data);
}

export function DataTable({ caption, columns, rows, rowKey }) {
  return (
    <div className="table-scroll" role="region" aria-label={caption} tabIndex={0}>
    <table className="table" data-component="data-table">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.key} scope="col">
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={rowKey(row)}>
            {columns.map((c) => (
              <td key={c.key}>{c.render(row)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}

// A table of one page of a list, server side: the cursor pages are read one at a time with the stated page size (UX list rule).
export function PagedTable({ load, pageSize, columns, rowKey, caption, empty, deps }) {
  const [tokens, setTokens] = useState([undefined]);
  const token = tokens[tokens.length - 1];
  const resource = useResource(() => load({ page_size: pageSize, page_token: token }), [...deps, token]);
  return (
    <ResourceView resource={resource} isEmpty={(page) => page.items.length === 0} empty={empty} loadingLabel="Loading the list">
      {(page) => (
        <div>
          <DataTable caption={caption} columns={columns} rows={page.items} rowKey={rowKey} />
          <nav className="row" aria-label="Pages" data-component="pagination">
            <Button variant="secondary" disabled={tokens.length === 1} onClick={() => setTokens(tokens.slice(0, -1))}>
              Previous page
            </Button>
            <span className="muted">{`${pageSize} per page`}</span>
            <Button variant="secondary" disabled={page.next_page_token === undefined} onClick={() => setTokens([...tokens, page.next_page_token])}>
              Next page
            </Button>
          </nav>
        </div>
      )}
    </ResourceView>
  );
}

// A modal dialog: focus moves into it when it opens (so the keyboard reaches it) and Escape closes it.
export function Dialog({ title, onCancel, children }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.focus();
  }, []);
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="dialog" data-component="modal-dialog" onKeyDown={(event) => event.key === 'Escape' && onCancel()}>
      {children}
    </div>
  );
}

// A dialog for an operator action: the confirm control stays disabled until the reason has at least 10 characters (audited for 12 months).
export function ReasonDialog({ title, confirmLabel, busy, error, onConfirm, onCancel, minLength = MIN_REASON }) {
  const [reason, setReason] = useState('');
  return (
    <Dialog title={title} onCancel={onCancel}>
      <h2>{title}</h2>
      <TextInput label="Reason" id="reason" value={reason} onChange={setReason} hint={`At least ${minLength} characters.${minLength >= MIN_REASON ? ' The reason is kept in the audit record for 12 months.' : ''}`} error="" multiline />
      {error === '' ? null : <Alert kind="error">{error}</Alert>}
      <div className="row">
        <Button variant="primary" busy={busy} disabled={reason.trim().length < minLength} onClick={() => onConfirm(reason.trim())}>
          {confirmLabel}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </Dialog>
  );
}

// A form that keeps what the person typed when the request fails and shows the reason it was refused.
export function useAction(run) {
  const [state, setState] = useState({ busy: false, error: '', result: null });
  async function submit(...args) {
    setState({ busy: true, error: '', result: null });
    try {
      const result = await run(...args);
      setState({ busy: false, error: '', result });
      return result;
    } catch (error) {
      setState({ busy: false, error: messageOf(error), result: null });
      return null;
    }
  }
  return { ...state, submit };
}
