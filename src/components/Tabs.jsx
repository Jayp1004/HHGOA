export default function Tabs({ mode, setMode }) {
  return (
    <div className="tabs" role="tablist" aria-label="Output format">
      <button
        className={'tab' + (mode === 'pfp' ? ' active' : '')}
        role="tab"
        aria-selected={mode === 'pfp'}
        type="button"
        onClick={() => setMode('pfp')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="10" r="3" />
          <path d="M6.5 18.5c1.2-2.4 3.2-3.5 5.5-3.5s4.3 1.1 5.5 3.5" />
        </svg>
        PFP Frame
      </button>
      <button
        className={'tab' + (mode === 'card' ? ' active' : '')}
        role="tab"
        aria-selected={mode === 'card'}
        type="button"
        onClick={() => setMode('card')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <circle cx="8.5" cy="10.5" r="2" />
          <path d="M6 16c.6-1.8 1.6-2.6 2.5-2.6s1.9.8 2.5 2.6" />
          <path d="M14 9.5h4M14 12.5h4" />
        </svg>
        Builder ID
      </button>
      <button
        className={'tab' + (mode === 'squad' ? ' active' : '')}
        role="tab"
        aria-selected={mode === 'squad'}
        type="button"
        onClick={() => setMode('squad')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="8" cy="9" r="3" />
          <circle cx="16" cy="9" r="3" />
          <path d="M3 19c.8-3 2.6-4.4 5-4.4s4.2 1.4 5 4.4M11 19c.8-3 2.6-4.4 5-4.4s4.2 1.4 5 4.4" />
        </svg>
        Squad
      </button>
    </div>
  );
}
