import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { TextInput } from '../../../src/shared/ui.jsx';

describe('number boxes and the mouse wheel', () => {
  test('COV-SUI-30 a focused number box loses the focus when the wheel turns over it, so the page scroll cannot change its value', () => {
    render(<TextInput label="Quantity" id="q" value="3" onChange={() => {}} hint="" error="" type="number" />);
    const box = screen.getByLabelText('Quantity');
    box.focus();
    expect(document.activeElement).toBe(box);
    fireEvent.wheel(box, { deltaY: 100 });
    expect(document.activeElement).not.toBe(box);
    expect(box.value).toBe('3');
  });
});
