import { useRef, useState } from 'react';

export default function Dropzone({ label, onFile }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);

  function openPicker() {
    if (inputRef.current) inputRef.current.click();
  }
  function onDrop(e) {
    e.preventDefault();
    setDrag(false);
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) onFile(f);
  }
  function onChange(e) {
    const f = e.target.files[0];
    if (f) onFile(f);
    e.target.value = '';
  }

  return (
    <>
      <div
        className={'dropzone' + (drag ? ' drag' : '')}
        tabIndex={0}
        role="button"
        aria-label="Upload a photo"
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openPicker();
          }
        }}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragEnter={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={(e) => { e.preventDefault(); setDrag(false); }}
        onDrop={onDrop}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M4 16.5V6.8A1.8 1.8 0 0 1 5.8 5h3l1.4-1.8h3.6L15.2 5h3a1.8 1.8 0 0 1 1.8 1.8v9.7A1.8 1.8 0 0 1 18.2 18H5.8A1.8 1.8 0 0 1 4 16.5Z" />
          <circle cx="12" cy="11.5" r="3.6" />
        </svg>
        <p>{label}</p>
        <small>JPG, PNG or HEIC · stays on your device</small>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,.heic,.heif"
        onChange={onChange}
        style={{ display: 'none' }}
      />
    </>
  );
}
