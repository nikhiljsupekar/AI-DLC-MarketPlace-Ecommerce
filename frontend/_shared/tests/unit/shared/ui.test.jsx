import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { ApiProblem } from '../../../src/shared/api-core.js';
import { go, useHashPath } from '../../../src/shared/router.js';
import { useResource } from '../../../src/shared/use-resource.js';
import { Alert, Button, DataTable, Dialog, EmptyState, Loading, PagedTable, PriceDisplay, Rating, ReasonDialog, ResourceView, Screen, Select, StatusBadge, TextInput, useAction } from '../../../src/shared/ui.jsx';

describe('shared components', () => {
  test('COV-SUI-1 simple components carry their data-component marker, text and state', () => {
    render(
      <div>
        <Button variant="primary" busy={false}>Save</Button>
        <Button variant="danger" busy>Saving</Button>
        <Alert kind="info">Note</Alert>
        <Loading label="Loading" />
        <EmptyState title="Nothing" text="Add one" action={<a href="#/x">Add</a>} />
        <StatusBadge status="pending" />
        <PriceDisplay minor={1999} currency="USD" />
        <Rating average={4.5} count={3} />
        <Rating count={0} />
      </div>,
    );
    expect(screen.getByRole('button', { name: 'Save' })).not.toBeDisabled();
    expect(screen.getByRole('button', { name: 'Saving' })).toBeDisabled();
    expect(screen.getByRole('alert').textContent).toBe('Note');
    expect(screen.getByRole('status').textContent).toBe('Loading');
    expect(screen.getByText('Nothing').closest('[data-component="empty-state"]')).not.toBeNull();
    expect(screen.getByText('pending').className).toContain('badge-pending');
    expect(screen.getByText('$19.99')).toBeTruthy();
    expect(screen.getByLabelText('Rating: 4.5 of 5 (3)')).toBeTruthy();
    expect(screen.getByLabelText('Rating: No ratings yet')).toBeTruthy();
  });

  test('COV-SUI-2 form fields connect the label, the value, the hint and the error and pass changes up', () => {
    const changes = [];
    render(
      <div>
        <TextInput label="Name" id="n" value="Ada" onChange={(v) => changes.push(v)} hint="Your name" error="" type="text" />
        <TextInput label="About" id="a" value="" onChange={(v) => changes.push(v)} hint="" error="Required" multiline />
        <Select label="Kind" id="k" value="b" onChange={(v) => changes.push(v)} options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} />
      </div>,
    );
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Bo' } });
    fireEvent.change(screen.getByLabelText('About'), { target: { value: 'x' } });
    fireEvent.change(screen.getByLabelText('Kind'), { target: { value: 'a' } });
    expect(changes).toEqual(['Bo', 'x', 'a']);
    expect(screen.getByLabelText('About').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByLabelText('Name').getAttribute('aria-invalid')).toBe('false');
    expect(screen.getByText('Your name')).toBeTruthy();
  });

  test('COV-SUI-3 a screen has a main heading and the marker given by the caller', () => {
    render(<Screen title="Orders" data-screen="SCR-99"><p>body</p></Screen>);
    expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-99');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Orders');
  });

  test('COV-SUI-4 a resource view shows loading, the error with a retry, the empty state and the data', async () => {
    const reload = vi.fn();
    const empty = { title: 'None', text: 'Nothing here', action: null };
    const view = (resource) => render(<ResourceView resource={resource} isEmpty={(d) => d.length === 0} empty={empty} loadingLabel="Please wait">{(d) => <p>{d.join(',')}</p>}</ResourceView>);
    view({ status: 'loading' });
    expect(screen.getByText('Please wait')).toBeTruthy();
    cleanupAll();
    view({ status: 'error', error: new ApiProblem(409, { detail: 'Refused for a reason' }), reload });
    expect(screen.getByRole('alert').textContent).toBe('Refused for a reason');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(reload).toHaveBeenCalled();
    cleanupAll();
    view({ status: 'ready', data: [] });
    expect(screen.getByText('Nothing here')).toBeTruthy();
    cleanupAll();
    view({ status: 'ready', data: ['a', 'b'] });
    expect(screen.getByText('a,b')).toBeTruthy();
  });

  test('COV-SUI-5 a data table renders its caption, headers and one row per item', () => {
    render(<DataTable caption="People" columns={[{ key: 'n', label: 'Name', render: (r) => r.name }]} rows={[{ id: 1, name: 'Ada' }, { id: 2, name: 'Bo' }]} rowKey={(r) => r.id} />);
    expect(screen.getByRole('table', { name: 'People' })).toBeTruthy();
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeTruthy();
  });

  test('COV-SUI-5c the rebrand options: a floating alert is a toast, loading can show skeleton blocks and a screen can carry a hero above its title', () => {
    render(
      <div>
        <Alert kind="success" floating>Added</Alert>
        <Alert kind="info">Plain</Alert>
        <Loading label="Loading cards" skeleton />
        <Loading label="Loading text" />
        <Screen title="Home" hero={<section aria-label="Welcome">Hero</section>}>Body</Screen>
      </div>,
    );
    expect(screen.getByText('Added').className).toContain('alert-floating');
    expect(screen.getByText('Plain').className).not.toContain('alert-floating');
    expect(document.querySelectorAll('.skeleton')).toHaveLength(3);
    expect(screen.getByText('Loading text').parentElement.querySelector('.skeleton-row')).toBeNull();
    const main = screen.getByRole('main');
    expect(main.firstElementChild.getAttribute('aria-label')).toBe('Welcome');
    expect(main.querySelector('h1').textContent).toBe('Home');
  });

  test('COV-SUI-5b D-10 a data table sits in a keyboard-reachable scroll region so a wide table never widens the page', () => {
    render(<DataTable caption="People" columns={[{ key: 'n', label: 'Name', render: (r) => r.name }]} rows={[{ id: 1, name: 'Ada' }]} rowKey={(r) => r.id} />);
    const region = screen.getByRole('region', { name: 'People' });
    expect(region.className).toBe('table-scroll');
    expect(region.getAttribute('tabindex')).toBe('0');
    expect(region.contains(screen.getByRole('table', { name: 'People' }))).toBe(true);
  });

  test('COV-SUI-6 a paged table reads one cursor page at a time and goes back and forth', async () => {
    const pages = { undefined: { items: [{ id: 'a' }], next_page_token: 't1' }, t1: { items: [{ id: 'b' }] } };
    const load = vi.fn(async ({ page_token: token }) => pages[token]);
    render(<PagedTable load={load} pageSize={1} columns={[{ key: 'id', label: 'Id', render: (r) => r.id }]} rowKey={(r) => r.id} caption="Items" empty={{ title: 'Empty', text: 'None' }} deps={[]} />);
    await screen.findByText('a');
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByText('1 per page')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    await screen.findByText('b');
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    await screen.findByText('a');
    expect(load).toHaveBeenLastCalledWith({ page_size: 1, page_token: undefined });
  });

  test('COV-SUI-7 a paged table shows the empty state for an empty list', async () => {
    render(<PagedTable load={async () => ({ items: [] })} pageSize={20} columns={[]} rowKey={() => 'x'} caption="Items" empty={{ title: 'Empty list', text: 'Nothing yet' }} deps={[]} />);
    expect((await screen.findByText('Empty list')).textContent).toBe('Empty list');
  });

  test('COV-SUI-8 the reason dialog keeps the confirm control disabled until the reason has 10 characters, confirms with the trimmed reason and closes with Escape', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(<ReasonDialog title="Reject application" confirmLabel="Reject" busy={false} error="" onConfirm={onConfirm} onCancel={onCancel} />);
    const confirm = screen.getByRole('button', { name: 'Reject' });
    expect(confirm).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Reason'), { target: { value: '123456789' } });
    expect(confirm).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Reason'), { target: { value: ' 1234567890 ' } });
    expect(confirm).not.toBeDisabled();
    fireEvent.click(confirm);
    expect(onConfirm).toHaveBeenCalledWith('1234567890');
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Enter' });
    expect(onCancel).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  test('COV-SUI-8b D-09 a dialog takes focus when it opens, so Escape typed on the keyboard closes it', () => {
    const onCancel = vi.fn();
    render(<Dialog title="Unpublish" onCancel={onCancel}><p>Sure?</p></Dialog>);
    expect(document.activeElement).toBe(screen.getByRole('dialog', { name: 'Unpublish' }));
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  test('COV-SUI-9 a dialog for an answer that is not an operator action can ask for a shorter reason and says nothing about the audit record', () => {
    render(<ReasonDialog title="Decline" confirmLabel="Decline" busy={false} error="" minLength={1} onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.getByText('At least 1 characters.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Decline' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Reason'), { target: { value: 'x' } });
    expect(screen.getByRole('button', { name: 'Decline' })).not.toBeDisabled();
  });

  test('COV-SUI-10 the reason dialog shows the refusal of an action', () => {
    render(<ReasonDialog title="Remove" confirmLabel="Remove" busy error="The audit record is unavailable" onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.getByRole('alert').textContent).toBe('The audit record is unavailable');
  });
});

function cleanupAll() {
  document.body.innerHTML = '';
}

describe('shared hooks', () => {
  test('COV-SUI-11 useResource loads, reports an error and reloads, and ignores a slower earlier answer', async () => {
    const slow = {};
    const loader = vi.fn((arg) => new Promise((resolve, reject) => { slow[arg] = { resolve, reject }; }));
    const { result, rerender } = renderHook(({ arg }) => useResource(() => loader(arg), [arg]), { initialProps: { arg: 'a' } });
    expect(result.current.status).toBe('loading');
    rerender({ arg: 'b' });
    await act(async () => { slow.b.resolve('B'); });
    await act(async () => { slow.a.resolve('A'); });
    expect(result.current).toMatchObject({ status: 'ready', data: 'B' });
    rerender({ arg: 'c' });
    await act(async () => { slow.c.reject(new Error('down')); });
    expect(result.current.status).toBe('error');
    rerender({ arg: 'd' });
    await act(async () => { slow.d.resolve('D'); });
    rerender({ arg: 'e' });
    await act(async () => { slow.d.reject(new Error('late failure')); });
    await act(async () => { slow.e.resolve('E'); });
    expect(result.current.data).toBe('E');
    await act(async () => { result.current.reload(); });
    expect(loader).toHaveBeenCalledTimes(6);
  });

  test('COV-SUI-12 useAction reports busy, the result and the reason of a failure', async () => {
    const run = vi.fn(async (value) => { if (value === 'bad') throw new ApiProblem(409, { detail: 'Refused' }); return `ok ${value}`; });
    const { result } = renderHook(() => useAction(run));
    expect(result.current).toMatchObject({ busy: false, error: '', result: null });
    let outcome;
    await act(async () => { outcome = await result.current.submit('good'); });
    expect(outcome).toBe('ok good');
    expect(result.current.result).toBe('ok good');
    await act(async () => { outcome = await result.current.submit('bad'); });
    expect(outcome).toBeNull();
    expect(result.current).toMatchObject({ busy: false, error: 'Refused', result: null });
  });

  test('COV-SUI-13 useHashPath follows the address fragment', async () => {
    window.location.hash = '';
    const { result } = renderHook(() => useHashPath());
    expect(result.current).toBe('/');
    act(() => go('/orders/o1'));
    await waitFor(() => expect(result.current).toBe('/orders/o1'));
  });
});
