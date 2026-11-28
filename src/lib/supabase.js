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
  crop: { fx: r.focus_x ?? 50, fy: r.focus_y ?? 50, zoom: r.zoom ?? 1 },
  featured: !!r.featured,
  person: r.person,
});

const ITEM_COLS = 'id, person, category, path, alt, sort_order, created_at, focus_x, focus_y, zoom, featured';

// Portfolio items of one person in the order set by the admin.
export async function fetchPortfolio(person) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('portfolio_items')
    .select(ITEM_COLS)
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
    .select(ITEM_COLS)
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

// Photos for the moving strip on the home page: starred ones, or (if none yet) the first photos of each portfolio.
export async function fetchHighlights() {
  if (!supabase) return null;
  const base = () =>
    supabase.from('portfolio_items').select(ITEM_COLS).order('sort_order', { ascending: true }).order('created_at', {
      ascending: false,
    });
  let { data, error } = await base().eq('featured', true);
  if (!error && data.length === 0) ({ data, error } = await base().limit(24));
  if (error) {
    console.error('Výběr fotek se nepodařilo načíst:', error.message);
    return null;
  }
  return data.map(toItem);
}

export async function setFeatured(id, featured) {
  const { error } = await supabase.from('portfolio_items').update({ featured }).eq('id', id);
  if (error) throw error;
}

export async function setItemCrop(id, { fx, fy, zoom }) {
  const { error } = await supabase.from('portfolio_items').update({ focus_x: fx, focus_y: fy, zoom }).eq('id', id);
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
  const { data, error } = await supabase.from('site_images').select('slot, path, focus_x, focus_y, zoom');
  if (error) {
    console.error('Fotky webu se nepodařilo načíst:', error.message);
    return {};
  }
  return Object.fromEntries(
    data.map(r => [
      r.slot,
      { path: r.path, src: fileUrl(r.path), crop: { fx: r.focus_x ?? 50, fy: r.focus_y ?? 50, zoom: r.zoom ?? 1 } },
    ]),
  );
}

export async function setSiteImage(slot, file, oldPath) {
  const path = await uploadPhoto(file, `site/${slot}`);
  const { error } = await supabase
    .from('site_images')
    .upsert(
      { slot, path, focus_x: 50, focus_y: 50, zoom: 1, updated_at: new Date().toISOString() },
      { onConflict: 'slot' },
    );
  if (error) {
    await removeFile(path);
    throw error;
  }
  if (oldPath && oldPath !== path) await removeFile(oldPath);
  return { path, src: fileUrl(path), crop: { fx: 50, fy: 50, zoom: 1 } };
}

export async function setSiteImageCrop(slot, { fx, fy, zoom }) {
  const { error } = await supabase.from('site_images').update({ focus_x: fx, focus_y: fy, zoom }).eq('slot', slot);
  if (error) throw error;
}
