import React, { useEffect, useState } from 'react';
import { TrendingUp, Trophy, Dumbbell } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function OverloadEngineCard() {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const token = localStorage.getItem('titanfit_token');
        const res = await fetch(`${API_BASE_URL}/api/workouts/overload-suggestions`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) {
          setSuggestions(data.data);
        }
      } catch (err) {
        console.error('Overload fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, []);

  if (loading) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-xs text-zinc-400">
        Analyzing your lifting history...
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-red-500 font-bold text-sm uppercase tracking-wider">
          <TrendingUp className="w-5 h-5" />
          <span>Smart Progressive Overload & PRs</span>
        </div>
        <span className="text-[11px] font-semibold text-zinc-400 bg-zinc-950 border border-zinc-800 px-2.5 py-1 rounded-full">
          Auto 1RM Engine
        </span>
      </div>

      {suggestions.length === 0 ? (
        <p className="text-xs text-zinc-500">
          Log your first workout to unlock automatic next-session targets and PR estimates.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {suggestions.slice(0, 6).map((item) => (
            <div
              key={item.exercise}
              className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                  <Dumbbell className="w-4 h-4 text-red-500 shrink-0" />
                  {item.exercise}
                </h4>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full shrink-0">
                  <Trophy className="w-3 h-3" /> 1RM: {item.best1RM} kg
                </span>
              </div>

              <p className="text-xs text-zinc-400">
                Last: <span className="text-zinc-200 font-semibold">{item.lastSets}×{item.lastReps} @ {item.lastWeight} kg</span>
                {' '}(Vol: {item.lastVolume} kg)
              </p>

              <p className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-2.5 py-1.5">
                Next Target: {item.suggestion}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
