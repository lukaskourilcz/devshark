import { expect, it, vi } from 'vitest';
import { createStore } from '../src/lib/store';

// One emit, one read: every subscriber of a store shares the value read for
// that emit instead of each parsing storage again.

it('reads once for all the listeners of one emit, and fresh outside it', () => {
  let stored = 1;
  const read = vi.fn(() => ({ n: stored }));
  const store = createStore(read);
  const seen: number[] = [];
  for (let i = 0; i < 5; i += 1) store.subscribe(() => seen.push(store.get().n));

  stored = 2;
  store.emit();
  expect(seen).toEqual([2, 2, 2, 2, 2]);
  expect(read).toHaveBeenCalledTimes(1);

  stored = 3;
  expect(store.get().n).toBe(3);
  expect(store.get().n).toBe(3);
  expect(read).toHaveBeenCalledTimes(3);
});

it('gives listeners after a nested write the new value', () => {
  let stored = 1;
  const store = createStore(() => stored);
  const seen: number[] = [];
  let wrote = false;
  store.subscribe(() => { if (!wrote) { wrote = true; stored = 10; store.emit(); } });
  store.subscribe(() => seen.push(store.get()));
  stored = 2;
  store.emit();
  expect(seen[seen.length - 1]).toBe(10);
});
