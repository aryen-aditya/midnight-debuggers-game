// Hybrid real-time room synchronization:
// 1. Firebase Realtime Database (when VITE_FIREBASE_* env keys are configured) for cross-device play.
// 2. BroadcastChannel + localStorage fallback (when env keys are empty) for local multi-tab play.

import {
  ref,
  onValue,
  onDisconnect,
  runTransaction,
  update,
  remove,
} from 'firebase/database';
import { getRealtimeDb, isFirebaseConfigured } from './firebaseConfig.js';

const CHANNEL_PREFIX = 'mdg_channel_';
const STORAGE_PREFIX = 'mdg_room_';
const PLAYER_TTL_MS = 15000;

export const AVATAR_COLORS = [
  '#f59e0b', // Amber
  '#38bdf8', // Sky
  '#fb7185', // Rose
  '#34d399', // Emerald
  '#a78bfa', // Violet
  '#f97316', // Orange
];

export function getSyncMode() {
  return isFirebaseConfigured() ? 'firebase' : 'local';
}

export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function createPlayerId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID().slice(0, 8);
  }
  return `p_${Math.random().toString(36).slice(2, 10)}`;
}

function defaultRoomState(code, hostId) {
  return {
    code,
    hostId,
    stage: 'lobby', // 'lobby' | 'select' | 'briefing' | 'world'
    selectedPlace: null,
    groupSpark: 0,
    completedLandmarks: [],
    activeChallenge: null,
    celebrationTick: 0,
    lastEvent: null,
    players: {},
    updatedAt: Date.now(),
  };
}

function makeInitialPlayer(player) {
  return {
    id: player.id,
    name: player.name,
    color: player.color,
    x: 640 + (Math.random() - 0.5) * 90,
    y: 380 + (Math.random() - 0.5) * 70,
    vx: 0,
    vy: 0,
    facing: 'down',
    lastSeen: Date.now(),
  };
}

function normalizeRoom(room, fallbackCode, fallbackHostId) {
  const base = room || defaultRoomState(fallbackCode, fallbackHostId);
  const completedLandmarks = Array.isArray(base.completedLandmarks)
    ? base.completedLandmarks
    : Object.values(base.completedLandmarks || {});

  const activeChallenge = base.activeChallenge
    ? {
        ...base.activeChallenge,
        options: Array.isArray(base.activeChallenge.options)
          ? base.activeChallenge.options
          : Object.values(base.activeChallenge.options || {}),
        votes: base.activeChallenge.votes || {},
      }
    : null;

  return {
    ...defaultRoomState(fallbackCode, fallbackHostId),
    ...base,
    completedLandmarks,
    activeChallenge,
    players: base.players || {},
  };
}

export function pruneStalePlayers(room) {
  const now = Date.now();
  const active = {};
  for (const [id, p] of Object.entries(room.players || {})) {
    if (p && now - (p.lastSeen || 0) < PLAYER_TTL_MS) {
      active[id] = p;
    }
  }
  const ids = Object.keys(active);
  let hostId = room.hostId;
  if (ids.length > 0 && !active[hostId]) {
    hostId = ids[0];
  }
  return { ...room, hostId, players: active };
}

function resolveChallengeDraft(draft) {
  if (!draft.activeChallenge || draft.activeChallenge.resolved) return;
  draft.activeChallenge.resolved = true;
  const landmarkId = draft.activeChallenge.landmarkId;
  if (!Array.isArray(draft.completedLandmarks)) {
    draft.completedLandmarks = [];
  }
  const alreadyDone = draft.completedLandmarks.includes(landmarkId);
  if (!alreadyDone) {
    draft.completedLandmarks.push(landmarkId);
    const boost = draft.activeChallenge.sparkReward || 25;
    draft.groupSpark = Math.min(100, (draft.groupSpark || 0) + boost);
  }
  draft.celebrationTick = (draft.celebrationTick || 0) + 1;
  draft.lastEvent = {
    text: `${draft.activeChallenge.landmarkName} sparked! Group Spark is now ${draft.groupSpark}%`,
    ts: Date.now(),
  };
}

function applyStageMutation(draft, stage, selectedPlace) {
  draft.stage = stage;
  if (selectedPlace !== undefined) {
    const placeChanged = draft.selectedPlace !== selectedPlace;
    draft.selectedPlace = selectedPlace;
    if (placeChanged) {
      draft.completedLandmarks = [];
      draft.activeChallenge = null;
      draft.groupSpark = 0;
    }
  }
  draft.updatedAt = Date.now();
  return draft;
}

