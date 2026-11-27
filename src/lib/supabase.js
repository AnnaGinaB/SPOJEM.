import { createClient } from '@supabase/supabase-js';
import { resizeImage } from './image';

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

// Paths starting with "/" or "http" are files shipped with the website; anything else lives in Storage.
const isExternal = path => path.startsWith('/') || path.startsWith('http');

export const fileUrl = path =>
  isExternal(path)
    ? path.startsWith('/')
      ? `${import.meta.env.BASE_URL}${path.slice(1)}`
      : path
    : supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

const randomName = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;

// Resize and upload one photo, returns its Storage path.
export async function uploadPhoto(file, folder) {
  const blob = await resizeImage(file);
  const path = `${folder}/${randomName()}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
  if (error) throw error;
  return path;
}

export async function removeFile(path) {
  if (!path || isExternal(path)) return;
  await supabase.storage.from(BUCKET).remove([path]);
}

/* ---------- Portfolio ---------- */

const toItem = r => ({
  id: r.id,
  cat: r.category,
  src: fileUrl(r.path),
  alt: r.alt || r.category,
  path: r.path,
  sort: r.sort_order,
});

// Portfolio items of one person in the order set by the admin.
export async function fetchPortfolio(person) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('portfolio_items')
    .select('id, person, category, path, alt, sort_order, created_at')
    .eq('person', person)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });
  if (error) {
    console.error('Portfolio se nepodařilo načíst:', error.message);
    return null;
  }
  return data.map(toItem);
}

export async function addPortfolioItem({ person, category, file, alt, sort }) {
  const path = await uploadPhoto(file, `${person}/portfolio`);
  const { data, error } = await supabase
    .from('portfolio_items')
    .insert({ person, category, path, alt, sort_order: sort })
    .select('id, person, category, path, alt, sort_order, created_at')
    .single();
  if (error) {
    await removeFile(path);
    throw error;
  }
  return toItem(data);
}

export async function saveOrder(items) {
  const results = await Promise.all(
    items.map((it, i) => supabase.from('portfolio_items').update({ sort_order: i + 1 }).eq('id', it.id)),
  );
  const failed = results.find(r => r.error);
  if (failed) throw failed.error;
}

export async function setCategory(id, category) {
  const { error } = await supabase.from('portfolio_items').update({ category }).eq('id', id);
  if (error) throw error;
}

export async function deletePortfolioItem(item) {
  const { error } = await supabase.from('portfolio_items').delete().eq('id', item.id);
  if (error) throw error;
  await removeFile(item.path);
}

/* ---------- Photo slots on the website ---------- */

export async function fetchSiteImages() {
  if (!supabase) return {};
  const { data, error } = await supabase.from('site_images').select('slot, path');
  if (error) {
    console.error('Fotky webu se nepodařilo načíst:', error.message);
    return {};
  }
  return Object.fromEntries(data.map(r => [r.slot, { path: r.path, src: fileUrl(r.path) }]));
}

export async function setSiteImage(slot, file, oldPath) {
  const path = await uploadPhoto(file, `site/${slot}`);
  const { error } = await supabase
    .from('site_images')
    .upsert({ slot, path, updated_at: new Date().toISOString() }, { onConflict: 'slot' });
  if (error) {
    await removeFile(path);
    throw error;
  }
  if (oldPath && oldPath !== path) await removeFile(oldPath);
  return { path, src: fileUrl(path) };
}
