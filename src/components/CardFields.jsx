export default function CardFields({ name, setName, role, setRole, fact, setFact, title, onRoll }) {
  return (
    <div className="fields show">
      <div className="field">
        <label htmlFor="f-name">Name</label>
        <input id="f-name" maxLength={26} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="f-role">Stack / role</label>
        <input id="f-role" maxLength={30} placeholder="e.g. Frontend, ML, Design" value={role} onChange={(e) => setRole(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="f-fact">
          Fun fact <span style={{ opacity: 0.6, fontWeight: 400, textTransform: 'none' }}>(optional)</span>
        </label>
        <input id="f-fact" maxLength={60} placeholder="e.g. Ships code faster than the tide comes in" value={fact} onChange={(e) => setFact(e.target.value)} />
      </div>
      <div className="title-roll">
        <div className="chip">
          {title.text}
          <small>ID {title.idCode} — reroll any time</small>
        </div>
        <button className="roll-btn" type="button" aria-label="Generate builder title" onClick={onRoll}>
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
