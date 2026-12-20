import React, { useEffect, useState } from 'react';
import { Utensils, Flame, IndianRupee, Beef } from 'lucide-react';
import { API_BASE_URL } from '../config';

const GOALS = ['Muscle Gain', 'Weight Loss', 'Maintenance'];
const DIET_TYPES = ['Veg', 'Egg', 'Non-Veg'];
const BUDGETS = [
  { label: '₹150/day', value: '150' },
  { label: '₹250/day', value: '250' },
  { label: '₹400/day', value: '400' },
];

export default function IndianDietBuilder({ defaultGoal = 'Muscle Gain' }) {
  const [goal, setGoal] = useState(defaultGoal);
  const [dietType, setDietType] = useState('Veg');
  const [budget, setBudget] = useState('250');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPlan = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ goal, dietType, budget });
        const res = await fetch(`${API_BASE_URL}/api/diet/indian-plan?${params.toString()}`);
        const data = await res.json();
        if (data.success) {
          setPlan(data.plan);
        }
      } catch (err) {
        console.error('Indian diet fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPlan();
  }, [goal, dietType, budget]);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 text-red-500 font-bold text-sm uppercase tracking-wider">
          <Utensils className="w-5 h-5" />
          <span>Indian Budget Diet Builder</span>
        </div>
        <span className="text-[11px] font-semibold text-zinc-400 bg-zinc-950 border border-zinc-800 px-2.5 py-1 rounded-full">
          Hostel & Home Friendly
        </span>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-zinc-400 mb-1.5 uppercase">Goal</label>
          <select
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-red-500"
          >
            {GOALS.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-zinc-400 mb-1.5 uppercase">Preference</label>
          <div className="grid grid-cols-3 gap-1.5">
            {DIET_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setDietType(type)}
                className={`text-xs font-bold py-2 rounded-xl border transition ${
                  dietType === type
                    ? 'bg-red-600 border-red-500 text-white'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-zinc-400 mb-1.5 uppercase">Daily Budget</label>
          <div className="grid grid-cols-3 gap-1.5">
            {BUDGETS.map((b) => (
              <button
                key={b.value}
                type="button"
                onClick={() => setBudget(b.value)}
                className={`text-xs font-bold py-2 rounded-xl border transition ${
                  budget === b.value
                    ? 'bg-red-600 border-red-500 text-white'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Macro Summary */}
      {loading ? (
        <p className="text-xs text-zinc-500">Generating budget meal plan...</p>
      ) : plan ? (
        <>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-center">
              <Flame className="w-4 h-4 text-orange-400 mx-auto mb-1" />
              <p className="text-[11px] text-zinc-400">Calories</p>
              <p className="text-sm font-black text-white">{plan.calories}</p>
            </div>
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-center">
              <Beef className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <p className="text-[11px] text-zinc-400">Protein</p>
              <p className="text-sm font-black text-white">{plan.protein}</p>
            </div>
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-center">
              <IndianRupee className="w-4 h-4 text-amber-400 mx-auto mb-1" />
              <p className="text-[11px] text-zinc-400">Est. Cost</p>
              <p className="text-sm font-black text-white">{plan.estimatedCost}</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {plan.meals.map((meal) => (
              <div
                key={meal.time}
                className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
              >
                <span className="text-xs font-bold text-red-400 uppercase tracking-wide shrink-0 w-24">
                  {meal.time}
                </span>
                <span className="text-xs text-zinc-200 flex-1">{meal.item}</span>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
