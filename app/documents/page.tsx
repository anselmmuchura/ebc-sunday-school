'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, FileText, Info } from 'lucide-react';


export default function DocumentsPage() {
  return (
    <div className="min-h-screen bg-[#F7F4EF] text-stone-900 pb-16">
      <header className="bg-white border-b border-stone-200 shadow-2xs">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Emmanuel Baptist Church · Children’s Ministry
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 mt-0.5">
              Ministry Documents & SOPs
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
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-5 text-amber-950 space-y-1.5 shadow-2xs">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Info className="w-4 h-4 text-amber-800 shrink-0" />
            <span>Module Not Ready for Rollout</span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed">
            This public document library will provide downloadable Standard Operating Procedures
            (SOPs), Child Safeguarding policies, and volunteer handbooks for all Children’s
            Ministry team members.
          </p>
        </div>

        <div className="space-y-3">
          
        </div>
      </main>
    </div>
  );
}