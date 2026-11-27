// Stand-in for a photo or video until the real one is supplied: dark tile with the logo's focus brackets.
export default function Placeholder({ label = 'Foto / video', ratio = '4 / 5', className = '' }) {
  return (
    <div className={`ph ${className}`} style={{ aspectRatio: ratio }}>
      <svg className="ph__focus" viewBox="0 0 120 100" aria-hidden="true">
        <path d="M8 34V18A10 10 0 0 1 18 8h20M82 8h20a10 10 0 0 1 10 10v16M112 66v16a10 10 0 0 1-10 10H82M38 92H18A10 10 0 0 1 8 82V66" />
      </svg>
      <span className="ph__label">{label}</span>
    </div>
  );
}
