import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase, BUCKET, fetchPortfolio } from '../lib/supabase';
import TEAM from '../sections/team';
import Logo from '../components/Logo';
import './AdminPage.css';

const MAX_SIDE = 1800; // px, longest side after resizing
const QUALITY = 0.85;

const slug = s =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// Shrink a photo in the browser before uploading so the site stays fast.
function resize(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(b => (b ? resolve(b) : reject(new Error('Fotku se nepodařilo zpracovat'))), 'image/jpeg', QUALITY);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`${file.name}: tenhle formát neumím otevřít (použij JPG nebo PNG)`));
    };
    img.src = url;
  });
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [sent, setSent] = useState(false);

  const sendReset = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${window.location.pathname}?reset=1`,
    });
    setBusy(false);
    if (err) setError('E-mail se nepodařilo odeslat. Zkus to za chvíli znovu.');
    else setSent(true);
  };

  if (forgot) {
    return (
      <form className="admin-card admin-login" onSubmit={sendReset}>
        <h1 className="admin-title">
          Nové heslo<span className="red">.</span>
        </h1>
        {sent ? (
          <p>
            Hotovo. Pokud je <strong>{email}</strong> admin účet, přišel ti e-mail s odkazem. Otevři ho v tomhle
            prohlížeči a nastav si nové heslo.
          </p>
        ) : (
          <>
            <p>Napiš svůj e-mail a pošleme ti odkaz, přes který si nastavíš nové heslo.</p>
            <label className="admin-field">
              <span>E-mail</span>
              <input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </label>
            {error && <p className="admin-error">{error}</p>}
            <button className="admin-btn" type="submit" disabled={busy}>
              {busy ? 'Posílám…' : 'Poslat odkaz'}
            </button>
          </>
        )}
        <button
          type="button"
          className="admin-link"
          onClick={() => {
            setForgot(false);
            setSent(false);
            setError('');
          }}
        >
          Zpět na přihlášení
        </button>
      </form>
    );
  }

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    let err;
    try {
      ({ error: err } = await supabase.auth.signInWithPassword({ email, password }));
    } catch (e) {
      err = { status: 0, message: e.message };
    }
    if (err) {
      const offline = err.status === 0 || /fetch|network/i.test(err.message || '');
      setError(offline ? 'Nepodařilo se spojit s databází. Zkus to znovu za chvíli.' : 'Špatný e-mail nebo heslo.');
    }
    setBusy(false);
  };

  return (
    <form className="admin-card admin-login" onSubmit={submit}>
      <h1 className="admin-title">
        Admin<span className="red">.</span>
      </h1>
      <label className="admin-field">
        <span>E-mail</span>
        <input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
      </label>
      <label className="admin-field">
        <span>Heslo</span>
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
      </label>
      {error && <p className="admin-error">{error}</p>}
      <button className="admin-btn" type="submit" disabled={busy}>
        {busy ? 'Přihlašuji…' : 'Přihlásit'}
      </button>
      <button type="button" className="admin-link" onClick={() => setForgot(true)}>
        Zapomněla jsem heslo
      </button>
    </form>
  );
}

// Shown after opening the link from the password e-mail.
function SetPassword({ onDone }) {
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    if (password.length < 8) return setError('Heslo musí mít aspoň 8 znaků.');
    if (password !== again) return setError('Hesla se neshodují.');
    setBusy(true);
    setError('');
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) setError('Heslo se nepodařilo uložit. Otevři odkaz z e-mailu znovu.');
    else onDone();
  };

  return (
    <form className="admin-card admin-login" onSubmit={submit}>
      <h1 className="admin-title">
        Nastav si heslo<span className="red">.</span>
      </h1>
      <label className="admin-field">
        <span>Nové heslo</span>
        <input type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} required />
      </label>
      <label className="admin-field">
        <span>Nové heslo znovu</span>
        <input type="password" autoComplete="new-password" value={again} onChange={e => setAgain(e.target.value)} required />
      </label>
      {error && <p className="admin-error">{error}</p>}
      <button className="admin-btn" type="submit" disabled={busy}>
        {busy ? 'Ukládám…' : 'Uložit heslo'}
      </button>
    </form>
  );
}

function Manager({ session }) {
  const [person, setPerson] = useState(TEAM[0].slug);
  const member = TEAM.find(t => t.slug === person);
  const [category, setCategory] = useState(member.categories[0]);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const inputRef = useRef(null);

  const load = useCallback(async () => {
    setItems((await fetchPortfolio(person)) || []);
  }, [person]);

  useEffect(() => {
    setCategory(TEAM.find(t => t.slug === person).categories[0]);
    load();
  }, [person, load]);

  const upload = async files => {
    const list = [...files].filter(f => f.type.startsWith('image/'));
    if (!list.length) return;
    setBusy(true);
    let done = 0;
    const failed = [];
    for (const file of list) {
      setStatus(`Nahrávám ${done + 1} z ${list.length}…`);
      try {
        const blob = await resize(file);
        const path = `${person}/${slug(category)}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
        const { error: upErr } = await supabase.storage
          .from(BUCKET)
          .upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
        if (upErr) throw upErr;
        const { error: dbErr } = await supabase
          .from('portfolio_items')
          .insert({ person, category, path, alt: `${member.name} – ${category}` });
        if (dbErr) {
          await supabase.storage.from(BUCKET).remove([path]);
          throw dbErr;
        }
        done += 1;
      } catch (err) {
        failed.push(`${file.name}: ${err.message}`);
      }
    }
    setBusy(false);
    setStatus(
      failed.length
        ? `Nahráno ${done} z ${list.length}. Nepovedlo se: ${failed.join(' · ')}`
        : `Hotovo, nahráno ${done} ${done === 1 ? 'fotka' : done < 5 ? 'fotky' : 'fotek'}.`,
    );
    if (inputRef.current) inputRef.current.value = '';
    load();
  };

  const remove = async item => {
    setConfirmId(null);
    const { error: dbErr } = await supabase.from('portfolio_items').delete().eq('id', item.id);
    if (dbErr) {
      setStatus(`Smazání se nepovedlo: ${dbErr.message}`);
      return;
    }
    await supabase.storage.from(BUCKET).remove([item.path]);
    setStatus('Fotka smazána.');
    load();
  };

  const shown = items.filter(i => i.cat === category);

  return (
    <div className="admin-wrap">
      <header className="admin-top">
        <a href="#top" className="admin-logo" aria-label="Zpět na web">
          <Logo />
        </a>
        <div className="admin-user">
          <span>{session.user.email}</span>
          <button type="button" className="admin-link" onClick={() => supabase.auth.signOut()}>
            Odhlásit
          </button>
        </div>
      </header>

      <div className="admin-card">
        <h1 className="admin-title">
          Portfolio<span className="red">.</span>
        </h1>

        <div className="admin-row">
          <span className="admin-label">Čí portfolio</span>
          <div className="admin-chips">
            {TEAM.map(t => (
              <button
                key={t.slug}
                type="button"
                className={`admin-chip${person === t.slug ? ' is-active' : ''}`}
                onClick={() => setPerson(t.slug)}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        <div className="admin-row">
          <span className="admin-label">Kategorie</span>
          <div className="admin-chips">
            {member.categories.map(c => (
              <button
                key={c}
                type="button"
                className={`admin-chip${category === c ? ' is-active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c} <span className="admin-count">{items.filter(i => i.cat === c).length}</span>
              </button>
            ))}
          </div>
        </div>

        <label
          className={`admin-drop${drag ? ' is-drag' : ''}${busy ? ' is-busy' : ''}`}
          onDragOver={e => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => {
            e.preventDefault();
            setDrag(false);
            if (!busy) upload(e.dataTransfer.files);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            disabled={busy}
            onChange={e => upload(e.target.files)}
          />
          <strong>{busy ? status : 'Přetáhni sem fotky'}</strong>
          {!busy && (
            <span>
              nebo klikni a vyber · přidají se do {member.name} → {category}
            </span>
          )}
        </label>
        {!busy && status && (
          <p className="admin-status" role="status">
            {status}
          </p>
        )}

        <ul className="admin-grid">
          {shown.map(item => (
            <li key={item.id} className="admin-item">
              <img src={item.src} alt={item.alt} loading="lazy" />
              {confirmId === item.id ? (
                <span className="admin-confirm">
                  <button type="button" className="admin-del is-sure" onClick={() => remove(item)}>
                    Opravdu smazat
                  </button>
                  <button type="button" className="admin-del" onClick={() => setConfirmId(null)}>
                    Ne
                  </button>
                </span>
              ) : (
                <button type="button" className="admin-del" onClick={() => setConfirmId(item.id)}>
                  Smazat
                </button>
              )}
            </li>
          ))}
          {!shown.length && <li className="admin-empty">V téhle kategorii zatím nic není.</li>}
        </ul>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [session, setSession] = useState(undefined);
  const [recovery, setRecovery] = useState(() => new URLSearchParams(window.location.search).has('reset'));

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const finishRecovery = () => {
    setRecovery(false);
    window.history.replaceState(null, '', `${window.location.pathname}#admin`);
  };

  return (
    <main className="admin">
      {!supabase ? (
        <div className="admin-card admin-login">
          <h1 className="admin-title">
            Admin<span className="red">.</span>
          </h1>
          <p>Administrace začne fungovat, až bude web připojený k Supabase (klíče v nastavení hostingu).</p>
          <a className="admin-btn" href="#top">
            Zpět na web
          </a>
        </div>
      ) : session === undefined ? null : recovery && session ? (
        <SetPassword onDone={finishRecovery} />
      ) : session ? (
        <Manager session={session} />
      ) : (
        <Login />
      )}
    </main>
  );
}
