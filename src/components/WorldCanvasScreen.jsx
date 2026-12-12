import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  MapPin,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import TouchJoystick from './TouchJoystick.jsx';
import ChallengeModal from './ChallengeModal.jsx';
import { buildLandmarkChallenge } from '../game/challengeGenerator.js';
import { playLandmarkSpark, playSparkUnlock } from '../game/soundEffects.js';
import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  createParticles,
  createConfettiBurst,
  drawBackdrop,
  drawLandmark,
  drawAvatar,
  updateAndDrawParticles,
  updateAndDrawConfetti,
} from '../game/worldRenderer.js';

const MOVE_SPEED = 240; // pixels per second in 1280x720 world
const PROXIMITY_RADIUS = 86;

export default function WorldCanvasScreen({
  destination,
  localPlayer,
  players = [],
  groupSpark = 0,
  completedLandmarks = [],
  activeChallenge = null,
  muted = false,
  onPositionUpdate,
  onStartChallenge,
  onCastVote,
  onResolveChallengeNow,
  onCloseChallenge,
  onBackToPicker,
}) {
  const canvasRef = useRef(null);
  const keysRef = useRef(new Set());
  const joystickRef = useRef({ x: 0, y: 0 });
  const playerPosRef = useRef({
    x: 640,
    y: 380,
    vx: 0,
    vy: 0,
    facing: 'down',
  });
  const playersRef = useRef(players);
  const completedRef = useRef(completedLandmarks);
  const activeChallengeRef = useRef(activeChallenge);
  const confettiRef = useRef([]);
  const prevSparkRef = useRef(groupSpark);
  const prevCompletedCountRef = useRef(completedLandmarks.length);
  const lastSyncRef = useRef(0);

  const [nearbyLandmark, setNearbyLandmark] = useState(null);
  const nearbyRef = useRef(null);

  useEffect(() => {
    playersRef.current = players;
  }, [players]);

  useEffect(() => {
    completedRef.current = completedLandmarks;
  }, [completedLandmarks]);

  useEffect(() => {
    activeChallengeRef.current = activeChallenge;
  }, [activeChallenge]);

  // Trigger sound cues & confetti burst when Group Spark crosses 70% or landmarks complete
  useEffect(() => {
    const prevSpark = prevSparkRef.current;
    const prevCount = prevCompletedCountRef.current;

    if (prevSpark < 70 && groupSpark >= 70) {
      confettiRef.current = createConfettiBurst(80);
      playSparkUnlock(muted);
    } else if (completedLandmarks.length > prevCount) {
      playLandmarkSpark(muted);
    }

    prevSparkRef.current = groupSpark;
    prevCompletedCountRef.current = completedLandmarks.length;
  }, [groupSpark, completedLandmarks.length, muted]);

  // Reset spawn position when changing destination
  useEffect(() => {
    playerPosRef.current = { x: 640, y: 380, vx: 0, vy: 0, facing: 'down' };
    nearbyRef.current = null;
    setNearbyLandmark(null);
  }, [destination.id]);

  function openLandmarkPrompt(landmark) {
    if (!landmark) return;
    const challenge = buildLandmarkChallenge(destination, landmark);
    onStartChallenge?.(challenge);
  }

  // Keyboard listeners (WASD + Arrow keys + E/Enter to interact)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const k = e.key.toLowerCase();
      if (
        ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)
      ) {
        if (!activeChallengeRef.current) {
          e.preventDefault();
          keysRef.current.add(k);
        }
      } else if ((k === 'e' || k === 'enter') && !activeChallengeRef.current) {
        if (nearbyRef.current) {
          e.preventDefault();
          openLandmarkPrompt(nearbyRef.current);
        }
      }
    };
    const handleKeyUp = (e) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    const handleBlur = () => {
      keysRef.current.clear();
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [destination]);

  // Main requestAnimationFrame loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const particles = createParticles(destination.particleType, 52);

    let animId = 0;
    let lastTime = performance.now();
    let lastNearbyId = null;

    const frame = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = now / 1000;

      // Freeze movement while modal is open
      let dx = 0;
      let dy = 0;
      if (!activeChallengeRef.current) {
        dx = joystickRef.current.x;
        dy = joystickRef.current.y;
        const keys = keysRef.current;
        if (keys.has('w') || keys.has('arrowup')) dy -= 1;
        if (keys.has('s') || keys.has('arrowdown')) dy += 1;
        if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
        if (keys.has('d') || keys.has('arrowright')) dx += 1;

        const mag = Math.hypot(dx, dy);
        if (mag > 1) {
          dx /= mag;
          dy /= mag;
        }
      }

      const pos = playerPosRef.current;
      pos.vx = dx * MOVE_SPEED;
      pos.vy = dy * MOVE_SPEED;
      pos.x = Math.max(40, Math.min(WORLD_WIDTH - 40, pos.x + pos.vx * dt));
      pos.y = Math.max(180, Math.min(WORLD_HEIGHT - 40, pos.y + pos.vy * dt));

      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0.1) pos.facing = 'right';
        else if (dx < -0.1) pos.facing = 'left';
      } else if (Math.abs(dy) > 0.1) {
        pos.facing = dy > 0 ? 'down' : 'up';
      }

      // Throttled position sync (every 80ms)
      if (now - lastSyncRef.current > 80) {
        lastSyncRef.current = now;
        onPositionUpdate?.(pos.x, pos.y, pos.vx, pos.vy, pos.facing);
      }

      // Check nearest landmark
      const landmarks = destination.mapLandmarks || [];
      let closest = null;
      let closestDist = Infinity;
      for (const lm of landmarks) {
        const d = Math.hypot(pos.x - lm.x, pos.y - lm.y);
        if (d < PROXIMITY_RADIUS && d < closestDist) {
          closest = lm;
          closestDist = d;
        }
      }
      const nextId = closest ? closest.id : null;
      if (nextId !== lastNearbyId) {
        lastNearbyId = nextId;
        nearbyRef.current = closest;
        setNearbyLandmark(closest);
      }

      // Render world
      ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      drawBackdrop(ctx, destination, timeSec);

      const completedSet = new Set(completedRef.current);
      for (const lm of landmarks) {
        drawLandmark(
          ctx,
          lm,
          closest?.id === lm.id,
          completedSet.has(lm.id),
          destination.accent,
          timeSec
        );
      }

      // Draw remote players first, then local player on top
      for (const p of playersRef.current) {
        if (p.id !== localPlayer.id) {
          drawAvatar(ctx, p, false, timeSec);
        }
      }
      drawAvatar(
        ctx,
        {
          ...localPlayer,
          x: pos.x,
          y: pos.y,
          vx: pos.vx,
          vy: pos.vy,
        },
        true,
        timeSec
      );

      updateAndDrawParticles(ctx, particles, destination.particleType, timeSec);
      if (confettiRef.current.length > 0) {
        confettiRef.current = updateAndDrawConfetti(ctx, confettiRef.current, dt);
      }

      animId = requestAnimationFrame(frame);
    };

    animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, [destination, localPlayer, onPositionUpdate]);

  const isUnlocked = groupSpark >= 70;
  const isNearbyCompleted =
    nearbyLandmark && completedLandmarks.includes(nearbyLandmark.id);

  return (
    <div className="flex-1 flex flex-col bg-slate-950 select-none overflow-hidden">
      {/* Sub-header HUD with Group Spark Meter & 70%+ CTA */}
      <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToPicker}
            className="min-h-9 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs sm:text-sm font-medium text-white inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Cities
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-sm sm:text-base font-bold text-white truncate">
              <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="truncate">{destination.place}</span>
            </div>
            <div className="text-[11px] sm:text-xs text-slate-400 truncate">
              {destination.weatherLabel} • {destination.timeOfDay}
            </div>
          </div>
        </div>

        {/* Shared Group Spark Meter + 70%+ Unlock CTA */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="w-44 sm:w-56 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Sparkles className="w-3 h-3" />
                Group Spark
              </span>
              <span className={isUnlocked ? 'text-emerald-300' : 'text-slate-300'}>
                {groupSpark}% {isUnlocked ? '• Unlocked!' : '(70% goal)'}
              </span>
            </div>
            <div className="relative h-2.5 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
              <div
                className={`h-full transition-all duration-500 ${
                  isUnlocked
                    ? 'bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-300'
                    : 'bg-gradient-to-r from-amber-500 to-amber-300'
                }`}
                style={{ width: `${Math.min(100, groupSpark)}%` }}
              />
              {/* 70% threshold marker */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-white/70"
                style={{ left: '70%' }}
                title="70% Spark Unlock"
              />
            </div>
          </div>

          {isUnlocked && (
            <a
              href={destination.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-10 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 hover:from-amber-300 hover:to-emerald-300 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-lg shadow-emerald-500/30 ring-2 ring-emerald-300/60 animate-pulse transition"
            >
              Plan &amp; Book on Bucketlistt
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>

      {/* Responsive Canvas Stage */}
      <div className="relative flex-1 flex items-center justify-center p-2 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] overflow-hidden">
        <div className="relative w-full max-w-6xl aspect-video max-h-full rounded-2xl overflow-hidden border border-slate-800 shadow-2xl shadow-black/70 bg-slate-900">
          <canvas
            ref={canvasRef}
            width={WORLD_WIDTH}
            height={WORLD_HEIGHT}
            className="w-full h-full block touch-game-surface"
          />

          {/* Mobile / Touch Joystick (bottom-left, hidden while modal is open) */}
          {!activeChallenge && (
            <div className="absolute bottom-2.5 left-2.5 sm:bottom-5 sm:left-5 z-10">
              <TouchJoystick
                onMove={(vec) => {
                  joystickRef.current = vec;
                }}
              />
            </div>
          )}

          {/* Nearby Landmark Prompt Card (bottom-right, sized so it never overlaps joystick) */}
          {nearbyLandmark ? (
            <div className="absolute bottom-2.5 right-2.5 sm:bottom-5 sm:right-5 z-10 max-w-[195px] sm:max-w-xs rounded-2xl bg-slate-950/92 border border-amber-400/60 backdrop-blur-md p-2.5 sm:p-4 shadow-xl space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  Nearby Landmark
                </span>
                {isNearbyCompleted && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                    <CheckCircle2 className="w-3 h-3" />
                    Sparked
                  </span>
                )}
              </div>
              <div className="text-xs sm:text-sm font-bold text-white leading-snug">
                {nearbyLandmark.name}
              </div>
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => openLandmarkPrompt(nearbyLandmark)}
                  className="w-full min-h-10 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isNearbyCompleted ? 'Replay Vibe Check' : 'Start Vibe Check (E)'}
                </button>
                <a
                  href={nearbyLandmark.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-9 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium text-xs inline-flex items-center justify-center gap-1.5 transition"
                >
                  View on Bucketlistt
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ) : (
            <div className="hidden sm:block absolute bottom-4 right-4 z-10 px-3 py-1.5 rounded-full bg-slate-950/75 border border-slate-800 text-xs text-slate-300 backdrop-blur-sm">
              Walk near a landmark &amp; press E to spark Group Spark
            </div>
          )}
        </div>
      </div>

      {/* Cooperative Vibe Prompt / Mini-Quiz Modal */}
      {activeChallenge && (
        <ChallengeModal
          challenge={activeChallenge}
          players={players}
          localPlayerId={localPlayer.id}
          onVote={onCastVote}
          onResolveNow={onResolveChallengeNow}
          onClose={onCloseChallenge}
        />
      )}
    </div>
  );
}
