import { useRef, useState } from 'react';
import Placeholder from './Placeholder';
import CropEditor from '../admin/CropEditor';
import { cropStyle } from '../lib/crop';
import { useAdmin } from '../admin/AdminContext';
import './EditableImage.css';

// A photo spot on the website. Visitors see the photo (or a placeholder);
// a signed-in admin can click it to upload or replace the photo.
export default function EditableImage({ slot, label, ratio = '4 / 5', className = '' }) {
  const { isAdmin, images, replaceImage, cropImage } = useAdmin();
  const [cropping, setCropping] = useState(false);
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const img = images[slot];

  const pick = async e => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      await replaceImage(slot, file);
    } catch (err) {
      setError(err.message || 'Nahrání se nepovedlo');
    }
    setBusy(false);
  };

  const content = img ? (
    <img
      className="eimg__img"
      src={img.src}
      alt={label}
      style={{ aspectRatio: ratio, ...cropStyle(img.crop) }}
      loading="lazy"
    />
  ) : (
    <Placeholder label={label} ratio={ratio} />
  );

  if (!isAdmin) return <div className={`eimg ${className}`}>{content}</div>;

  return (
    <div className={`eimg eimg--admin ${className}`}>
      {content}
      <button
        type="button"
        className="eimg__edit"
        onClick={e => {
          e.preventDefault();
          e.stopPropagation();
          inputRef.current?.click();
        }}
        disabled={busy}
      >
        <span className="eimg__pill">{busy ? 'Nahrávám…' : img ? 'Vyměnit fotku' : 'Nahrát fotku'}</span>
      </button>
      {img && !busy && (
        <button
          type="button"
          className="eimg__crop"
          onClick={e => {
            e.preventDefault();
            e.stopPropagation();
            setCropping(true);
          }}
        >
          Výřez
        </button>
      )}
      {cropping && (
        <CropEditor
          src={img.src}
          ratio={ratio}
          initial={img.crop}
          onSave={c => cropImage(slot, c)}
          onClose={() => setCropping(false)}
        />
      )}
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={pick} />
      {error && <p className="eimg__error">{error}</p>}
    </div>
  );
}
