import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  ArrowLeft,
  ExternalLink,
  MapPin,
  Sparkles,
  CheckCircle2,
  Compass,
} from 'lucide-react';
import TouchJoystick from './TouchJoystick.jsx';
import ChallengeModal from './ChallengeModal.jsx';
import MinimapHud from './MinimapHud.jsx';
import { buildLandmarkChallenge } from '../game/challengeGenerator.js';
import { playLandmarkSpark, playSparkUnlock } from '../game/soundEffects.js';
import {
  createHumanCharacter,
  animateHumanCharacter,
} from '../game/character3d.js';
import {
  ROUTE_HALF_W,
  ROUTE_HALF_L,
  buildDestinationWorld,
  getTerrainHeight,
  normalizePlayerCoords,
} from '../game/world3dScene.js';

const MOVE_SPEED = 11.5; // world units per second along scenic route
const PROXIMITY_RADIUS = 4.2;

export default function World3DScreen({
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
  const mountRef = useRef(null);
  const keysRef = useRef(new Set());
  const joystickRef = useRef({ x: 0, y: 0 });
  const playerPosRef = useRef({
    x: 0,
    y: 0,
    z: 56,
    vx: 0,
    vy: 0,
    vz: 0,
    rotY: Math.PI,
    isGrounded: true,
  });
  const cameraOrbitRef = useRef({ yaw: 0, pitch: 0.42, distance: 12.5 });
  const playersRef = useRef(players);
  const completedRef = useRef(completedLandmarks);
  const activeChallengeRef = useRef(activeChallenge);
  const worldApiRef = useRef(null);
  const lastSyncRef = useRef(0);

  const [nearbyLandmark, setNearbyLandmark] = useState(null);
  const [minimapData, setMinimapData] = useState({
    landmarks: [],
    hasWater: false,
    localPos: { x: 0, z: 56 },
  });
  const nearbyRef = useRef(null);
  const prevSparkRef = useRef(groupSpark);
  const prevCompletedCountRef = useRef(completedLandmarks.length);

  useEffect(() => {
    playersRef.current = players;
  }, [players]);

  useEffect(() => {
    completedRef.current = completedLandmarks;
  }, [completedLandmarks]);

  useEffect(() => {
    activeChallengeRef.current = activeChallenge;
  }, [activeChallenge]);

  // Trigger sound cues & 3D confetti burst on Group Spark milestones
  useEffect(() => {
    const prevSpark = prevSparkRef.current;
    const prevCount = prevCompletedCountRef.current;

    if (prevSpark < 70 && groupSpark >= 70) {
      playSparkUnlock(muted);
      const pos = playerPosRef.current;
      worldApiRef.current?.triggerConfetti(pos.x, pos.z);
    } else if (completedLandmarks.length > prevCount) {
      playLandmarkSpark(muted);
    }

    prevSparkRef.current = groupSpark;
    prevCompletedCountRef.current = completedLandmarks.length;
  }, [groupSpark, completedLandmarks.length, muted]);

  function openLandmarkPrompt(landmark) {
    if (!landmark) return;
    const challenge = buildLandmarkChallenge(destination, landmark);
    onStartChallenge?.(challenge);
  }

  // Keyboard controls (WASD + Arrows + Space Jump + E/Enter)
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
      } else if (k === ' ' && !activeChallengeRef.current) {
        e.preventDefault();
        if (playerPosRef.current.isGrounded) {
          playerPosRef.current.vy = 6.8;
          playerPosRef.current.isGrounded = false;
        }
      } else if ((k === 'e' || k === 'enter') && !activeChallengeRef.current) {
        if (nearbyRef.current) {
          e.preventDefault();
          openLandmarkPrompt(nearbyRef.current);
        }
      }
    };
    const handleKeyUp = (e) => keysRef.current.delete(e.key.toLowerCase());
    const handleBlur = () => keysRef.current.clear();

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [destination]);

  // Main Three.js + EffectComposer scene & animation loop
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    nearbyRef.current = null;
    setNearbyLandmark(null);

    const initW = Math.max(1, container.clientWidth);
    const initH = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, initW / initH, 0.1, 320);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    // PMREM PBR Environment Reflections (safe fallback)
    let pmremGenerator = null;
    let envTex = null;
    try {
      pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      scene.environmentIntensity = 0.42;
    } catch {
      // Fallback to direct hemisphere + directional lighting
    }

    // Cinematic Postprocessing (safe fallback to standard renderer)
    let composer = null;
    let bloomPass = null;
    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(initW, initH),
        0.28,
        0.55,
        0.86
      );
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    } catch {
      composer = null;
      bloomPass = null;
    }

    const worldApi = buildDestinationWorld(scene, destination);
    worldApiRef.current = worldApi;

    const spawn = worldApi.spawnPoint || { x: 0, z: 56 };
    const spawnY = getTerrainHeight(spawn.x, spawn.z, worldApi.hasWater);
    playerPosRef.current = {
      x: spawn.x,
      y: spawnY,
      z: spawn.z,
      vx: 0,
      vy: 0,
      vz: 0,
      rotY: Math.PI,
      isGrounded: true,
    };

    setMinimapData({
      landmarks: worldApi.landmarks,
      hasWater: worldApi.hasWater,
      localPos: { x: spawn.x, z: spawn.z },
    });

    const localMesh = createHumanCharacter({
      name: localPlayer.name,
      color: localPlayer.color,
      isLocal: true,
    });
    localMesh.position.set(spawn.x, spawnY, spawn.z);
    scene.add(localMesh);

    const remoteMeshes = new Map();

    // Mouse / Touch drag orbit camera on canvas
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const onPointerDown = (e) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };
    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      cameraOrbitRef.current.yaw -= dx * 0.007;
      cameraOrbitRef.current.pitch = Math.max(
        0.18,
        Math.min(1.12, cameraOrbitRef.current.pitch + dy * 0.005)
      );
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onWheel = (e) => {
      e.preventDefault();
      cameraOrbitRef.current.distance = Math.max(
        7,
        Math.min(26, cameraOrbitRef.current.distance + e.deltaY * 0.01)
      );
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('wheel', onWheel, { passive: false });

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (composer) composer.setSize(w, h);
      if (bloomPass) bloomPass.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    let animId = 0;
    let lastTime = performance.now();
    let lastNearbyId = null;

    const animate = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = now / 1000;

      // Compute input vector relative to camera yaw
      let inX = 0;
      let inZ = 0;
      if (!activeChallengeRef.current) {
        inX = joystickRef.current.x;
        inZ = joystickRef.current.y;
        const keys = keysRef.current;
        if (keys.has('w') || keys.has('arrowup')) inZ -= 1;
        if (keys.has('s') || keys.has('arrowdown')) inZ += 1;
        if (keys.has('a') || keys.has('arrowleft')) inX -= 1;
        if (keys.has('d') || keys.has('arrowright')) inX += 1;
      }

      const mag = Math.hypot(inX, inZ);
      if (mag > 1) {
        inX /= mag;
        inZ /= mag;
      }

      const yaw = cameraOrbitRef.current.yaw;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const worldDx = inX * cosY + inZ * sinY;
      const worldDz = -inX * sinY + inZ * cosY;

      const pos = playerPosRef.current;
      pos.vx = worldDx * MOVE_SPEED;
      pos.vz = worldDz * MOVE_SPEED;
      pos.x = Math.max(-ROUTE_HALF_W, Math.min(ROUTE_HALF_W, pos.x + pos.vx * dt));
      pos.z = Math.max(-ROUTE_HALF_L, Math.min(ROUTE_HALF_L, pos.z + pos.vz * dt));

      // Terrain height clamping + jump gravity
      const groundY = getTerrainHeight(pos.x, pos.z, worldApi.hasWater);
      if (!pos.isGrounded) {
        pos.vy -= 18 * dt;
        pos.y += pos.vy * dt;
        if (pos.y <= groundY) {
          pos.y = groundY;
          pos.vy = 0;
          pos.isGrounded = true;
        }
      } else {
        pos.y += (groundY - pos.y) * Math.min(1, dt * 18);
      }

      const speed = Math.hypot(pos.vx, pos.vz);
      if (speed > 0.35) {
        pos.rotY = Math.atan2(pos.vx, pos.vz);
      }

      localMesh.position.set(pos.x, pos.y, pos.z);
      localMesh.rotation.y = pos.rotY;
      animateHumanCharacter(localMesh, {
        speed,
        timeSec,
        phase: 0,
        verticalVel: pos.vy,
        isGrounded: pos.isGrounded,
      });

      // Throttled Firebase / RoomSync & minimap position update (every 85ms)
      if (now - lastSyncRef.current > 85) {
        lastSyncRef.current = now;
        onPositionUpdate?.(pos.x, pos.z, pos.vx, pos.vz, 'down');
        setMinimapData((prev) => ({
          ...prev,
          localPos: { x: pos.x, z: pos.z },
        }));
      }

      // Sync remote lifelike 3D player avatars
      const activeIds = new Set();
      for (const p of playersRef.current) {
        if (p.id === localPlayer.id) continue;
        activeIds.add(p.id);
        let mesh = remoteMeshes.get(p.id);
        if (!mesh) {
          mesh = createHumanCharacter({
            name: p.name,
            color: p.color,
            isLocal: false,
            variant: p.name.length,
          });
          scene.add(mesh);
          remoteMeshes.set(p.id, mesh);
        }
        const norm = normalizePlayerCoords(p.x, p.y);
        const ry = getTerrainHeight(norm.x, norm.z, worldApi.hasWater);
        mesh.position.x += (norm.x - mesh.position.x) * 0.25;
        mesh.position.y += (ry - mesh.position.y) * 0.25;
        mesh.position.z += (norm.z - mesh.position.z) * 0.25;
        const rSpeed = Math.hypot(p.vx || 0, p.vy || 0);
        if (rSpeed > 0.35) {
          mesh.rotation.y = Math.atan2(p.vx || 0, p.vy || 0);
        }
        animateHumanCharacter(mesh, {
          speed: rSpeed,
          timeSec,
          phase: p.name.length,
        });
      }
      for (const [id, mesh] of remoteMeshes.entries()) {
        if (!activeIds.has(id)) {
          scene.remove(mesh);
          remoteMeshes.delete(id);
        }
      }

      // Proximity check against 3D landmarks
      let closest = null;
      let closestDist = Infinity;
      for (const lm of worldApi.landmarks) {
        const d = Math.hypot(pos.x - lm.x, pos.z - lm.z);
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

      // Smooth orbit camera follow with terrain-clipping guard
      const { pitch, distance } = cameraOrbitRef.current;
      const camX = pos.x + Math.sin(yaw) * Math.cos(pitch) * distance;
      const camZ = pos.z + Math.cos(yaw) * Math.cos(pitch) * distance;
      const minCamY = getTerrainHeight(camX, camZ, worldApi.hasWater) + 1.2;
      const camY = Math.max(minCamY, pos.y + 1.65 + Math.sin(pitch) * distance);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(pos.x, pos.y + 1.45, pos.z);

      worldApi.updateEnvironment(
        dt,
        timeSec,
        nextId,
        new Set(completedRef.current),
        pos
      );

      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('wheel', onWheel);
      worldApi.dispose();
      worldApiRef.current = null;
      if (envTex) envTex.dispose();
      if (pmremGenerator) pmremGenerator.dispose();
      if (composer) composer.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [destination, localPlayer, onPositionUpdate]);

  const isUnlocked = groupSpark >= 70;
  const isNearbyCompleted =
    nearbyLandmark && completedLandmarks.includes(nearbyLandmark.id);

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-slate-950 select-none overflow-hidden">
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

      {/* Full-Viewport 3D WebGL Stage */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-slate-900">
        <div
          ref={mountRef}
          className="absolute inset-0 w-full h-full touch-game-surface cursor-grab active:cursor-grabbing"
        />

        {/* Desktop Orbit Hint */}
        <div className="hidden md:flex items-center gap-1.5 absolute top-3 left-3 z-10 px-3 py-1.5 rounded-full bg-slate-950/70 border border-slate-800 text-xs text-slate-300 backdrop-blur-sm pointer-events-none">
          <Compass className="w-3.5 h-3.5 text-amber-300" />
          <span>WASD / Arrows to move • Drag to orbit • Scroll to zoom</span>
        </div>

        {/* Collapsible Per-Destination Route Minimap HUD (top-right) */}
        <MinimapHud
          placeName={destination.place}
          landmarks={minimapData.landmarks}
          hasWater={minimapData.hasWater}
          completedLandmarks={completedLandmarks}
          nearbyLandmarkId={nearbyLandmark?.id || null}
          localPlayer={localPlayer}
          localPos={minimapData.localPos}
          players={players}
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

        {/* Nearby Landmark Prompt Card (bottom-right) */}
        {nearbyLandmark ? (
          <div className="absolute bottom-2.5 right-2.5 sm:bottom-5 sm:right-5 z-10 max-w-[195px] sm:max-w-xs rounded-2xl bg-slate-950/92 border border-amber-400/60 backdrop-blur-md p-2.5 sm:p-4 shadow-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                Landmark #{nearbyLandmark.number}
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
          <div className="hidden sm:block absolute bottom-4 right-4 z-10 px-3 py-1.5 rounded-full bg-slate-950/75 border border-slate-800 text-xs text-slate-300 backdrop-blur-sm pointer-events-none">
            Walk near a glowing beacon &amp; press E to spark Group Spark
          </div>
        )}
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
