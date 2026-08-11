import { useRef } from 'react';
import { MAX_SQUAD } from '../lib/imageLoad.js';

export default function SquadUpload({ squadPhotos, onAddFiles, onRemove, team, setTeam, squadTitle, onRollSquad }) {
  const inputRef = useRef(null);

  function openPicker() { if (inputRef.current) inputRef.current.click(); }
  function onChange(e) {
    onAddFiles(e.target.files);
    e.target.value = '';
  }

  const hint = squadPhotos.length < 2
    ? 'Add 2–4 teammate photos to build one combined frame.'
    : squadPhotos.length + ' of ' + MAX_SQUAD + ' teammates added.';

  return (
    <div className="squad-block show">
      <div className="squad-strip">
        {squadPhotos.map((p, idx) => (
          <div className="squad-thumb" key={idx}>
            <img src={p.previewUrl} alt={'Teammate ' + (idx + 1)} />
            <button type="button" aria-label="Remove this photo" onClick={() => onRemove(idx)}>×</button>
          </div>
        ))}
        {squadPhotos.length < MAX_SQUAD && (
          <button className="squad-add-tile" type="button" aria-label="Add teammate photo" onClick={openPicker}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        )}
      </div>
      <p className="squad-hint">{hint}</p>
      <input ref={inputRef} type="file" accept="image/*,.heic,.heif" multiple onChange={onChange} style={{ display: 'none' }} />
      <div className="field">
        <label htmlFor="squad-team">
          Team name <span style={{ opacity: 0.6, fontWeight: 400, textTransform: 'none' }}>(optional)</span>
        </label>
        <input id="squad-team" maxLength={28} placeholder="e.g. Team Coconut" value={team} onChange={(e) => setTeam(e.target.value)} />
      </div>
      <div className="title-roll">
        <div className="chip">
          {squadTitle}
          <small>A shared title for the whole squad — reroll any time</small>
        </div>
        <button className="roll-btn" type="button" aria-label="Generate squad title" onClick={onRollSquad}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="4" />
            <circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" stroke="none" />
            <circle cx="15.5" cy="8.5" r="1.4" fill="currentColor" stroke="none" />
            <circle cx="8.5" cy="15.5" r="1.4" fill="currentColor" stroke="none" />
            <circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" stroke="none" />
            <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
          </svg>
        </button>
      </div>
    </div>
  );
}
