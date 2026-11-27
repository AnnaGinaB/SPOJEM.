import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, fetchSiteImages, setSiteImage } from '../lib/supabase';

const Ctx = createContext({ session: null, isAdmin: false, images: {}, replaceImage: async () => {} });

// Shares the login state and the website's photo slots with every part of the page.
export function AdminProvider({ children }) {
  const [session, setSession] = useState(null);
  const [images, setImages] = useState({});

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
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

  return <Ctx.Provider value={{ session, isAdmin: !!session, images, replaceImage }}>{children}</Ctx.Provider>;
}

export const useAdmin = () => useContext(Ctx);
