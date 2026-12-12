// Shared login helpers. Loaded on every page.
// Does nothing until SUPABASE_URL and SUPABASE_ANON_KEY are filled in config.js.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const isConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let client = null;

// Returns the Supabase client, or null if not configured yet.
export async function getSupabase() {
  if (!isConfigured) return null;
  if (!client) {
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return client;
}

// Sign in with email + password. Accounts are created in the Supabase dashboard only.
export async function signIn(email, password) {
  const supabase = await getSupabase();
  if (!supabase) throw new Error('Login is not connected yet.');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return data.user;
}

export async function signOut() {
  const supabase = await getSupabase();
  if (supabase) await supabase.auth.signOut();
}

// The signed-in user, or null.
export async function getUser() {
  const supabase = await getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
}

// Header button: shows "Log out" when signed in.
async function updateHeaderButton() {
  const btn = document.querySelector('.login-btn');
  if (!btn) return;
  const user = await getUser();
  if (!user) return;

  btn.textContent = 'Log out';
  btn.href = '#';
  btn.addEventListener('click', async (e) => {
    e.preventDefault();
    await signOut();
    window.location.href = '/index.html';
  });
}

updateHeaderButton();
