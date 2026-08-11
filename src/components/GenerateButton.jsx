export default function GenerateButton({ mode, disabled, generating, onClick }) {
  const label = generating
    ? 'Stamping…'
    : mode === 'pfp' ? 'Stamp my frame'
    : mode === 'card' ? 'Stamp my ID card'
    : 'Stamp our squad frame';

  return (
    <button className="btn btn-primary" disabled={disabled} onClick={onClick} type="button">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M12 3v6M12 3l-3 3M12 3l3 3" />
        <circle cx="12" cy="15" r="6" />
      </svg>
      <span>{label}</span>
    </button>
  );
}
