// A toast someone is reading must not vanish under them: the auto-hide
// countdown waits while the pointer is over it or focus is inside it.
import { afterEach, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import { AppToast } from '../src/components/ui/AppToast';

afterEach(() => vi.useRealTimers());

function mount(onClose: () => void) {
  render(
    <LanguageProvider>
      <AppToast open onClose={onClose} severity="error" message="Sign-in failed." autoHideDuration={1000} />
    </LanguageProvider>,
  );
  return screen.getByRole('alert');
}

it('waits while the pointer is over the toast, then counts down again', () => {
  vi.useFakeTimers();
  const onClose = vi.fn();
  const region = mount(onClose);
  fireEvent.mouseEnter(region);
  act(() => { vi.advanceTimersByTime(5000); });
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.mouseLeave(region);
  act(() => { vi.advanceTimersByTime(1000); });
  expect(onClose).toHaveBeenCalledTimes(1);
});

it('waits while focus is inside the toast', () => {
  vi.useFakeTimers();
  const onClose = vi.fn();
  const region = mount(onClose);
  const dismiss = screen.getByRole('button', { name: 'Dismiss' });
  act(() => dismiss.focus());
  act(() => { vi.advanceTimersByTime(5000); });
  expect(onClose).not.toHaveBeenCalled();
  act(() => dismiss.blur());
  act(() => { vi.advanceTimersByTime(1000); });
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(region).toBeInTheDocument();
});

it('still hides on time when nobody is on it', () => {
  vi.useFakeTimers();
  const onClose = vi.fn();
  mount(onClose);
  act(() => { vi.advanceTimersByTime(1000); });
  expect(onClose).toHaveBeenCalledTimes(1);
});
