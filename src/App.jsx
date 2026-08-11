import { useEffect, useRef, useState } from 'react';
import BackgroundCanvas from './components/BackgroundCanvas.jsx';
import Header from './components/Header.jsx';
import Tabs from './components/Tabs.jsx';
import StyleSwitcher from './components/StyleSwitcher.jsx';
import Dropzone from './components/Dropzone.jsx';
import Cropper from './components/Cropper.jsx';
import CardFields from './components/CardFields.jsx';
import SquadUpload from './components/SquadUpload.jsx';
import GenerateButton from './components/GenerateButton.jsx';
import ResultPanel from './components/ResultPanel.jsx';
import Toast from './components/Toast.jsx';

import { PALETTES } from './lib/palettes.js';
import { loadImageFile, loadQrLib, MAX_SQUAD } from './lib/imageLoad.js';
import { rollBuilderTitle, rollCrewTitle } from './lib/titles.js';
import { renderPFP, renderCard, renderSquad } from './lib/render.js';

export default function App() {
  const [mode, setModeState] = useState('pfp');
  const [styleKey, setStyleKey] = useState('sunset');

  const [image, setImage] = useState(null); // {source,natW,natH,previewUrl}
  const [squadPhotos, setSquadPhotos] = useState([]);

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [fact, setFact] = useState('');
  const [title, setTitle] = useState(() => rollBuilderTitle('', ''));

  const [squadTeam, setSquadTeam] = useState('');
  const [squadTitle, setSquadTitle] = useState(() => rollCrewTitle());

  const [result, setResult] = useState(null); // {url, filename}
  const [generating, setGenerating] = useState(false);

  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef(null);

  const cropRef = useRef({ zoom: 1, left: 0, top: 0, s0: 1, frame: 180 });
  const outCanvasElRef = useRef(null);
  if (!outCanvasElRef.current) outCanvasElRef.current = document.createElement('canvas');

  const squadPhotosRef = useRef([]);
  useEffect(() => { squadPhotosRef.current = squadPhotos; }, [squadPhotos]);

  useEffect(() => { loadQrLib(); }, []);

  function showToast(msg) {
    setToastMsg(msg);
    setToastVisible(true);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 3200);
  }

  function setMode(m) {
    setModeState(m);
    setResult(null);
  }

  function handleFile(file) {
    showToast('Loading your photo…');
    loadImageFile(file)
      .then((res) => {
        setImage(res);
        showToast('Drag to reposition, use the slider to zoom.');
      })
      .catch(() => showToast('Could not read that photo — try another file.'));
  }

  async function handleSquadFiles(fileList) {
    const files = Array.from(fileList);
    for (const f of files) {
      if (squadPhotosRef.current.length >= MAX_SQUAD) {
        showToast('Squad frames fit up to ' + MAX_SQUAD + ' teammates.');
        break;
      }
      showToast('Adding teammate…');
      try {
        const res = await loadImageFile(f);
        setSquadPhotos((prev) => {
          if (prev.length >= MAX_SQUAD) return prev;
          const next = [...prev, res];
          squadPhotosRef.current = next;
          return next;
        });
      } catch (e) {
        showToast('Could not read that photo — try another file.');
      }
    }
  }

  function removeSquadPhoto(idx) {
    setSquadPhotos((prev) => prev.filter((_, i) => i !== idx));
  }

  function onRollTitle() { setTitle(rollBuilderTitle(name, role)); }
  function onRollSquadTitle() { setSquadTitle(rollCrewTitle()); }

  const canGenerate =
    mode === 'pfp' ? !!image
    : mode === 'card' ? !!image && name.trim().length > 0
    : squadPhotos.length >= 2;

  async function generate() {
    setGenerating(true);
    await loadQrLib().catch(() => {});
    await new Promise((r) => setTimeout(r, 30));

    const canvas = outCanvasElRef.current;
    const ctx = canvas.getContext('2d');
    const pal = PALETTES[styleKey];
    let filename;

    if (mode === 'pfp') {
      renderPFP(ctx, pal, image.source, cropRef.current);
      filename = 'hhgoa-2026-pfp.png';
    } else if (mode === 'card') {
      renderCard(ctx, pal, image.source, cropRef.current, {
        name: name.trim() || 'Builder',
        role: role.trim(),
        fact: fact.trim(),
        title: title.text,
        idCode: title.idCode
      });
      filename = 'hhgoa-2026-id-card.png';
    } else {
      renderSquad(ctx, pal, squadPhotos, squadTeam.trim() || 'HH GOA 2026 CREW', squadTitle);
      filename = 'hhgoa-2026-squad.png';
    }

    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      setResult({ url, filename });
      setGenerating(false);
    }, 'image/png');
  }

  function download() {
    if (!result) return;
    const canvas = outCanvasElRef.current;
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = result.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, 'image/png');
  }

  function captionForMode() {
    if (mode === 'squad') return 'Our crew just got framed for HH Goa 2026 \uD83C\uDF34\uD83C\uDF05 #FrameInGoa #HHGoa2026';
    if (mode === 'card') return 'Just got my HH Goa 2026 Builder ID \uD83C\uDFC5\uD83C\uDF05 #FrameInGoa #HHGoa2026';
    return 'Just #FrameInGoa\u2019d myself for HH Goa 2026 \uD83C\uDF34\uD83C\uDF05 #FrameInGoa #HHGoa2026';
  }

  function fallbackShare(caption) {
    download();
    window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(caption), '_blank', 'noopener');
    showToast('Image downloaded — attach it to the X post that just opened.');
  }

  function share() {
    const caption = captionForMode();
    const canvas = outCanvasElRef.current;
    canvas.toBlob((blob) => {
      const filename = result?.filename || 'hhgoa-2026.png';
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], text: caption }).catch((err) => {
          if (err && err.name === 'AbortError') return;
          fallbackShare(caption);
        });
      } else {
        fallbackShare(caption);
      }
    }, 'image/png');
  }

  function howToText() {
    return (
      'Made this with my own HH Goa 2026 frame generator \uD83C\uDF34\uD83C\uDF05\n\n' +
      'Upload a photo, pick PFP Frame / Builder ID / Squad, then download or share \u2014 ' +
      'all in your browser, nothing gets uploaded anywhere.\n\n' +
      'Make yours: ' + window.location.href + '\n\n' +
      '#FrameInGoa #HHGoa2026'
    );
  }

  function legacyCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Copied! Paste it into your post.');
    } catch (e) {
      showToast('Copy failed — select and copy manually.');
    }
    document.body.removeChild(ta);
  }

  function copyCaption() {
    const text = howToText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast('Copied! Paste it into your post.'))
        .catch(() => legacyCopy(text));
    } else {
      legacyCopy(text);
    }
  }

  return (
    <>
      <BackgroundCanvas styleKey={styleKey} />
      <div className="veil" aria-hidden="true" />
      <div className="wrap">
        <Header />

        <div className="postcard">
          <div className="stamp"><span>28–31<br />OCT<br />2026</span></div>

          <div className="card-head">
            <div className="coords">2:47 PM STUDIO PRESENTS</div>
            <h2>Frame / ID Card Generator</h2>
            <p>Upload a photo. Everything renders right here in your browser — nothing gets uploaded anywhere.</p>
          </div>

          <Tabs mode={mode} setMode={setMode} />
          <StyleSwitcher styleKey={styleKey} setStyleKey={setStyleKey} />

          {(mode === 'pfp' || mode === 'card') && (
            <>
              <Dropzone
                label={mode === 'pfp' ? 'Tap to upload a photo for your PFP' : 'Tap to upload your badge photo'}
                onFile={handleFile}
              />
              <Cropper image={image} round={mode === 'pfp'} cropRef={cropRef} />
            </>
          )}

          {mode === 'card' && (
            <CardFields
              name={name} setName={setName}
              role={role} setRole={setRole}
              fact={fact} setFact={setFact}
              title={title} onRoll={onRollTitle}
            />
          )}

          {mode === 'squad' && (
            <SquadUpload
              squadPhotos={squadPhotos}
              onAddFiles={handleSquadFiles}
              onRemove={removeSquadPhoto}
              team={squadTeam} setTeam={setSquadTeam}
              squadTitle={squadTitle} onRollSquad={onRollSquadTitle}
            />
          )}

          <GenerateButton mode={mode} disabled={!canGenerate || generating} generating={generating} onClick={generate} />

          <ResultPanel result={result} onDownload={download} onShare={share} onCopyCaption={copyCaption} />
        </div>

        <div className="footer">GOA, INDIA · 28–31 OCT 2026 · #FrameInGoa</div>
      </div>

      <Toast message={toastMsg} visible={toastVisible} />
    </>
  );
}