// ---------------------------------------------------------------------------
// Local Multi-Tab Fallback (BroadcastChannel + localStorage)
// ---------------------------------------------------------------------------

function readStoredRoom(code) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${code}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeStoredRoom(code, state) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${code}`, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

class LocalRoomTransport {
  constructor(code, player, onUpdate) {
    this.code = code;
    this.playerId = player.id;
    this.onUpdate = onUpdate;
    this.channel =
      typeof BroadcastChannel !== 'undefined'
        ? new BroadcastChannel(`${CHANNEL_PREFIX}${this.code}`)
        : null;

    this.handleMessage = (event) => {
      if (event?.data?.type === 'ROOM_STATE') {
        this.onUpdate(pruneStalePlayers(event.data.state));
      }
    };

    this.handleStorage = (event) => {
      if (event.key === `${STORAGE_PREFIX}${this.code}` && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          this.onUpdate(pruneStalePlayers(parsed));
        } catch {
          // Ignore malformed snapshot
        }
      }
    };

    this.handleUnload = () => {
      this.removeSelf();
    };

    if (this.channel) {
      this.channel.addEventListener('message', this.handleMessage);
    }
    window.addEventListener('storage', this.handleStorage);
    window.addEventListener('beforeunload', this.handleUnload);
    window.addEventListener('pagehide', this.handleUnload);

    const existing = readStoredRoom(this.code);
    const room = existing
      ? pruneStalePlayers(normalizeRoom(existing, this.code, player.id))
      : defaultRoomState(this.code, player.id);

    if (!room.hostId || !room.players[room.hostId]) {
      room.hostId = Object.keys(room.players)[0] || player.id;
    }
    room.players[player.id] = makeInitialPlayer(player);
    this.commit(room);

    this.heartbeatTimer = setInterval(() => {
      this.mutate((draft) => {
        if (draft.players[this.playerId]) {
          draft.players[this.playerId].lastSeen = Date.now();
        }
        return draft;
      }, false);
    }, 3000);
  }

  getLatest() {
    const stored = readStoredRoom(this.code);
    return stored
      ? pruneStalePlayers(normalizeRoom(stored, this.code, this.playerId))
      : defaultRoomState(this.code, this.playerId);
  }

  commit(room, notifyLocal = true) {
    const cleaned = pruneStalePlayers({ ...room, updatedAt: Date.now() });
    writeStoredRoom(this.code, cleaned);
    if (this.channel) {
      this.channel.postMessage({ type: 'ROOM_STATE', state: cleaned });
    }
    if (notifyLocal) {
      this.onUpdate(cleaned);
    }
    return cleaned;
  }

  mutate(updater, notifyLocal = true) {
    const current = this.getLatest();
    const next = updater(structuredClone(current));
    if (!next) return current;
    return this.commit(next, notifyLocal);
  }

  updatePosition(x, y, vx, vy, facing) {
    const current = this.getLatest();
    const me = current.players[this.playerId];
    if (!me) return;
    current.players[this.playerId] = {
      ...me,
      x,
      y,
      vx,
      vy,
      facing,
      lastSeen: Date.now(),
    };
    this.commit(current, false);
  }

  removeSelf() {
    const current = readStoredRoom(this.code);
    if (current?.players?.[this.playerId]) {
      delete current.players[this.playerId];
      this.commit(current, false);
    }
  }

  destroy() {
    clearInterval(this.heartbeatTimer);
    if (this.channel) {
      this.channel.removeEventListener('message', this.handleMessage);
      this.channel.close();
    }
    window.removeEventListener('storage', this.handleStorage);
    window.removeEventListener('beforeunload', this.handleUnload);
    window.removeEventListener('pagehide', this.handleUnload);
    this.removeSelf();
  }
}

// ---------------------------------------------------------------------------
// Firebase Realtime Database Transport (Cross-Device)
// ---------------------------------------------------------------------------

class FirebaseRoomTransport {
  constructor(code, player, onUpdate) {
    this.code = code;
    this.playerId = player.id;
    this.onUpdate = onUpdate;
    this.db = getRealtimeDb();
    this.roomRef = ref(this.db, `rooms/${this.code}`);
    this.playerRef = ref(this.db, `rooms/${this.code}/players/${this.playerId}`);

    this.handleUnload = () => {
      remove(this.playerRef).catch(() => {});
    };

    window.addEventListener('beforeunload', this.handleUnload);
    window.addEventListener('pagehide', this.handleUnload);

    // Subscribe to real-time room updates
    this.unsubscribe = onValue(this.roomRef, (snapshot) => {
      const val = snapshot.val();
      if (!val) return;
      const normalized = pruneStalePlayers(
        normalizeRoom(val, this.code, this.playerId)
      );
      this.onUpdate(normalized);
    });

    // Register automatic server-side disconnect cleanup
    onDisconnect(this.playerRef).remove().catch(() => {});

    // Join or create room atomically
    runTransaction(this.roomRef, (current) => {
      const room = pruneStalePlayers(
        normalizeRoom(current, this.code, player.id)
      );
      if (!room.hostId || !room.players[room.hostId]) {
        room.hostId = Object.keys(room.players)[0] || player.id;
      }
      room.players[player.id] = makeInitialPlayer(player);
      room.updatedAt = Date.now();
      return room;
    }).catch(() => {});

    // Heartbeat keeps presence fresh across devices
    this.heartbeatTimer = setInterval(() => {
      update(this.playerRef, { lastSeen: Date.now() }).catch(() => {});
    }, 4000);
  }

  mutate(updater) {
    runTransaction(this.roomRef, (current) => {
      const draft = pruneStalePlayers(
        normalizeRoom(current, this.code, this.playerId)
      );
      return updater(draft);
    }).catch(() => {});
  }

  updatePosition(x, y, vx, vy, facing) {
    update(this.playerRef, {
      x,
      y,
      vx,
      vy,
      facing,
      lastSeen: Date.now(),
    }).catch(() => {});
  }

  destroy() {
    clearInterval(this.heartbeatTimer);
    if (this.unsubscribe) {
      this.unsubscribe();
    }
    window.removeEventListener('beforeunload', this.handleUnload);
    window.removeEventListener('pagehide', this.handleUnload);
    remove(this.playerRef).catch(() => {});
  }
}

// ---------------------------------------------------------------------------
// Unified RoomSyncClient
// ---------------------------------------------------------------------------

export class RoomSyncClient {
  constructor(roomCode, player, onUpdate) {
    this.code = roomCode.toUpperCase();
    this.playerId = player.id;
    this.syncMode = getSyncMode();

    this.transport =
      this.syncMode === 'firebase'
        ? new FirebaseRoomTransport(this.code, player, onUpdate)
        : new LocalRoomTransport(this.code, player, onUpdate);
  }

  updatePosition(x, y, vx, vy, facing) {
    this.transport.updatePosition(x, y, vx, vy, facing);
  }

  setStage(stage, selectedPlace = undefined) {
    this.transport.mutate((draft) =>
      applyStageMutation(draft, stage, selectedPlace)
    );
  }

  startChallenge(challenge) {
    this.transport.mutate((draft) => {
      draft.activeChallenge = {
        ...challenge,
        votes: {},
        resolved: false,
      };
      draft.updatedAt = Date.now();
      return draft;
    });
  }

  castVote(optionIndex) {
    this.transport.mutate((draft) => {
      if (!draft.activeChallenge || draft.activeChallenge.resolved) return draft;
      if (!draft.activeChallenge.votes) draft.activeChallenge.votes = {};
      draft.activeChallenge.votes[this.playerId] = optionIndex;

      const playerIds = Object.keys(draft.players || {});
      const voteCount = Object.keys(draft.activeChallenge.votes).length;

      if (voteCount >= Math.max(1, playerIds.length)) {
        resolveChallengeDraft(draft);
      }
      draft.updatedAt = Date.now();
      return draft;
    });
  }

  resolveChallengeNow() {
    this.transport.mutate((draft) => {
      if (!draft.activeChallenge || draft.activeChallenge.resolved) return draft;
      resolveChallengeDraft(draft);
      draft.updatedAt = Date.now();
      return draft;
    });
  }

  closeChallenge() {
    this.transport.mutate((draft) => {
      draft.activeChallenge = null;
      draft.updatedAt = Date.now();
      return draft;
    });
  }

  destroy() {
    this.transport.destroy();
  }
}
