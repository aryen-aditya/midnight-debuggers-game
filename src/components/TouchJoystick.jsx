import { useRef, useState } from 'react';

const MAX_RADIUS = 38;

export default function TouchJoystick({ onMove }) {
  const baseRef = useRef(null);
  const activePointerId = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  function updateFromClient(clientX, clientY) {
    const rect = baseRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, MAX_RADIUS);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 0 ? Math.cos(angle) * clamped : 0;
    const ky = dist > 0 ? Math.sin(angle) * clamped : 0;

    setKnob({ x: kx, y: ky });
    onMove({
      x: kx / MAX_RADIUS,
      y: ky / MAX_RADIUS,
    });
  }

  function handlePointerDown(e) {
    e.preventDefault();
    activePointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClient(e.clientX, e.clientY);
  }

  function handlePointerMove(e) {
    if (activePointerId.current !== e.pointerId) return;
    e.preventDefault();
    updateFromClient(e.clientX, e.clientY);
  }

  function handlePointerEnd(e) {
    if (activePointerId.current !== e.pointerId) return;
    activePointerId.current = null;
    setKnob({ x: 0, y: 0 });
    onMove({ x: 0, y: 0 });
  }

  return (
    <div
      ref={baseRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      aria-label="Virtual movement joystick"
      className="touch-game-surface relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-900/70 border-2 border-slate-600/70 backdrop-blur-sm flex items-center justify-center shadow-lg cursor-grab active:cursor-grabbing"
    >
      {/* Crosshair guides */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-slate-700/60 pointer-events-none" />
      {/* Thumb knob */}
      <div
        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-amber-400/90 border-2 border-white shadow-md pointer-events-none transition-transform duration-75"
        style={{
          transform: `translate(${knob.x}px, ${knob.y}px)`,
        }}
      />
    </div>
  );
}
