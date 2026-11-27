import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, fetchSiteImages, setSiteImage, setSiteImageCrop } from '../lib/supabase';

const Ctx = createContext({
  session: null,
  isAdmin: false,
  editing: false,
  images: {},
  replaceImage: async () => {},
  cropImage: async () => {},
  startEditing: () => {},
  stopEditing: () => {},
});

// Editing is switched on per browser tab (from the #admin page), so even a signed-in admin
// sees the plain public website when they just open the link.
const EDIT_KEY = 'spojem-editing';
const readEditing = () => {
  try {
    return sessionStorage.getItem(EDIT_KEY) === '1';
  } catch {
    return false;
  }
};
const writeEditing = on => {
  try {
    if (on) sessionStorage.setItem(EDIT_KEY, '1');
    else sessionStorage.removeItem(EDIT_KEY);
  } catch {
    // storage unavailable: editing simply lasts until reload
  }
};

// Shares the login state and the website's photo slots with every part of the page.
export function AdminProvider({ children }) {
  const [session, setSession] = useState(null);
  const [images, setImages] = useState({});
  const [editing, setEditing] = useState(readEditing);

  const startEditing = useCallback(() => {
    writeEditing(true);
    setEditing(true);
  }, []);
  const stopEditing = useCallback(() => {
    writeEditing(false);
    setEditing(false);
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'SIGNED_OUT') {
        writeEditing(false);
        setEditing(false);
      }
    });
    fetchSiteImages().then(setImages);
    return () => data.subscription.unsubscribe();
  }, []);

  const replaceImage = useCallback(
    async (slot, file) => {
      const next = await setSiteImage(slot, file, images[slot]?.path);
      setImages(prev => ({ ...prev, [slot]: next }));
    },
    [images],
  );

  const cropImage = useCallback(async (slot, crop) => {
    await setSiteImageCrop(slot, crop);
    setImages(prev => ({ ...prev, [slot]: { ...prev[slot], crop } }));
  }, []);

  return (
    <Ctx.Provider
      value={{
        session,
        isAdmin: !!session && editing,
        editing,
        images,
        replaceImage,
        cropImage,
        startEditing,
        stopEditing,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useAdmin = () => useContext(Ctx);
