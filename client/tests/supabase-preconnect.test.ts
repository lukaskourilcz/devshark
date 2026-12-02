import { afterEach, expect, it, vi } from 'vitest';

// A visitor who may be signed in gets a preconnect to Supabase at startup; a
// signed-out visitor gets none.

afterEach(() => {
  document.head.querySelectorAll('link[rel="preconnect"]').forEach((link) => link.remove());
  localStorage.clear();
  vi.resetModules();
  vi.unstubAllEnvs();
});

async function load() {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon');
  return import('../src/lib/supabaseClient');
}

it('adds no preconnect for a signed-out visitor', async () => {
  const { preconnectSupabase } = await load();
  preconnectSupabase();
  expect(document.head.querySelector('link[rel="preconnect"]')).toBeNull();
});

it('preconnects to the Supabase origin when a session is stored', async () => {
  localStorage.setItem('sb-example-auth-token', '{"access_token":"x"}');
  const { preconnectSupabase } = await load();
  preconnectSupabase();
  const link = document.head.querySelector<HTMLLinkElement>('link[rel="preconnect"]');
  expect(link?.href).toBe('https://example.supabase.co/');
  expect(link?.crossOrigin).toBe('anonymous');
});
