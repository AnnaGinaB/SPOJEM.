import { useRef, useState } from 'react';
import { addPortfolioItem, deletePortfolioItem, saveOrder, setCategory, setFeatured, setItemCrop } from '../lib/supabase';
import { cropStyle } from '../lib/crop';
import CropEditor from './CropEditor';
import './AdminGallery.css';

// The same grid visitors see, but editable: drag to reorder, pick a category, delete, add.
export default function AdminGallery({ person, items, setItems, cat }) {
  const visible = items.filter(i => i.cat === cat);
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [cropItem, setCropItem] = useState(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);

  const report = err => setStatus(err ? `Nepovedlo se: ${err.message || err}` : '');

  // Reorder inside what is visible, then write it back into the full list at the same positions.
  const applyVisibleOrder = async nextVisible => {
    const slots = items.map((it, i) => (visible.some(v => v.id === it.id) ? i : -1)).filter(i => i >= 0);
    const full = [...items];
    slots.forEach((pos, k) => {
      full[pos] = nextVisible[k];
    });
    const prev = items;
    setItems(full);
    try {
      await saveOrder(full);
      report(null);
    } catch (err) {
      setItems(prev);
      report(err);
    }
  };

  const move = (id, toId) => {
    if (!id || id === toId) return;
    const list = [...visible];
    const from = list.findIndex(i => i.id === id);
    const to = list.findIndex(i => i.id === toId);
    const [it] = list.splice(from, 1);
    list.splice(to, 0, it);
    applyVisibleOrder(list);
  };

  const nudge = (id, dir) => {
    const idx = visible.findIndex(i => i.id === id);
    const target = visible[idx + dir];
    if (target) move(id, target.id);
  };

  const changeCat = async (item, category) => {
    const prev = items;
    setItems(items.map(i => (i.id === item.id ? { ...i, cat: category } : i)));
    try {
      await setCategory(item.id, category);
      report(null);
    } catch (err) {
      setItems(prev);
      report(err);
    }
  };

  const toggleFeatured = async item => {
    const prev = items;
    setItems(items.map(i => (i.id === item.id ? { ...i, featured: !i.featured } : i)));
    try {
      await setFeatured(item.id, !item.featured);
      report(null);
    } catch (err) {
      setItems(prev);
      report(err);
    }
  };

  const remove = async item => {
    setConfirmId(null);
    try {
      await deletePortfolioItem(item);
      setItems(items.filter(i => i.id !== item.id));
      report(null);
    } catch (err) {
      report(err);
    }
  };

  const add = async files => {
    const list = [...files].filter(f => f.type.startsWith('image/'));
    if (!list.length) return;
    const category = cat;
    let next = [...items];
    let sort = next.reduce((m, i) => Math.max(m, i.sort || 0), 0);
    setBusy(true);
    const failed = [];
    for (let k = 0; k < list.length; k++) {
      setStatus(`Nahrávám ${k + 1} z ${list.length}…`);
      try {
        sort += 1;
        const item = await addPortfolioItem({
          person: person.slug,
          category,
          file: list[k],
          alt: `${person.name} – ${category}`,
          sort,
        });
        next = [...next, item];
        setItems(next);
      } catch (err) {
        failed.push(`${list[k].name}: ${err.message}`);
      }
    }
    setBusy(false);
    setStatus(failed.length ? `Nepovedlo se: ${failed.join(' · ')}` : '');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <>
      <p className="agal__hint">
        Přetažením změníš pořadí · menu u fotky ji přesune do jiné kategorie · ★ ji pošle i na hlavní stránku
      </p>
      <ul className="panel__grid agal">
        {visible.map((item, idx) => (
          <li
            key={item.id}
            className={`agal__item${dragId === item.id ? ' is-drag' : ''}${overId === item.id && dragId !== item.id ? ' is-over' : ''}`}
            draggable
            onDragStart={e => {
              setDragId(item.id);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={e => {
              e.preventDefault();
              setOverId(item.id);
            }}
            onDragLeave={() => setOverId(o => (o === item.id ? null : o))}
            onDrop={e => {
              e.preventDefault();
              move(dragId, item.id);
              setDragId(null);
              setOverId(null);
            }}
            onDragEnd={() => {
              setDragId(null);
              setOverId(null);
            }}
          >
            <div className="agal__frame">
              <img
                className="panel__img"
                src={item.src}
                alt={item.alt}
                loading="lazy"
                draggable={false}
                style={cropStyle(item.crop)}
              />
            </div>

            <span className="agal__num">{idx + 1}</span>
            <div className="agal__top">
              <button
                type="button"
                className={`agal__star${item.featured ? ' is-on' : ''}`}
                onClick={() => toggleFeatured(item)}
                aria-pressed={item.featured}
                title={item.featured ? 'Je na hlavní stránce' : 'Přidat na hlavní stránku'}
              >
                ★ {item.featured ? 'Na hlavní' : 'Na hlavní?'}
              </button>
              <button type="button" className="agal__cropbtn" onClick={() => setCropItem(item)}>
                Výřez
              </button>
            </div>

            <div className="agal__bar">
              <select
                className="agal__select"
                value={item.cat}
                onChange={e => changeCat(item, e.target.value)}
                aria-label="Kategorie fotky"
              >
                {person.categories.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="agal__btn"
                onClick={() => nudge(item.id, -1)}
                disabled={idx === 0}
                aria-label="Posunout dopředu"
              >
                ←
              </button>
              <button
                type="button"
                className="agal__btn"
                onClick={() => nudge(item.id, 1)}
                disabled={idx === visible.length - 1}
                aria-label="Posunout dozadu"
              >
                →
              </button>
              {confirmId === item.id ? (
                <>
                  <button type="button" className="agal__btn agal__btn--danger" onClick={() => remove(item)}>
                    Smazat
                  </button>
                  <button type="button" className="agal__btn" onClick={() => setConfirmId(null)}>
                    Ne
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="agal__btn"
                  onClick={() => setConfirmId(item.id)}
                  aria-label="Smazat fotku"
                >
                  ✕
                </button>
              )}
            </div>
          </li>
        ))}

        <li className="agal__add">
          <label className={`agal__addbox${busy ? ' is-busy' : ''}`}>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              disabled={busy}
              onChange={e => add(e.target.files)}
            />
            <span className="agal__plus" aria-hidden="true">
              +
            </span>
            <span>{busy ? status : 'Přidat fotky'}</span>
            {!busy && <small>do: {cat}</small>}
          </label>
        </li>
      </ul>
      {cropItem && (
        <CropEditor
          src={cropItem.src}
          initial={cropItem.crop}
          onSave={async crop => {
            await setItemCrop(cropItem.id, crop);
            setItems(items.map(i => (i.id === cropItem.id ? { ...i, crop } : i)));
          }}
          onClose={() => setCropItem(null)}
        />
      )}
      {!busy && status && (
        <p className="agal__status" role="status">
          {status}
        </p>
      )}
    </>
  );
}
