'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Download,
  Lock,
  Unlock,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import {
  COORDINATOR_PIN,
  getDocumentBySlug,
} from '@/lib/ministry-documents';

interface DocumentReaderClientProps {
  slug: string;
}

export default function DocumentReaderClient({ slug }: DocumentReaderClientProps) {
  const doc = getDocumentBySlug(slug);

  const [pin, setPin] = useState<string>('');
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [needsPin, setNeedsPin] = useState<boolean>(
    Boolean(doc?.requiresCoordinatorPin)
  );

  const [htmlContent, setHtmlContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchDocumentContent = useCallback(
    async (activePin: string) => {
      if (!doc) return;
      setIsLoading(true);
      setErrorMsg(null);

      try {
        const headers: Record<string, string> = {};
        if (doc.requiresCoordinatorPin && activePin) {
          headers['x-coordinator-pin'] = activePin;
        }

        const res = await fetch(`/api/documents/${doc.slug}`, {
          cache: 'no-store',
          headers,
        });
        const data = (await res.json()) as {
          htmlContent?: string;
          content?: string;
          error?: string;
        };

        if (res.status === 403) {
          setNeedsPin(true);
          setIsLoading(false);
          return;
        }

        if (!res.ok) {
          throw new Error(data.error || 'Could not load document.');
        }

        setNeedsPin(false);
        setHtmlContent(data.htmlContent ?? data.content ?? '');
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Error loading document.');
      } finally {
        setIsLoading(false);
      }
    },
    [doc]
  );

  useEffect(() => {
    if (!doc) {
      setIsLoading(false);
      return;
    }
    if (doc.requiresCoordinatorPin && pin !== COORDINATOR_PIN) {
      setNeedsPin(true);
      setIsLoading(false);
      return;
    }
    fetchDocumentContent(pin);
  }, [doc, pin, fetchDocumentContent]);

  const handlePinSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = pinInput.trim();
    if (trimmed !== COORDINATOR_PIN) {
      setPinError('Incorrect Coordinator PIN.');
      return;
    }
    setPinError('');
    setPin(trimmed);
    setPinInput('');
    setNeedsPin(false);
    fetchDocumentContent(trimmed);
  };

  if (!doc) {
    return (
      <div className="min-h-screen bg-[#F7F4EF] text-stone-900 p-6">
        <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
          <h1 className="text-lg font-extrabold">Document Not Found</h1>
          <Link
            href="/documents"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-stone-900 text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Documents</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F4EF] text-stone-900 pb-16">
       <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-stone-200 shadow-2xs">
        <div className="max-w-4xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Link
              href="/documents"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Documents</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-stone-50 text-stone-700 border border-stone-300 transition"
            >
              <span>Ministry Hub</span>
            </Link>
          </div>

          {!needsPin && (
            <a
              href={`/api/documents/${doc.slug}?download=1`}
              download={`${doc.slug}.pdf`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-700 hover:bg-sky-800 text-white transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-8">
        {needsPin ? (
          <section className="bg-white rounded-2xl border border-amber-300 p-6 max-w-md mx-auto shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-base">
              <Lock className="w-5 h-5" />
              <span>Coordinator PIN Required</span>
            </div>
            <p className="text-xs sm:text-sm text-stone-600">
              Enter the Coordinator PIN to read <strong>{doc.title}</strong>.
            </p>
            <form onSubmit={handlePinSubmit} className="space-y-3">
              <input
                type="password"
                required
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter Coordinator PIN"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
              {pinError && (
                <p className="text-xs font-semibold text-rose-700">{pinError}</p>
              )}
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-sm font-semibold"
              >
                <Unlock className="w-4 h-4" />
                <span>Unlock & Read Document</span>
              </button>
            </form>
          </section>
        ) : (
          <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-2xs space-y-6">
            <div className="border-b border-stone-200 pb-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold bg-sky-100 text-sky-900">
                  <FileText className="w-3 h-3" />
                  <span>{doc.category}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full font-bold bg-stone-100 text-stone-700">
                  {doc.format}
                </span>
                <span className="text-stone-400">{doc.fileName}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900">
                {doc.title}
              </h1>
              <p className="text-xs sm:text-sm text-stone-600">{doc.summary}</p>
            </div>

            {isLoading ? (
              <p className="text-sm text-stone-500 py-6">
                Formatting {doc.format} document...
              </p>
            ) : errorMsg ? (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs sm:text-sm text-rose-900 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            ) : (
              <div
                className="
                  text-sm text-stone-800 leading-relaxed space-y-4
                  [&_h1]:text-xl [&_h1]:font-extrabold [&_h1]:text-stone-900 [&_h1]:mt-6 [&_h1]:mb-2
                  [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-stone-900 [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:pb-1 [&_h2]:border-b [&_h2]:border-stone-100
                  [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-stone-900 [&_h3]:mt-4 [&_h3]:mb-1.5
                  [&_p]:my-2.5 [&_p]:leading-relaxed
                  [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-3 [&_ul]:space-y-1.5
                  [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-3 [&_ol]:space-y-1.5
                  [&_li]:leading-relaxed
                  [&_strong]:font-bold [&_strong]:text-stone-900
                  [&_table]:w-full [&_table]:border-collapse [&_table]:my-4 [&_table]:text-xs [&_table]:sm:text-sm
                  [&_th]:border [&_th]:border-stone-200 [&_th]:bg-stone-50 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-bold
                  [&_td]:border [&_td]:border-stone-200 [&_td]:px-3 [&_td]:py-2
                "
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />
            )}
          </article>
        )}
      </main>
    </div>
  );
}