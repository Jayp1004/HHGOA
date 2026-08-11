export default function ResultPanel({ result, onDownload, onShare, onCopyCaption }) {
  if (!result) return null;
  return (
    <div className="result show">
      <img src={result.url} alt="Your generated HH Goa 2026 graphic" />
      <div className="btn-row">
        <button className="btn btn-secondary" type="button" onClick={onDownload}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16" />
          </svg>
          Download
        </button>
        <button className="btn btn-x" type="button" onClick={onShare}>
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.9 2H22l-7.6 8.7L23.3 22h-7l-5.5-7.2L4.5 22H1.3l8.1-9.3L1 2h7.2l5 6.6L18.9 2Zm-1.2 18h1.7L7.4 4H5.6l12.1 16Z" />
          </svg>
          Share to X
        </button>
      </div>
      <button className="btn-caption" type="button" onClick={onCopyCaption}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="8" y="3" width="13" height="15" rx="2" />
          <path d="M16 3V2a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h3" />
        </svg>
        Copy caption + how-to
      </button>
      <p className="result-note">Downloads as a real PNG file.</p>
    </div>
  );
}
