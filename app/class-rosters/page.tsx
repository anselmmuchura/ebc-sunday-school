'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Lock, Unlock, Users, Info } from 'lucide-react';

const COORDINATOR_PIN = '2001';

export default function ClassRostersPage() {
  const [unlocked, setUnlocked] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  const handleUnlock = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pinInput.trim() === COORDINATOR_PIN) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Incorrect Coordinator PIN.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4EF] text-stone-900 pb-16">
      <header className="bg-white border-b border-stone-200 shadow-2xs">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Emmanuel Baptist Church · Children’s Ministry
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 mt-0.5">
              Children’s Ministry Class Rosters
            </h1>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ministry Hub</span>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-8 space-y-6">
        {!unlocked ? (
          <section className="bg-white rounded-2xl border border-amber-300 p-6 max-w-md mx-auto shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-base">
              <Lock className="w-5 h-5" />
              <span>Coordinator PIN Required</span>
            </div>
            <p className="text-xs sm:text-sm text-stone-600">
              Enter the Coordinator PIN to access enrolled children rosters, parent contact
              numbers, and allergy alerts.
            </p>
            <form onSubmit={handleUnlock} className="space-y-3">
              <input
                type="password"
                required
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter Coordinator PIN"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
              {pinError && <p className="text-xs font-semibold text-rose-700">{pinError}</p>}
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-sm font-semibold"
              >
                <Unlock className="w-4 h-4" />
                <span>Unlock Class Rosters</span>
              </button>
            </form>
          </section>
        ) : (
          <section className="space-y-4">
            <div className="rounded-2xl bg-amber-50 border border-amber-300 p-5 text-amber-950 space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Info className="w-4 h-4 text-amber-800 shrink-0" />
                <span>Module Ready for Sunday Rollout</span>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed">
                This restricted coordinator module will display enrolled children grouped by
                Nursery, 3–4 Yrs, 5–6 Yrs, 7–8 Yrs, and 9–11 Yrs classes along with parent phone
                numbers and allergy alerts.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-6 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-stone-900">Coordinator Session Active</h2>
                  <p className="text-xs text-stone-500">
                    Ready for class enrollment lists and parent emergency contact lookup.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setUnlocked(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-stone-700"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Lock</span>
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}