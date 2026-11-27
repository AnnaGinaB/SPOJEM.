import { supabase } from '../lib/supabase';
import { useAdmin } from './AdminContext';
import TEAM from '../sections/team';
import './AdminBar.css';

// Small floating bar shown to a signed-in admin while browsing the website.
export default function AdminBar() {
  const { isAdmin, session, stopEditing } = useAdmin();
  if (!isAdmin) return null;
  return (
    <div className="abar" role="region" aria-label="Admin">
      <span className="abar__label">
        <span className="abar__dot" aria-hidden="true" />
        Upravuješ web
      </span>
      {TEAM.map(t => (
        <a key={t.slug} className="abar__link" href={`#${t.slug}`}>
          Portfolio – {t.name}
        </a>
      ))}
      <button type="button" className="abar__link abar__link--strong" onClick={stopEditing}>
        Ukončit úpravy
      </button>
      <button
        type="button"
        className="abar__link"
        onClick={() => supabase.auth.signOut()}
        title={session?.user?.email}
      >
        Odhlásit
      </button>
    </div>
  );
}
