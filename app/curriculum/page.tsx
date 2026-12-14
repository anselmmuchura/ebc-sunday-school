'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ExternalLink,
  RefreshCw,
  Users,
} from 'lucide-react';
import {
  getCurriculumScheduleForYear,
  type CurriculumSlot,
} from '@/lib/curriculum-schedule';

function TrackLinkCell({
  slot,
  trackLabel,
}: {
  slot: CurriculumSlot;
  trackLabel: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
          {trackLabel}
        </span>
        {slot.isCyclicWrap && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-900">
            <RefreshCw className="w-2.5 h-2.5" />
            Cycle Loop
          </span>
        )}
      </div>
      <a
        href={slot.bitsAndPiecesUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex items-start gap-1 text-xs sm:text-sm font-semibold text-emerald-900 hover:text-emerald-700 underline decoration-emerald-300 underline-offset-2"
      >
        <span>{slot.label}</span>
        <ExternalLink className="w-3.5 h-3.5 mt-0.5 shrink-0 opacity-70 group-hover:opacity-100" />
      </a>
    </div>
  );
}

export default function CurriculumPage() {
  const [selectedYear, setSelectedYear] = useState<number>(2027);
  const [today, setToday] = useState<{ year: number; monthIndex: number } | null>(null);
  const rowRefs = useRef<Record<number, HTMLTableRowElement | null>>({});
  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    const current = new Date();
    setToday({
      year: current.getFullYear(),
      monthIndex: current.getMonth(),
    });
  }, []);

  const schedule = useMemo(
    () => getCurriculumScheduleForYear(selectedYear),
    [selectedYear]
  );

  const isCurrentYear = today?.year === selectedYear;
  const currentMonthIndex = today?.monthIndex ?? -1;

  const jumpToMonth = (monthIndex: number) => {
    const tableRow = rowRefs.current[monthIndex];
    const cardEl = cardRefs.current[monthIndex];

    if (tableRow && window.innerWidth >= 1024) {
      tableRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4EF] text-stone-900 pb-16">
      <header className="bg-white border-b border-stone-200 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Emmanuel Baptist Church · Children’s Ministry
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 mt-0.5">
              Sunday School Curriculum & Praise Time
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex rounded-xl bg-stone-100 p-1 border border-stone-200">
              {[2027, 2028, 2029].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    selectedYear === yr
                      ? 'bg-[#2B1E16] text-amber-200 shadow-2xs'
                      : 'text-stone-700 hover:text-stone-950'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            <Link
              href="/volunteers"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 transition"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Volunteer Schedule</span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ministry Hub</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        <div className="rounded-2xl bg-white border border-stone-200 p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-bold text-stone-900">
                Cyclic Annual Rotation ({selectedYear})
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                Praise Time covers <strong>2 New City Catechism questions per month</strong> (wrapping
                back after Question 52), and each age-graded track loops back to the start of its
                cycle once finished. Click any lesson to open its Praise Factory{' '}
                <strong>Bits and Pieces</strong> page.
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-stone-100">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-500 mb-2">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Jump to Month</span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {schedule.map((row) => {
                const isCurrent = isCurrentYear && row.monthIndex === currentMonthIndex;
                return (
                  <button
                    key={row.monthName}
                    type="button"
                    onClick={() => jumpToMonth(row.monthIndex)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border transition ${
                      isCurrent
                        ? 'bg-amber-200 text-amber-950 border-amber-400'
                        : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
                    }`}
                  >
                    {row.monthName.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-2xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#2B1E16] text-amber-100 text-xs uppercase tracking-wider">
                <th className="py-3.5 px-4 font-bold">Month</th>
                <th className="py-3.5 px-4 font-bold">Praise Time (2 NCC Qs/Mo)</th>
                <th className="py-3.5 px-4 font-bold">
                  3–6 Yrs (9–10 AM) & 3–4 Yrs / Nursery 10 AM–12 (HSK)
                </th>
                <th className="py-3.5 px-4 font-bold">5–6 Yrs 10 AM–12 (DDD)</th>
                <th className="py-3.5 px-4 font-bold">
                  7–11 Yrs (9–10 AM) & 7–8 / 9–11 Yrs 10 AM–12 (PFI)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 text-sm">
              {schedule.map((row) => {
                const isCurrent = isCurrentYear && row.monthIndex === currentMonthIndex;
                return (
                  <tr
                    key={row.monthName}
                    ref={(el) => {
                      rowRefs.current[row.monthIndex] = el;
                    }}
                    className={isCurrent ? 'bg-amber-50/80' : 'hover:bg-stone-50/70'}
                  >
                    <td className="py-4 px-4 font-bold text-stone-900 align-top whitespace-nowrap">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span>{row.monthName}</span>
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-950">
                              Current
                            </span>
                          )}
                        </div>
                        <Link
                          href={`/volunteers?year=${selectedYear}&month=${row.monthIndex + 1}`}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-900 hover:underline"
                        >
                          <span>Roster</span>
                        </Link>
                      </div>
                    </td>
                    <td className="py-4 px-4 align-top">
                      <p className="font-semibold text-stone-900">
                        {row.praiseTime.questionsLabel}
                      </p>
                      {row.praiseTime.topicHint && (
                        <p className="text-xs text-stone-600 mt-0.5">
                          ({row.praiseTime.topicHint})
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-4 align-top">
                      <TrackLinkCell slot={row.hsk} trackLabel="HSK" />
                    </td>
                    <td className="py-4 px-4 align-top">
                      <TrackLinkCell slot={row.ddd} trackLabel="DDD" />
                    </td>
                    <td className="py-4 px-4 align-top">
                      <TrackLinkCell slot={row.pfi} trackLabel="PFI" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile / Tablet Card View */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:hidden gap-4">
          {schedule.map((row) => {
            const isCurrent = isCurrentYear && row.monthIndex === currentMonthIndex;
            return (
              <div
                key={row.monthName}
                ref={(el) => {
                  cardRefs.current[row.monthIndex] = el;
                }}
                className={`rounded-2xl border p-4 bg-white shadow-2xs space-y-3 ${
                  isCurrent ? 'border-amber-400 ring-2 ring-amber-200/60' : 'border-stone-200'
                }`}
              >
                <div className="flex items-center justify-between border-b border-stone-100 pb-2 gap-2">
                  <h3 className="font-extrabold text-base text-stone-900">
                    {row.monthName} {selectedYear}
                  </h3>
                  <div className="flex items-center gap-2">
                    {isCurrent && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-950">
                        Current Month
                      </span>
                    )}
                    <Link
                      href={`/volunteers?year=${selectedYear}&month=${row.monthIndex + 1}`}
                      className="text-xs font-bold text-amber-900 hover:underline"
                    >
                      Roster →
                    </Link>
                  </div>
                </div>

                <div className="rounded-xl bg-stone-50 p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
                    Praise Time
                  </p>
                  <p className="text-sm font-bold text-stone-900 mt-0.5">
                    {row.praiseTime.questionsLabel}
                    {row.praiseTime.topicHint ? ` (${row.praiseTime.topicHint})` : ''}
                  </p>
                </div>

                <div className="space-y-3">
                  <TrackLinkCell
                    slot={row.hsk}
                    trackLabel="3–6 Yrs (9–10 AM) & 3–4 / Nursery 10 AM–12 · HSK"
                  />
                  <TrackLinkCell slot={row.ddd} trackLabel="5–6 Yrs 10 AM–12 · DDD" />
                  <TrackLinkCell
                    slot={row.pfi}
                    trackLabel="7–11 Yrs (9–10 AM) & 7–8 / 9–11 Yrs 10 AM–12 · PFI"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}