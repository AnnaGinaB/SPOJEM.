import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './Lightbox.css';

// Full-screen photo viewer: arrows (buttons, keyboard, swipe) to move, ✕ / Esc to close.
export default function Lightbox({ images, index, onIndex, onClose }) {
  const startX = useRef(null);
  const count = images.length;
  const go = dir => onIndex((index + dir + count) % count);

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  // Preload neighbours so moving feels instant
  useEffect(() => {
    [1, -1].forEach(d => {
      const n = images[(index + d + count) % count];
      if (n) new Image().src = n.src;
    });
  }, [index, images, count]);

  const img = images[index];
  if (!img) return null;

  // Rendered straight into <body> so no parent animation or scroll box can trap it.
  return createPortal(
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label="Fotka na celou obrazovku"
      onClick={e => e.target === e.currentTarget && onClose()}
      onPointerDown={e => {
        startX.current = e.clientX;
      }}
      onPointerUp={e => {
        if (startX.current == null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 50 && count > 1) go(dx < 0 ? 1 : -1);
      }}
    >
      <img className="lb__img" src={img.src} alt={img.alt || ''} key={img.src} draggable={false} />

      <button type="button" className="lb__close" onClick={onClose} aria-label="Zavřít">
        <span />
        <span />
      </button>

      {count > 1 && (
        <>
          <button type="button" className="lb__nav lb__nav--prev" onClick={() => go(-1)} aria-label="Předchozí fotka">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button type="button" className="lb__nav lb__nav--next" onClick={() => go(1)} aria-label="Další fotka">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <p className="lb__count">
            {index + 1} / {count}
          </p>
        </>
      )}
    </div>,
    document.body,
  );
}
