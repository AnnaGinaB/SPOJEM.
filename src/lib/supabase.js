import { createClient } from '@supabase/supabase-js';

// Filled in from .env (locally) or the hosting's environment variables (Vercel).
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Without the keys the site still works, it just shows the built-in photos.
export const supabase =
  url && key
    ? createClient(url, key, {
        // PKCE keeps login links in the ?query part, so they don't clash with #admin / #gina links.
        auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true },
      })
    : null;

export const BUCKET = 'portfolio';

export const publicUrl = path => supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

// Portfolio items of one person, newest first within each category.
export async function fetchPortfolio(person) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('portfolio_items')
    .select('id, person, category, path, alt, created_at')
    .eq('person', person)
    .order('created_at', { ascending: false });
  if (error) {
    console.error('Portfolio se nepodařilo načíst:', error.message);
    return null;
  }
  return data.map(r => ({ id: r.id, cat: r.category, src: publicUrl(r.path), alt: r.alt || r.category, path: r.path }));
}
