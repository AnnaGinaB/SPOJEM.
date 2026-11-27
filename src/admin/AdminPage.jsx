import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import TEAM from '../sections/team';
import { useAdmin } from './AdminContext';
import './AdminPage.css';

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

function SignedIn({ session }) {
  const { startEditing } = useAdmin();
  return (
    <div className="admin-card admin-login">
      <h1 className="admin-title">
        Ahoj<span className="red">.</span>
      </h1>
      <p>
        Jsi přihlášená jako <strong>{session.user.email}</strong>. V režimu úprav můžeš na webu kliknout na
        jakoukoli fotku a vyměnit ji, a v portfoliu fotky přidávat, mazat a přetahovat. Návštěvníci úpravy nikdy
        nevidí.
      </p>
      <a className="admin-btn" href="#top" onClick={startEditing}>
        Upravovat web
      </a>
      <div className="admin-links">
        {TEAM.map(t => (
          <a key={t.slug} className="admin-link" href={`#${t.slug}`} onClick={startEditing}>
            Upravit portfolio – {t.name}
          </a>
        ))}
        <button type="button" className="admin-link" onClick={() => supabase.auth.signOut()}>
          Odhlásit
        </button>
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
      <a className="admin-back" href="#top" onClick={() => {}}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
        Hlavní stránka
      </a>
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
        <SignedIn session={session} />
      ) : (
        <Login />
      )}
    </main>
  );
}
