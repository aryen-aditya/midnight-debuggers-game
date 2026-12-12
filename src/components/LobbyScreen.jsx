import { useEffect, useState } from 'react';
import {
  Compass,
  Plus,
  ArrowRight,
  Users,
  ShieldCheck,
  Copy,
  Check,
} from 'lucide-react';
import { generateRoomCode } from '../multiplayer/roomSync.js';

export default function LobbyScreen({ initialName = '', onEnterRoom }) {
  const [nickname, setNickname] = useState(initialName);
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const codeFromUrl = params
        .get('room')
        ?.toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 4);
      if (codeFromUrl && codeFromUrl.length === 4) {
        setRoomCode(codeFromUrl);
      }
    } catch {
      // Ignore invalid URL
    }
  }, []);

  async function handleCopyInvite() {
    const code = roomCode.length === 4 ? roomCode : generateRoomCode();
    if (roomCode.length !== 4) {
      setRoomCode(code);
    }
    const inviteUrl = `${window.location.origin}/?room=${code}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  const cleanNickname = nickname.trim();

  function handleCreateRoom(e) {
    e.preventDefault();
    if (!cleanNickname) {
      setError('Enter a nickname first so your crew knows who you are.');
      return;
    }
    setError('');
    onEnterRoom({ nickname: cleanNickname, roomCode: generateRoomCode() });
  }

  function handleJoinRoom(e) {
    e.preventDefault();
    if (!cleanNickname) {
      setError('Enter a nickname first so your crew knows who you are.');
      return;
    }
    const normalized = roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (normalized.length !== 4) {
      setError('Enter a valid 4-character invite code (e.g. K7M2).');
      return;
    }
    setError('');
    onEnterRoom({ nickname: cleanNickname, roomCode: normalized });
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/25 text-amber-300 text-xs font-medium tracking-wide uppercase">
            <Compass className="w-3.5 h-3.5" />
            Midnight Debuggers
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Private Room Lobby
          </h1>
          <p className="text-sm text-slate-400">
            Create an invite-only 4-letter room or join your friends to pick your next adventure.
          </p>
        </div>

        {/* Main Card */}
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl shadow-black/50 p-5 sm:p-6 space-y-5">
          {/* Nickname */}
          <div className="space-y-1.5">
            <label
              htmlFor="nickname-input"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Your Nickname
            </label>
            <input
              id="nickname-input"
              type="text"
              maxLength={20}
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Trailblazer"
              autoComplete="nickname"
              className="w-full min-h-11 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent text-base"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="text-xs sm:text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3.5 py-2.5"
            >
              {error}
            </div>
          )}

          {/* Create Room */}
          <form onSubmit={handleCreateRoom}>
            <button
              type="submit"
              className="w-full min-h-12 px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-slate-950 font-semibold text-base flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-amber-500/10"
            >
              <Plus className="w-5 h-5" />
              Create Private Room
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-800" />
            <span className="mx-3 text-xs uppercase tracking-widest text-slate-500">
              or join with code
            </span>
            <div className="flex-grow border-t border-slate-800" />
          </div>

          {/* Join Room */}
          <form onSubmit={handleJoinRoom} className="flex flex-col sm:flex-row gap-2.5">
            <label htmlFor="room-code-input" className="sr-only">
              4-character room code
            </label>
            <input
              id="room-code-input"
              type="text"
              inputMode="text"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              maxLength={4}
              value={roomCode}
              onChange={(e) => {
                const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                setRoomCode(val);
                if (error) setError('');
              }}
              placeholder="CODE"
              className="sm:w-36 min-h-12 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-center font-display text-lg font-bold tracking-[0.25em] text-amber-300 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent"
            />
            <button
              type="submit"
              className="flex-1 min-h-12 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-[0.99] border border-slate-700 text-white font-semibold text-base flex items-center justify-center gap-2 transition cursor-pointer"
            >
              Join Room
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* One-click Copy Invite Link */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs text-slate-400">
              Inviting friends? Share a direct room link:
            </span>
            <button
              type="button"
              onClick={handleCopyInvite}
              className="relative min-h-9 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-amber-300 inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
            >
              {copiedInvite ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Invite</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-center gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            Multi-tab sync ready
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
            Real destinations only
          </span>
        </div>
      </div>
    </div>
  );
}
