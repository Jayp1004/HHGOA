import { useEffect, useRef, useState } from 'react';

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

/**
 * Drag-to-reposition + zoom cropper. Crop state lives in `cropRef` (a mutable
 * ref owned by the parent) rather than React state, so dragging never
 * triggers a re-render — the DOM transform is applied imperatively, matching
 * how a canvas-heavy tool like this needs to feel (no jank while dragging).
 */
export default function Cropper({ image, round, cropRef }) {
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const draggingRef = useRef(false);
  const dragStartRef = useRef(null);
  const cropStartRef = useRef(null);
  const [zoom, setZoom] = useState(100);

  function clampCrop(c) {
    const dispW = image.natW * c.s0 * c.zoom;
    const dispH = image.natH * c.s0 * c.zoom;
    c.left = clamp(c.left, c.frame - dispW, 0);
    c.top = clamp(c.top, c.frame - dispH, 0);
  }

  function applyTransform() {
    const c = cropRef.current;
    if (!c || !imgRef.current) return;
    clampCrop(c);
    const s = c.s0 * c.zoom;
    imgRef.current.style.width = image.natW * s + 'px';
    imgRef.current.style.height = image.natH * s + 'px';
    imgRef.current.style.transform = 'translate(' + c.left + 'px,' + c.top + 'px)';
  }

  function initStage() {
    if (!image || !stageRef.current) return;
    const frame = stageRef.current.clientWidth || 180;
    const s0 = Math.max(frame / image.natW, frame / image.natH);
    const dispW = image.natW * s0, dispH = image.natH * s0;
    cropRef.current = {
      zoom: 1, s0, frame,
      left: (frame - dispW) / 2,
      top: (frame - dispH) / 2
    };
    setZoom(100);
    applyTransform();
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { initStage(); }, [image]);

  useEffect(() => {
    function onResize() { if (image) initStage(); }
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [image]);

  function onZoomChange(e) {
    const newZoomPct = Number(e.target.value);
    const c = cropRef.current;
    if (!c) return;
    const newZoom = newZoomPct / 100;
    const cxImg = (c.frame / 2 - c.left) / (c.s0 * c.zoom);
    const cyImg = (c.frame / 2 - c.top) / (c.s0 * c.zoom);
    c.zoom = newZoom;
    c.left = c.frame / 2 - cxImg * c.s0 * newZoom;
    c.top = c.frame / 2 - cyImg * c.s0 * newZoom;
    setZoom(newZoomPct);
    applyTransform();
  }

  function onPointerDown(e) {
    if (!image) return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    cropStartRef.current = { left: cropRef.current.left, top: cropRef.current.top };
  }
  function onPointerMove(e) {
    if (!draggingRef.current) return;
    const c = cropRef.current;
    c.left = cropStartRef.current.left + (e.clientX - dragStartRef.current.x);
    c.top = cropStartRef.current.top + (e.clientY - dragStartRef.current.y);
    applyTransform();
  }
  function onPointerUp() { draggingRef.current = false; }
  function onWheel(e) {
    if (!image) return;
    e.preventDefault();
    const next = clamp(zoom - e.deltaY * 0.08, 100, 300);
    onZoomChange({ target: { value: next } });
  }

  if (!image) return null;

  return (
    <div className="cropper-block show">
      <div className="stage-row">
        <div
          className={'stage' + (round ? ' round' : '')}
          ref={stageRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={onPointerUp}
          onWheel={onWheel}
        >
          <img ref={imgRef} src={image.previewUrl} alt="" />
          <div className="ring" />
        </div>
        <div className="zoom-col">
          <label htmlFor="zoom">Zoom</label>
          <input type="range" id="zoom" min="100" max="300" value={zoom} onChange={onZoomChange} />
          <button type="button" className="btn-ghost-sm" onClick={initStage}>Recenter</button>
        </div>
      </div>
    </div>
  );
}
