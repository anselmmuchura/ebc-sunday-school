'use client';

import React from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  UserCheck,
  Users,
  BookOpen,
  FileText,
  HeartHandshake,
  Lock,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export default function ChildrensMinistryLandingPage() {
  return (
    <div className="min-h-screen bg-[#F7F4EF] text-stone-900 pb-16">
      <header className="bg-white border-b border-stone-200 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Emmanuel Baptist Church</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 mt-1">
              Children’s Ministry Hub
            </h1>
            <p className="text-sm text-stone-600 mt-1">
              Volunteer scheduling, classroom resources, safeguarding documents, and team prayer.
            </p>
          </div>

          {/* <Link
            href="/coordinator"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white transition self-start sm:self-auto"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Coordinator Console</span>
          </Link> */}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* 1. Volunteer Sign-Up (/volunteers) */}
          <Link
            href="/volunteers"
            className="group bg-white hover:bg-amber-50/40 rounded-2xl border-2 border-amber-300 p-6 shadow-2xs transition flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
                  Available for All
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-stone-900 mt-4 group-hover:text-amber-900">
                Volunteers Schedule
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                View monthly Sunday School rosters, sign up for open class or nursery roles, and
                manage your monthly schedule.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900">
              <span>Open Volunteer Roster</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          {/* 2. Check-In / Out (/check-in) */}
          <Link
            href="/check-in"
            className="group bg-white hover:bg-stone-50 rounded-2xl border border-stone-200 p-6 shadow-2xs transition flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center">
                  <UserCheck className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  <Lock className="w-3 h-3" />
                  <span>Coordinator PIN</span>
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-stone-900 mt-4">Check-In / Out</h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                Sunday morning child arrival check-in, parent security tag matching, and safe
                pick-up release logs.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-800">
              <span>Go to Check-In / Out</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          {/* 3. Class Rosters (/class-rosters) */}
          <Link
            href="/class-rosters"
            className="group bg-white hover:bg-stone-50 rounded-2xl border border-stone-200 p-6 shadow-2xs transition flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  <Lock className="w-3 h-3" />
                  <span>Coordinator PIN</span>
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-stone-900 mt-4">Class Rosters</h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                Enrolled children by age group (Nursery through 11 Yrs), allergy notes, and parent
                emergency contacts.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-800">
              <span>Go to Class Rosters</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          {/* 4. Curriculum (/curriculum) */}
          <Link
            href="/curriculum"
            className="group bg-white hover:bg-stone-50 rounded-2xl border border-stone-200 p-6 shadow-2xs transition flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
                  Available for All
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-stone-900 mt-4">Curriculum</h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                Weekly Bible lesson outlines, memory verses, craft guides, and teaching notes by
                age class.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <span>Open Curriculum</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          {/* 5. Documents (/documents) */}
          <Link
            href="/documents"
            className="group bg-white hover:bg-stone-50 rounded-2xl border border-stone-200 p-6 shadow-2xs transition flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-800 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
                  Available for All
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-stone-900 mt-4">Volunteer Documents</h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                Ministry SOPs, Child Safeguarding Policy, Volunteer Handbooks, and Sunday check-in
                guides.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-900">
              <span>Open Ministry Documents</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          {/* 6. Prayer Wall (/prayer-wall) */}
          <Link
            href="/prayer-wall"
            className="group bg-white hover:bg-stone-50 rounded-2xl border border-stone-200 p-6 shadow-2xs transition flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
                  Available for All
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-stone-900 mt-4">Prayer Wall</h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                Share and pray over requests submitted by Sunday School teachers, assistants, and
                ministry volunteers.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-800">
              <span>Open Prayer Wall</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}