import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { clamp, cropStyle } from '../lib/crop';
import './CropEditor.css';

// Pick which part of a photo shows in its tile: drag to move, slider to zoom.
export default function CropEditor({ src, ratio = '4 / 5', initial, onSave, onClose }) {
  const [crop, setCrop] = useState({ fx: initial?.fx ?? 50, fy: initial?.fy ?? 50, zoom: initial?.zoom ?? 1 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const frameRef = useRef(null);
  const drag = useRef(null);

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const onDown = e => {
    e.preventDefault();
    frameRef.current.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, start: crop };
  };
  const onMove = e => {
    if (!drag.current) return;
    const r = frameRef.current.getBoundingClientRect();
    const { x, y, start } = drag.current;
    // Dragging the photo right reveals more of its left side, so the focus point moves left.
    const k = 140 / start.zoom;
    setCrop(c => ({
      ...c,
      fx: clamp(start.fx - ((e.clientX - x) / r.width) * k, 0, 100),
      fy: clamp(start.fy - ((e.clientY - y) / r.height) * k, 0, 100),
    }));
  };
  const onUp = () => {
    drag.current = null;
  };

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      await onSave({ fx: Math.round(crop.fx * 10) / 10, fy: Math.round(crop.fy * 10) / 10, zoom: crop.zoom });
      onClose();
    } catch (err) {
      setError(err.message || 'Uložení se nepovedlo');
      setSaving(false);
    }
  };

  return createPortal(
    <div className="crop" role="dialog" aria-modal="true" aria-label="Výřez fotky">
      <div className="crop__box">
        <h2 className="crop__title">
          Výřez fotky<span className="red">.</span>
        </h2>
        <p className="crop__hint">Táhni fotku myší nebo prstem · posuvníkem přiblížíš</p>

        <div
          ref={frameRef}
          className="crop__frame"
          style={{ aspectRatio: ratio }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <img src={src} alt="" draggable={false} style={cropStyle(crop)} />
          <span className="crop__grid" aria-hidden="true" />
        </div>

        <label className="crop__zoom">
          <span>Přiblížení</span>
          <input
            type="range"
            min="1"
            max="3"
            step="0.01"
            value={crop.zoom}
            onChange={e => setCrop(c => ({ ...c, zoom: Number(e.target.value) }))}
          />
        </label>

        {error && <p className="crop__error">{error}</p>}

        <div className="crop__actions">
          <button type="button" className="crop__btn" onClick={() => setCrop({ fx: 50, fy: 50, zoom: 1 })}>
            Na střed
          </button>
          <span className="crop__spacer" />
          <button type="button" className="crop__btn" onClick={onClose}>
            Zrušit
          </button>
          <button type="button" className="crop__btn crop__btn--primary" onClick={save} disabled={saving}>
            {saving ? 'Ukládám…' : 'Uložit výřez'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
