import { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  Compass,
} from 'lucide-react';
import { GAME_DESTINATIONS, REGIONS } from '../data/destinationsAdapter.js';

export default function DestinationPickerScreen({
  selectedPlace,
  onSelectPlace,
  onEnterWorld,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRegion, setActiveRegion] = useState('All');

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GAME_DESTINATIONS.filter((dest) => {
      const matchesRegion =
        activeRegion === 'All' || dest.region === activeRegion;
      if (!matchesRegion) return false;
      if (!q) return true;
      if (dest.place.toLowerCase().includes(q)) return true;
      return dest.activities.some((act) => act.name.toLowerCase().includes(q));
    });
  }, [searchQuery, activeRegion]);

  const activeDestination = useMemo(() => {
    if (!selectedPlace) return filteredDestinations[0] || GAME_DESTINATIONS[0];
    return (
      GAME_DESTINATIONS.find((d) => d.place === selectedPlace) ||
      filteredDestinations[0] ||
      GAME_DESTINATIONS[0]
    );
  }, [selectedPlace, filteredDestinations]);

  return (
    <div className="max-w-6xl mx-auto px-4 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:py-6 space-y-5">
      {/* Intro & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Pick a City &amp; Activity
          </h1>
          <p className="text-sm text-slate-400">
            Real destinations &amp; experiences from{' '}
            <code className="text-amber-300 text-xs bg-slate-900 px-1.5 py-0.5 rounded">
              destinations.js
            </code>
            . Tap any activity to open it on Bucketlistt.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search city or activity..."
            aria-label="Search city or activity"
            className="w-full min-h-11 pl-10 pr-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
          />
        </div>
      </div>

      {/* Region Filter Pills */}
      <div
        className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap"
        role="tablist"
        aria-label="Filter by region"
      >
        {REGIONS.map((region) => {
          const isActive = activeRegion === region;
          return (
            <button
              key={region}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveRegion(region)}
              className={`shrink-0 min-h-9 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition cursor-pointer ${
                isActive
                  ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-white'
              }`}
            >
              {region}
            </button>
          );
        })}
      </div>

      {/* Two-Column Picker Layout (stacks cleanly on mobile) */}
      {filteredDestinations.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-8 text-center space-y-2">
          <p className="text-slate-300 font-medium">
            No matching cities or activities found.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveRegion('All');
            }}
            className="text-sm text-amber-300 hover:text-amber-200 underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Cities / Places List */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">
              Destinations ({filteredDestinations.length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 max-h-[60vh] lg:max-h-[68vh] overflow-y-auto pr-0.5">
              {filteredDestinations.map((dest) => {
                const isSelected = activeDestination?.id === dest.id;
                const isRoomPick = selectedPlace === dest.place;

                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => onSelectPlace(dest.place)}
                    className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'bg-slate-800/90 border-amber-400/70 ring-1 ring-amber-400/40'
                        : 'bg-slate-900/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-white text-sm sm:text-base truncate">
                          {dest.place}
                        </span>
                        {isRoomPick && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3" />
                            Room Pick
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span>{dest.region}</span>
                        <span>•</span>
                        <span>
                          {dest.activities.length}{' '}
                          {dest.activities.length === 1 ? 'activity' : 'activities'}
                        </span>
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 mt-1 transition ${
                        isSelected ? 'text-amber-300 translate-x-0.5' : 'text-slate-500'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected City Details & Activities */}
          {activeDestination && (
            <div className="lg:col-span-7 rounded-2xl bg-slate-900/85 border border-slate-800 p-4 sm:p-6 space-y-5 lg:sticky lg:top-20">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
                    <MapPin className="w-3.5 h-3.5" />
                    {activeDestination.region}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white">
                    {activeDestination.place}
                  </h2>
                  <p className="text-sm text-slate-400">
                    {activeDestination.tagline}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEnterWorld?.(activeDestination.place)}
                    className="min-h-10 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition cursor-pointer shadow-md shadow-amber-500/15"
                  >
                    <Compass className="w-4 h-4" />
                    Explore 2D World
                  </button>

                  <a
                    href={activeDestination.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-10 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition"
                  >
                    View Place
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    Activities ({activeDestination.activities.length})
                  </span>
                  <span className="text-slate-500 normal-case font-normal">
                    Opens Bucketlistt
                  </span>
                </div>

                <ul className="space-y-2 max-h-[50vh] overflow-y-auto pr-0.5">
                  {activeDestination.activities.map((activity) => (
                    <li key={activity.id}>
                      <a
                        href={activity.bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group min-h-12 px-3.5 py-3 rounded-xl bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-400/50 flex items-center justify-between gap-3 transition"
                      >
                        <span className="text-sm text-slate-200 group-hover:text-white font-medium">
                          {activity.name}
                        </span>
                        <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-amber-300 group-hover:text-amber-200">
                          Explore
                          <ExternalLink className="w-3.5 h-3.5" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
