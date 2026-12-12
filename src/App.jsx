import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Copy,
  Check,
  LogOut,
  Users,
  Volume2,
  VolumeX,
  Share2,
} from 'lucide-react';
import LobbyScreen from './components/LobbyScreen.jsx';
import DestinationPickerScreen from './components/DestinationPickerScreen.jsx';
import World3DScreen from './components/World3DScreen.jsx';
import { getDestinationByPlace } from './data/destinationsAdapter.js';
import {
  getInitialMuted,
  saveMuted,
  playJoinRoom,
} from './game/soundEffects.js';
import {
  AVATAR_COLORS,
  RoomSyncClient,
  createPlayerId,
} from './multiplayer/roomSync.js';

export default function App() {
  const [session, setSession] = useState(null); // { roomCode, player }
  const [roomState, setRoomState] = useState(null);
  const [copiedMode, setCopiedMode] = useState(null); // 'code' | 'invite' | null
  const [muted, setMuted] = useState(getInitialMuted);
  const clientRef = useRef(null);

  useEffect(() => {
    if (!session) return undefined;

    const client = new RoomSyncClient(
      session.roomCode,
      session.player,
      (nextState) => {
        setRoomState(nextState);
      }
    );
    clientRef.current = client;

    return () => {
      client.destroy();
      clientRef.current = null;
    };
  }, [session]);

  function handleEnterRoom({ nickname, roomCode }) {
    const color =
      AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const player = {
      id: createPlayerId(),
      name: nickname,
      color,
    };
    playJoinRoom(muted);
    setSession({ roomCode, player });
  }

  function handleLeaveRoom() {
    setSession(null);
    setRoomState(null);
  }

  function handleToggleMute() {
    setMuted((prev) => {
      const next = !prev;
      saveMuted(next);
      return next;
    });
  }

  function handleSelectPlace(placeName) {
    if (clientRef.current) {
      clientRef.current.setStage('select', placeName);
    }
  }

  function handleEnterWorld(placeName) {
    if (clientRef.current) {
      clientRef.current.setStage('world', placeName);
    }
  }

  function handleBackToPicker() {
    if (clientRef.current) {
      clientRef.current.setStage('select');
    }
  }

  const handlePositionUpdate = useCallback((x, y, vx, vy, facing) => {
    if (clientRef.current) {
      clientRef.current.updatePosition(x, y, vx, vy, facing);
    }
  }, []);

  const handleStartChallenge = useCallback((challenge) => {
    clientRef.current?.startChallenge(challenge);
  }, []);

  const handleCastVote = useCallback((optionIndex) => {
    clientRef.current?.castVote(optionIndex);
  }, []);

  const handleResolveChallengeNow = useCallback(() => {
    clientRef.current?.resolveChallengeNow();
  }, []);

  const handleCloseChallenge = useCallback(() => {
    clientRef.current?.closeChallenge();
  }, []);

  async function handleCopy(mode) {
    if (!session?.roomCode) return;
    const text =
      mode === 'invite'
        ? `${window.location.origin}/?room=${session.roomCode}`
        : session.roomCode;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  if (!session) {
    return <LobbyScreen onEnterRoom={handleEnterRoom} />;
  }

  const players = Object.values(roomState?.players || {});
  const isWorldStage = roomState?.stage === 'world' && roomState?.selectedPlace;
  const activeDestination = isWorldStage
    ? getDestinationByPlace(roomState.selectedPlace)
    : null;

  return (
    <div
      className={`${
        isWorldStage ? 'h-dvh overflow-hidden' : 'min-h-dvh'
      } bg-slate-950 text-slate-100 flex flex-col`}
    >
      {/* Top Room Bar */}
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur border-b border-slate-800 pt-[env(safe-area-inset-top)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            {/* Room Code Copy */}
            <button
              type="button"
              onClick={() => handleCopy('code')}
              title="Copy 4-letter room code"
              className="min-h-9 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
            >
              <span className="text-[11px] uppercase tracking-wider text-slate-400">
                Room
              </span>
              <span className="font-display font-bold tracking-[0.2em] text-amber-300 text-sm">
                {session.roomCode}
              </span>
              {copiedMode === 'code' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                  <Check className="w-3.5 h-3.5" />
                  Copied!
                </span>
              ) : (
                <Copy className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>

            {/* One-click Copy Invite Link */}
            <button
              type="button"
              onClick={() => handleCopy('invite')}
              title="Copy shareable invite link"
              className="min-h-9 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
            >
              {copiedMode === 'invite' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300 font-semibold">Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden xs:inline sm:inline">Invite Link</span>
                </>
              )}
            </button>

            <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 pl-1">
              <Users className="w-3.5 h-3.5" />
              <span>{players.length || 1} online</span>
            </div>
          </div>

          {/* Player Roster Pills + Sound Toggle + Leave */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-[34vw] sm:max-w-xs">
              {players.map((p) => (
                <span
                  key={p.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-200 shrink-0"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="truncate max-w-20 sm:max-w-24">{p.name}</span>
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              title={muted ? 'Unmute sounds' : 'Mute sounds'}
              className="min-h-9 min-w-9 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white inline-flex items-center justify-center transition cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-slate-500" />
              ) : (
                <Volume2 className="w-4 h-4 text-amber-300" />
              )}
            </button>

            <button
              type="button"
              onClick={handleLeaveRoom}
              className="min-h-9 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Leave</span>
            </button>
          </div>
        </div>
      </header>

      {/* Screen 2 (Picker) or Screen 3 (3D Three.js World) */}
      <main className="flex-1 min-h-0 flex flex-col">
        {isWorldStage && activeDestination ? (
          <World3DScreen
            destination={activeDestination}
            localPlayer={session.player}
            players={players}
            groupSpark={roomState?.groupSpark || 0}
            completedLandmarks={roomState?.completedLandmarks || []}
            activeChallenge={roomState?.activeChallenge || null}
            muted={muted}
            onPositionUpdate={handlePositionUpdate}
            onStartChallenge={handleStartChallenge}
            onCastVote={handleCastVote}
            onResolveChallengeNow={handleResolveChallengeNow}
            onCloseChallenge={handleCloseChallenge}
            onBackToPicker={handleBackToPicker}
          />
        ) : (
          <DestinationPickerScreen
            selectedPlace={roomState?.selectedPlace || null}
            onSelectPlace={handleSelectPlace}
            onEnterWorld={handleEnterWorld}
          />
        )}
      </main>
    </div>
  );
}
