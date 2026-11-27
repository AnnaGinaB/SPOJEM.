# SPOJEM. – web

Web agentury SPOJEM. (React + Vite). Fotky do portfolia se nahrávají přes administraci a ukládají do Supabase.

## Spuštění u sebe

```bash
npm install
cp .env.example .env   # doplň klíče ze Supabase
npm run dev
```

## Supabase (jednorázové nastavení)

Projekt **spojem-web** (Frankfurt) už je založený a databáze nastavená podle `supabase/migrations/001_portfolio.sql`:
tabulka `portfolio_items`, veřejné úložiště `portfolio` a seznam adminů `admins`.
Prohlížet může každý, nahrávat a mazat jen přihlášení lidé, jejichž e-mail je v tabulce `admins`.

Přidání admina:
1. **Authentication → Users → Add user → Create new user**: e-mail + heslo, zaškrtni „Auto Confirm User“.
2. **SQL Editor**: `insert into public.admins (email) values ('jejich@email.cz');`
3. Doporučeno: **Authentication → Sign In / Providers** → vypni „Allow new users to sign up“.

Klíče pro web (Project Settings → API): `Project URL` a publishable klíč. Jsou veřejné, bezpečnost hlídají pravidla v databázi.

## Nasazení (Vercel)

1. Na [vercel.com](https://vercel.com) → **Add New → Project** → vyber tenhle GitHub repozitář.
2. Framework: **Vite** (Vercel ho pozná sám).
3. **Environment Variables**: `VITE_SUPABASE_URL` a `VITE_SUPABASE_ANON_KEY`.
4. Deploy. Každý push do `main` se nasadí automaticky.

## Administrace

Adresa webu + `#admin` (např. `https://spojem.cz/#admin`).
Přihlas se, vyber čí portfolio a kategorii, přetáhni fotky. Web je sám zmenší a hned se ukážou na webu. Smazat jde tlačítkem u fotky.

## Kde co je

| Co | Soubor |
|---|---|
| Barvy a základní styl | `src/index.css` |
| Logo a jeho animace | `src/components/Logo.jsx`, `Logo.css` |
| Horní lišta | `src/components/Nav.jsx` |
| Sekce webu | `src/sections/` |
| Tým, texty „O mně“, kategorie portfolia | `src/sections/team.js` |
| Balíčky a ceny | `src/sections/Offer.jsx` |
| Administrace | `src/admin/AdminPage.jsx` |
| Napojení na Supabase | `src/lib/supabase.js` |
