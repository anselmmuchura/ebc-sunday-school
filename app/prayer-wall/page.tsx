'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Send,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  X,
  Sparkles,
  Lock,
  Unlock,
  Archive,
} from 'lucide-react';

type PrayerTab = 'ongoing' | 'answered';

interface PrayerRequestItem {
  id: string;
  name: string;
  ministryRole: string;
  request: string;
  prayerCount: number;
  isAnswered: boolean;
  answeredAt: string | null;
  createdAt: string;
}

interface PrayersApiGetResponse {
  prayers?: PrayerRequestItem[];
  error?: string;
}

interface PrayersApiPostResponse {
  ok?: boolean;
  prayerCount?: number;
  answeredAt?: string;
  error?: string;
}

const COORDINATOR_PIN = '2001';

const MINISTRY_ROLE_OPTIONS: readonly string[] = [
  'Nursery Caregiver',
  '3-4 Class',
  '5-6 Class',
  '7-8 Class',
  '9-11 Class',
  'Registration Desk',
  'Praise Time Leader',
  'Hall Monitor',
  'Afternoon Minder',
  'Crafts',
  'Coordinator',
  'Elder',
];

export default function PrayerWallPage() {
  const [activeTab, setActiveTab] = useState<PrayerTab>('ongoing');
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequestItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Two-step confirmation states
  const [confirmingPrayId, setConfirmingPrayId] = useState<string | null>(null);
  const [prayingId, setPrayingId] = useState<string | null>(null);
  const [prayedIds, setPrayedIds] = useState<Record<string, boolean>>({});

  const [confirmingArchiveId, setConfirmingArchiveId] = useState<string | null>(null);
  const [archivingId, setArchivingId] = useState<string | null>(null);

  // Coordinator PIN state (unlocks Archive controls; also used if PIN is re-verified)
  const [coordinatorPin, setCoordinatorPin] = useState<string>('');
  const [pinModalOpen, setPinModalOpen] = useState<boolean>(false);
  const [pendingArchiveItem, setPendingArchiveItem] = useState<PrayerRequestItem | null>(null);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  const [dbError, setDbError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [prayerName, setPrayerName] = useState<string>('');
  const [prayerRole, setPrayerRole] = useState<string>(MINISTRY_ROLE_OPTIONS[0]);
  const [prayerText, setPrayerText] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  const isCoordinatorUnlocked = coordinatorPin === COORDINATOR_PIN;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const loadPrayers = useCallback(async (silent = false) => {
    if (!silent) setIsSyncing(true);
    try {
      const res = await fetch('/api/prayers', { cache: 'no-store' });
      const data = (await res.json()) as PrayersApiGetResponse;
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load prayer requests.');
      }
      setPrayerRequests(data.prayers ?? []);
      setDbError(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to connect to database.';
      setDbError(msg);
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    loadPrayers(true);
  }, [loadPrayers]);

  const ongoingPrayers = useMemo(
    () => prayerRequests.filter((p) => !p.isAnswered),
    [prayerRequests]
  );

  const answeredPrayers = useMemo(
    () => prayerRequests.filter((p) => p.isAnswered),
    [prayerRequests]
  );

  const displayedPrayers = activeTab === 'ongoing' ? ongoingPrayers : answeredPrayers;

  const handlePrayerSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!prayerName.trim() || !prayerText.trim() || isSaving) return;

    setIsSaving(true);
    setFormError('');
    try {
      const res = await fetch('/api/prayers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          name: prayerName.trim(),
          ministryRole: prayerRole,
          request: prayerText.trim(),
        }),
      });
      const data = (await res.json()) as PrayersApiPostResponse;
      if (!res.ok) {
        setFormError(data.error || 'Could not save prayer request.');
        return;
      }

      setPrayerName('');
      setPrayerText('');
      setActiveTab('ongoing');
      await loadPrayers(true);
      showToast('Prayer request saved to Ongoing Prayer items.');
    } catch {
      setFormError('Network error saving prayer request. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmIPrayed = async (item: PrayerRequestItem) => {
    if (prayingId || prayedIds[item.id]) return;

    setConfirmingPrayId(null);
    setPrayingId(item.id);
    setPrayedIds((prev) => ({ ...prev, [item.id]: true }));
    setPrayerRequests((prev) =>
      prev.map((p) => (p.id === item.id ? { ...p, prayerCount: p.prayerCount + 1 } : p))
    );

    try {
      const res = await fetch('/api/prayers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'pray',
          id: item.id,
        }),
      });
      const data = (await res.json()) as PrayersApiPostResponse;
      if (res.ok && typeof data.prayerCount === 'number') {
        setPrayerRequests((prev) =>
          prev.map((p) =>
            p.id === item.id ? { ...p, prayerCount: data.prayerCount as number } : p
          )
        );
      } else {
        await loadPrayers(true);
      }
    } catch {
      await loadPrayers(true);
    } finally {
      setPrayingId(null);
    }
  };

  const executeArchivePrayer = async (item: PrayerRequestItem, verifiedPin: string) => {
    if (archivingId) return;

    setConfirmingArchiveId(null);
    setArchivingId(item.id);

    try {
      const res = await fetch('/api/prayers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'answer',
          id: item.id,
          pin: verifiedPin,
        }),
      });
      const data = (await res.json()) as PrayersApiPostResponse;
      if (!res.ok) {
        if (res.status === 403) {
          setCoordinatorPin('');
          setPendingArchiveItem(item);
          setPinInput('');
          setPinError(data.error || 'Incorrect Coordinator PIN.');
          setPinModalOpen(true);
        } else {
          setDbError(data.error || 'Could not archive prayer request.');
        }
        return;
      }

      await loadPrayers(true);
      showToast(`Archived "${item.name}" — now displayed as Answered for all.`);
    } catch {
      setDbError('Network error archiving prayer request.');
    } finally {
      setArchivingId(null);
    }
  };

  const handleConfirmArchiveClick = (item: PrayerRequestItem) => {
    if (!isCoordinatorUnlocked) {
      setConfirmingArchiveId(null);
      setPendingArchiveItem(item);
      setPinInput('');
      setPinError('');
      setPinModalOpen(true);
      return;
    }
    executeArchivePrayer(item, coordinatorPin);
  };

  const openCoordinatorPinModal = (itemToArchive: PrayerRequestItem | null = null) => {
    setPendingArchiveItem(itemToArchive);
    setPinInput('');
    setPinError('');
    setPinModalOpen(true);
  };

  const handlePinModalSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = pinInput.trim();
    if (trimmed !== COORDINATOR_PIN) {
      setPinError('Incorrect Coordinator PIN.');
      return;
    }

    setCoordinatorPin(trimmed);
    const target = pendingArchiveItem;
    setPendingArchiveItem(null);
    setPinModalOpen(false);
    setPinInput('');
    setPinError('');

    if (target) {
      executeArchivePrayer(target, trimmed);
    } else {
      showToast('Coordinator archive controls unlocked.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4EF] text-stone-900 pb-16">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-stone-900 text-white px-4 py-3 rounded-xl shadow-xl border border-stone-700 flex items-center gap-2.5 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {dbError && (
        <div className="bg-rose-900 text-rose-50 px-4 py-3 text-sm border-b border-rose-700">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
              <span>
                <strong>Database Error:</strong> {dbError}
              </span>
            </div>
            <button
              type="button"
              onClick={() => loadPrayers(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-800 hover:bg-rose-700 text-xs font-semibold text-white self-start sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Retry</span>
            </button>
          </div>
        </div>
      )}

      <header className="bg-white border-b border-stone-200 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Emmanuel Baptist Church · Children’s Ministry
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 mt-0.5">
              Children’s Ministry Prayer Wall
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {isCoordinatorUnlocked ? (
              <button
                type="button"
                onClick={() => {
                  setCoordinatorPin('');
                  setConfirmingArchiveId(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 transition"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Lock Coordinator</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openCoordinatorPinModal(null)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 transition"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Coordinator Archive</span>
              </button>
            )}
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-stone-50 text-stone-700 border border-stone-300 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ministry Hub</span>
            </Link>
            <button
              type="button"
              onClick={() => loadPrayers(false)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Live DB'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-8 space-y-8">
        {/* Tabs: Ongoing Prayer Items vs Answered Prayers */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-white p-1 border border-stone-200 shadow-2xs">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('ongoing');
                  setConfirmingPrayId(null);
                  setConfirmingArchiveId(null);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
                  activeTab === 'ongoing'
                    ? 'bg-amber-900 text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span>Ongoing Prayer items</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    activeTab === 'ongoing'
                      ? 'bg-amber-500 text-white'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {ongoingPrayers.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('answered');
                  setConfirmingPrayId(null);
                  setConfirmingArchiveId(null);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
                  activeTab === 'answered'
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Answered prayers</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    activeTab === 'answered'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {answeredPrayers.length}
                </span>
              </button>
            </div>
          </div>

          {/* Prayer Cards Grid */}
          {isLoading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              Loading prayer requests...
            </div>
          ) : displayedPrayers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs sm:text-sm text-slate-500 italic">
              {activeTab === 'ongoing'
                ? 'No ongoing prayer items right now. Share a prayer request above!'
                : 'No answered prayers recorded yet.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayedPrayers.map((item) => {
                const alreadyPrayed = Boolean(prayedIds[item.id]);
                const isConfirmingPray = confirmingPrayId === item.id;
                const isConfirmingArchive = confirmingArchiveId === item.id;

                return (
                  <div
                    key={item.id}
                    className={`bg-white rounded-2xl border p-5 shadow-2xs flex flex-col justify-between gap-4 ${
                      item.isAnswered ? 'border-emerald-200' : 'border-slate-200/90'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          className={`text-[15px] font-bold ${
                            item.isAnswered ? 'text-emerald-800' : 'text-stone-800'
                          }`}
                        >
                          {item.name} ({item.ministryRole})
                        </h3>
                        {item.isAnswered && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200 shrink-0">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Answered</span>
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-slate-700 leading-relaxed">
                        “{item.request}”
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-slate-500">
                        <strong className="font-bold text-slate-700">{item.prayerCount}</strong>{' '}
                        {item.prayerCount === 1 ? 'intercessor prayed' : 'intercessors praying'}
                      </p>

                      {!item.isAnswered ? (
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Coordinator-only "Archive" button with confirmation */}
                          {isCoordinatorUnlocked &&
                            (isConfirmingArchive ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={archivingId === item.id}
                                  onClick={() => handleConfirmArchiveClick(item)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-2xs transition"
                                >
                                  <Archive className="w-3.5 h-3.5" />
                                  <span>Confirm Archive</span>
                                </button>
                                <button
                                  type="button"
                                  aria-label="Cancel archive confirmation"
                                  onClick={() => setConfirmingArchiveId(null)}
                                  className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={archivingId === item.id}
                                onClick={() => {
                                  setConfirmingPrayId(null);
                                  setConfirmingArchiveId(item.id);
                                }}
                                title="Coordinator: Archive and mark as Answered"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 transition"
                              >
                                <Archive className="w-3.5 h-3.5" />
                                <span>Archive</span>
                              </button>
                            ))}

                          {/* "🙏 I Prayed" Button with Confirmation */}
                          {alreadyPrayed ? (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border bg-amber-50 border-amber-200 text-amber-700">
                              <span aria-hidden="true">🙏</span>
                              <span>Prayed</span>
                            </span>
                          ) : isConfirmingPray ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={prayingId === item.id}
                                onClick={() => handleConfirmIPrayed(item)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-2xs transition"
                              >
                                <span aria-hidden="true">🙏</span>
                                <span>Confirm</span>
                              </button>
                              <button
                                type="button"
                                aria-label="Cancel prayer confirmation"
                                onClick={() => setConfirmingPrayId(null)}
                                className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={prayingId === item.id}
                              onClick={() => {
                                setConfirmingArchiveId(null);
                                setConfirmingPrayId(item.id);
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border shadow-2xs transition bg-white hover:bg-slate-50 border-slate-200 text-amber-600"
                            >
                              <span aria-hidden="true">🙏</span>
                              <span>I Prayed</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] font-bold text-emerald-800">
                          Answered
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
        
        {/* Submit Prayer Request Form */}
        <section className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-2xs space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-stone-900">Share a Prayer Request</h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Post a prayer need for your Sunday School class, children, or ministry team.
            </p>
          </div>

          {formError && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-semibold text-rose-900">
              <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handlePrayerSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={prayerName}
                  onChange={(e) => setPrayerName(e.target.value)}
                  placeholder="e.g. Sister Hannah"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Ministry Role *
                </label>
                <select
                  value={prayerRole}
                  onChange={(e) => setPrayerRole(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-sm"
                >
                  {MINISTRY_ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Prayer Request *
              </label>
              <textarea
                rows={2}
                required
                value={prayerText}
                onChange={(e) => setPrayerText(e.target.value)}
                placeholder="e.g. Pray for smooth transitions for new infants joining the 0-6m nursery group today!"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold transition disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Posting...' : 'Post Prayer Request'}</span>
            </button>
          </form>
        </section>

        
      </main>

      {/* Coordinator PIN Modal */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-40 bg-stone-900/60 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-stone-900 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-amber-800" />
                  <span>Coordinator PIN Required</span>
                </h3>
                <p className="text-xs text-stone-600 mt-1">
                  {pendingArchiveItem
                    ? `Enter the Coordinator PIN to archive ${pendingArchiveItem.name}’s prayer request as Answered.`
                    : 'Enter the Coordinator PIN to unlock the Archive button on prayer requests.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPinModalOpen(false);
                  setPendingArchiveItem(null);
                }}
                className="p-1 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePinModalSubmit} className="space-y-3">
              <div>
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
                  <p className="text-xs font-semibold text-rose-700 mt-1">{pinError}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPinModalOpen(false);
                    setPendingArchiveItem(null);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-semibold"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>{pendingArchiveItem ? 'Confirm & Archive' : 'Unlock'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}