import { afterEach, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ColorModeProvider, useColorMode } from '../src/theme/ColorModeContext';

// Until the learner picks a mode, the page follows the system colour scheme
// live and stores nothing; the toggle is what stores a choice.

const KEY = 'devquiz:color-mode';
let listeners: Array<(event: { matches: boolean }) => void> = [];
const original = window.matchMedia;

function stubSystem(dark: boolean) {
  listeners = [];
  window.matchMedia = vi.fn((query: string) => ({
    matches: query.includes('dark') ? dark : false,
    media: query,
    onchange: null,
    addEventListener: (_: string, listener: (event: { matches: boolean }) => void) => { listeners.push(listener); },
    removeEventListener: (_: string, listener: (event: { matches: boolean }) => void) => { listeners = listeners.filter((one) => one !== listener); },
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

function Probe() {
  const { mode, toggle } = useColorMode();
  return <button type="button" onClick={toggle}>{mode}</button>;
}

afterEach(() => {
  window.matchMedia = original;
  localStorage.clear();
});

it('follows a system switch to dark without storing it', () => {
  stubSystem(false);
  render(<ColorModeProvider><Probe /></ColorModeProvider>);
  expect(screen.getByRole('button')).toHaveTextContent('light');
  act(() => listeners.forEach((listener) => listener({ matches: true })));
  expect(screen.getByRole('button')).toHaveTextContent('dark');
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(localStorage.getItem(KEY)).toBeNull();
});

it('keeps a chosen mode when the system scheme changes', () => {
  stubSystem(false);
  render(<ColorModeProvider><Probe /></ColorModeProvider>);
  fireEvent.click(screen.getByRole('button'));
  expect(localStorage.getItem(KEY)).toBe('dark');
  act(() => listeners.forEach((listener) => listener({ matches: false })));
  expect(screen.getByRole('button')).toHaveTextContent('dark');
});

it('does not listen when a mode is already stored', () => {
  localStorage.setItem(KEY, 'light');
  stubSystem(true);
  render(<ColorModeProvider><Probe /></ColorModeProvider>);
  expect(screen.getByRole('button')).toHaveTextContent('light');
  expect(listeners).toHaveLength(0);
});
