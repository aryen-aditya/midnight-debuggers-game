import { useState } from 'react';
import { Map as MapIcon, ChevronDown, ChevronUp } from 'lucide-react';
import {
  ROUTE_WIDTH,
  ROUTE_LENGTH,
  getRouteX,
  normalizePlayerCoords,
} from '../game/world3dScene.js';

function toSvgCoords(x, z) {
  const sx = x + ROUTE_WIDTH / 2;
  const sy = z + ROUTE_LENGTH / 2;
  return {
    x: Math.max(4, Math.min(ROUTE_WIDTH - 4, sx)),
    y: Math.max(4, Math.min(ROUTE_LENGTH - 4, sy)),
  };
}

// Precompute winding S-curve SVG polyline points
const ROUTE_POINTS = (() => {
  const pts = [];
  for (let z = 68; z >= -68; z -= 8) {
    const p = toSvgCoords(getRouteX(z), z);
    pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  }
  return pts.join(' ');
})();

export default function MinimapHud({
  placeName,
  landmarks = [],
  hasWater = false,
  completedLandmarks = [],
  nearbyLandmarkId = null,
  localPlayer,
  localPos = { x: 0, z: 56 },
  players = [],
}) {
  const [collapsed, setCollapsed] = useState(false);
  const completedSet = new Set(completedLandmarks);
  const mePt = toSvgCoords(localPos.x, localPos.z);

  return (
    <div className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-20 w-32 sm:w-36 rounded-2xl bg-slate-950/88 border border-slate-700/80 backdrop-blur-md shadow-xl overflow-hidden">
      {/* Header Toggle */}
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="w-full px-2.5 py-2 flex items-center justify-between gap-1.5 text-left hover:bg-slate-900/80 transition cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-200 truncate">
          <MapIcon className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="truncate">{placeName}</span>
        </span>
        {collapsed ? (
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        ) : (
          <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        )}
      </button>

      {!collapsed && (
        <div className="px-2 pb-2 space-y-1.5">
          <svg
            viewBox={`0 0 ${ROUTE_WIDTH} ${ROUTE_LENGTH}`}
            className="w-full max-h-44 sm:max-h-52 rounded-xl bg-slate-900 border border-slate-800 block"
            aria-label="Destination route minimap"
          >
            {/* River / Lake strip along west bank */}
            {hasWater && (
              <rect
                x="0"
                y="0"
                width="18"
                height={ROUTE_LENGTH}
                fill="rgba(14, 165, 233, 0.35)"
              />
            )}

            {/* Winding Scenic Route */}
            <polyline
              points={ROUTE_POINTS}
              fill="none"
              stroke="rgba(148, 163, 184, 0.55)"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Numbered Bucketlistt Landmarks */}
            {landmarks.map((lm, idx) => {
              const p = toSvgCoords(lm.x, lm.z);
              const isDone = completedSet.has(lm.id);
              const isNear = nearbyLandmarkId === lm.id;
              const num = lm.number || idx + 1;

              return (
                <g key={lm.id}>
                  <title>{`${num}. ${lm.name}`}</title>
                  {isNear && (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="7"
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="1.4"
                    />
                  )}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="4.8"
                    fill={isDone ? '#10b981' : '#f59e0b'}
                    stroke="#0f172a"
                    strokeWidth="1.1"
                  />
                  <text
                    x={p.x}
                    y={p.y + 0.4}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="5.2"
                    fontWeight="700"
                    fill="#0f172a"
                  >
                    {num}
                  </text>
                </g>
              );
            })}

            {/* Remote Teammates */}
            {players
              .filter((p) => p.id !== localPlayer?.id)
              .map((p) => {
                const norm = normalizePlayerCoords(p.x, p.y);
                const pt = toSvgCoords(norm.x, norm.z);
                return (
                  <circle
                    key={p.id}
                    cx={pt.x}
                    cy={pt.y}
                    r="3.1"
                    fill={p.color || '#38bdf8'}
                    stroke="#ffffff"
                    strokeWidth="1"
                  >
                    <title>{p.name}</title>
                  </circle>
                );
              })}

            {/* Local Player Dot */}
            <circle
              cx={mePt.x}
              cy={mePt.y}
              r="3.8"
              fill={localPlayer?.color || '#fbbf24'}
              stroke="#ffffff"
              strokeWidth="1.4"
            >
              <title>{localPlayer?.name || 'You'}</title>
            </circle>
          </svg>

          <div className="flex items-center justify-between text-[10px] text-slate-400 px-0.5">
            <span>{landmarks.length} stops</span>
            <span className="text-emerald-300 font-medium">
              {completedLandmarks.length} sparked
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
