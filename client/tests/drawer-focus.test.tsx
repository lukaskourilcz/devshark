import { useCallback, useRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import { expect, it, onTestFinished, vi } from 'vitest';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import MobileNavigation from '../src/components/MobileNavigation';
import { MobileNavigationStatus } from '../src/components/MobileNavigationStatus';
import { checkEscapeReturn } from './dialog-escape';

it.each(['ready', 'loading', 'retry'] as const)('returns to the mobile menu opener after Escape in the %s drawer', async (phase) => {
  const rect = new DOMRect(0, 0, 44, 44);
  // jsdom has no layout. All controls in this fixture are visible at mobile width.
  const layout = vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue(
    Object.assign([rect], { item: (index: number) => index === 0 ? rect : null }),
  );
  onTestFinished(() => layout.mockRestore());
  function Entry() {
    const [open, setOpen] = useState(false);
    const opener = useRef<HTMLButtonElement>(null);
    const onClose = useCallback(() => setOpen(false), []);
    const state = { open, opener: opener.current, onClose };
    return <>
      <button ref={opener} onClick={() => setOpen(true)}>Open navigation</button>
      {phase === 'ready'
        ? <MobileNavigation {...state}><a href="/learn">Learn</a></MobileNavigation>
        : <MobileNavigationStatus {...state} busy={phase === 'loading'} retry={phase === 'retry' ? onClose : undefined} />}
    </>;
  }
  render(<LanguageProvider><Entry /></LanguageProvider>);
  await checkEscapeReturn(screen.getByRole('button', { name: 'Open navigation' }), 'dialog', /^Dismiss$/);
});

// The page behind the open drawer is inert, so a screen reader's cursor
// cannot wander out of it; the backdrop stays live so a tap outside closes it.
it('makes the page behind the open drawer inert, and only while it is open', () => {
  const rect = new DOMRect(0, 0, 44, 44);
  const layout = vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue(
    Object.assign([rect], { item: (index: number) => index === 0 ? rect : null }),
  );
  onTestFinished(() => layout.mockRestore());
  const view = (open: boolean) => <LanguageProvider>
    <main data-testid="page"><p>Page</p></main>
    <MobileNavigation open={open} opener={null} onClose={() => {}}><a href="/learn">Learn</a></MobileNavigation>
  </LanguageProvider>;
  const { rerender, container } = render(view(true));
  expect(screen.getByTestId('page')).toHaveAttribute('inert');
  expect(container.querySelector('.ss-drawer-backdrop')).not.toHaveAttribute('inert');
  expect(container.querySelector('.ss-drawer-panel')).not.toHaveAttribute('inert');
  rerender(view(false));
  expect(screen.getByTestId('page')).not.toHaveAttribute('inert');
});
