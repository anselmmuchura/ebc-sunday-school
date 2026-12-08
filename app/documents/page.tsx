'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  FileText,
  BookOpen,
  Lock,
} from 'lucide-react';
import {
  MINISTRY_DOCUMENTS,
  type DocumentCategory,
} from '@/lib/ministry-documents';

type FilterTab = 'All' | DocumentCategory;

const FILTER_TABS: readonly FilterTab[] = [
  'All',
  'SOPs',
  'Volunteer Guides',
  'Child Protection',
];

export default function DocumentsPage() {
  const [selectedTab, setSelectedTab] = useState<FilterTab>('All');

  const visibleDocs = useMemo(() => {
    if (selectedTab === 'All') return MINISTRY_DOCUMENTS;
    return MINISTRY_DOCUMENTS.filter((d) => d.category === selectedTab);
  }, [selectedTab]);

  return (
    <div className="min-h-screen bg-[#F7F4EF] text-stone-900 pb-16">
      <header className="bg-white border-b border-stone-200 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Emmanuel Baptist Church · Children’s Ministry
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 mt-0.5">
              Ministry Documents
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

      <main className="max-w-5xl mx-auto px-4 pt-8 space-y-6">
        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSelectedTab(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                selectedTab === tab
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleDocs.map((doc) => (
            <Link
              key={doc.slug}
              href={`/documents/${doc.slug}`}
              className="group rounded-2xl border border-stone-200 bg-white hover:bg-stone-50 p-5 shadow-2xs flex flex-col justify-between gap-4 transition"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-900">
                    <FileText className="w-3 h-3" />
                    <span>{doc.format}</span>
                  </span>

                  {doc.requiresCoordinatorPin && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                      <Lock className="w-3 h-3" />
                      <span>Coordinator PIN</span>
                    </span>
                  )}
                </div>

                <h2 className="text-base font-extrabold text-stone-900 group-hover:text-sky-900">
                  {doc.title}
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  {doc.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-stone-100 inline-flex items-center gap-1.5 text-xs font-bold text-stone-900">
                <BookOpen className="w-3.5 h-3.5 text-sky-800" />
                <span>{doc.requiresCoordinatorPin ? 'Unlock & Read Document' : 'Read Document'}</span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}