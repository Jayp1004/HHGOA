import { STYLE_OPTIONS } from '../lib/palettes.js';

const GRADIENTS = {
  sunset: 'linear-gradient(135deg,#4A2560,#F2542D 60%,#FFB238)',
  golden: 'linear-gradient(135deg,#7A3B1E,#FF7A3D 60%,#FFD066)',
  night: 'linear-gradient(135deg,#04060F,#101A3B 55%,#CFE3FF)'
};

export default function StyleSwitcher({ styleKey, setStyleKey }) {
  return (
    <div className="style-row">
      <span className="label">Scene</span>
      <div className="swatches" role="group" aria-label="Background style">
        {STYLE_OPTIONS.map((s) => (
          <button
            key={s.key}
            type="button"
            className={'swatch' + (styleKey === s.key ? ' active' : '')}
            style={{ background: GRADIENTS[s.key] }}
            aria-label={s.label}
            onClick={() => setStyleKey(s.key)}
          />
        ))}
      </div>
    </div>
  );
}
