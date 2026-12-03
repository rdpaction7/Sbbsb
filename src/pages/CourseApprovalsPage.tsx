import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Check, ChevronLeft, ChevronRight, Copy, RefreshCw, ShieldAlert, X } from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';
import { GENERATED_IMAGES, OWNER_EMAIL } from '@/src/lib/constants';
import { formatFirestoreErrorMessage } from '@/src/lib/firebase';
import { useToast } from '@/src/components/ui/Toast';
import { CourseClassroomModal } from '@/src/components/courses/CourseClassroomModal';
import { getAdminStatus } from '@/src/services/apiService';
import {
  adminReviewCourseChangeRequest,
  adminSetCourseStatus,
  adminSubscribePendingCourseChanges,
  adminSubscribePendingCourses,
} from '@/src/services/firestoreService';
import type { Course, CourseChangeRequest } from '@/src/types';

const PAGE_SIZE = 20;
const MAX_PAGES = 99;

type ApprovalQueueItem =
  | {
      key: string;
      kind: 'new';
      id: string;
      title: string;
      description: string;
      category: string;
      level: Course['level'];
      price: number;
      creatorName: string;
      thumbnailUrl: string;
      createdAtMs: number;
      course: Course;
    }
  | {
      key: string;
      kind: 'change';
      id: string;
      title: string;
      description: string;
      category: string;
      level: Course['level'];
      price: number;
      creatorName: string;
      thumbnailUrl: string;
      createdAtMs: number;
      lessonsCount: number;
      changeRequest: CourseChangeRequest;
      course: Course;
    };

function toMillis(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'object' && val !== null && 'toMillis' in val && typeof (val as { toMillis: unknown }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  if (typeof val === 'number') return val;
  return 0;
}

function buildPageList(currentPage: number, totalPages: number): Array<number | 'ellipsis-left' | 'ellipsis-right'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis-left' | 'ellipsis-right'> = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push('ellipsis-left');
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < totalPages - 1) pages.push('ellipsis-right');
  pages.push(totalPages);
  return pages;
}

export function CourseApprovalsPage() {
  const { user, profile, wallet, isAdmin, isOwner } = useAuth();
  const { showToast } = useToast();

  const [serverVerified, setServerVerified] = useState<boolean | null>(null);
  const [pendingCourses, setPendingCourses] = useState<Course[]>([]);
  const [pendingChanges, setPendingChanges] = useState<CourseChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterKind, setFilterKind] = useState<'all' | 'new' | 'change'>('all');
  const [page, setPage] = useState(1);
  const [dismissedKeys, setDismissedKeys] = useState<Set<string>>(new Set());
  const [busyKeys, setBusyKeys] = useState<Set<string>>(new Set());
  const [brokenImages, setBrokenImages] = useState<Set<string>>(new Set());
  const [refreshNonce, setRefreshNonce] = useState(0);

  const [previewModal, setPreviewModal] = useState<{
    course: Course;
    source: 'courses' | 'courseChangeRequests';
    banner: string;
  } | null>(null);

  useEffect(() => {
    if (!user) {
      setServerVerified(false);
      return;
    }
    const ownerEmailMatch = Boolean(user.email && user.email.toLowerCase() === OWNER_EMAIL);
    getAdminStatus()
      .then((res) => {
        setServerVerified(res.isAdmin || res.isOwner || ownerEmailMatch);
      })
      .catch(() => {
        setServerVerified(ownerEmailMatch || isAdmin);
      });
  }, [user?.uid, user?.email, isAdmin]);

  useEffect(() => {
    if (!serverVerified) return;
    setLoading(true);
    let gotCourses = false;
    let gotChanges = false;
    const markReady = () => {
      if (gotCourses && gotChanges) setLoading(false);
    };

    const unsubCourses = adminSubscribePendingCourses((list) => {
      setPendingCourses(list);
      gotCourses = true;
      markReady();
    });
    const unsubChanges = adminSubscribePendingCourseChanges((list) => {
      setPendingChanges(list);
      gotChanges = true;
      markReady();
    });

    return () => {
      unsubCourses();
      unsubChanges();
    };
  }, [serverVerified, refreshNonce]);

  const queueItems = useMemo<ApprovalQueueItem[]>(() => {
    const newItems: ApprovalQueueItem[] = pendingCourses.map((c) => ({
      key: `new:${c.id}`,
      kind: 'new',
      id: c.id,
      title: c.title,
      description: c.description,
      category: c.category,
      level: c.level,
      price: c.price,
      creatorName: c.creatorName,
      thumbnailUrl: c.thumbnailUrl || GENERATED_IMAGES.designCraft,
      createdAtMs: toMillis(c.createdAt),
      course: c,
    }));

    const changeItems: ApprovalQueueItem[] = pendingChanges.map((req) => ({
      key: `change:${req.courseId}`,
      kind: 'change',
      id: req.courseId,
      title: req.title,
      description: req.description,
      category: req.category,
      level: req.level,
      price: req.price,
      creatorName: req.creatorName,
      thumbnailUrl: req.thumbnailUrl || GENERATED_IMAGES.designCraft,
      createdAtMs: toMillis(req.updatedAt || req.createdAt),
      lessonsCount: req.lessonsCount,
      changeRequest: req,
      course: {
        id: req.courseId,
        creatorId: req.creatorId,
        creatorName: req.creatorName,
        title: req.title,
        description: req.description,
        category: req.category,
        level: req.level,
        price: req.price,
        thumbnailUrl: req.thumbnailUrl,
        previewVideoUrl: req.previewVideoUrl,
        assetUrl: req.assetUrl,
        assetFilename: req.assetFilename,
        syllabusSummary: req.syllabusSummary,
        status: 'approved',
        uniqueViewsCount: 0,
        enrollmentsCount: 0,
        rewardedMilestones: 0,
        createdAt: req.createdAt,
        updatedAt: req.updatedAt,
      },
    }));

    return [...newItems, ...changeItems]
      .filter((item) => !dismissedKeys.has(item.key))
      .sort((a, b) => {
        if (a.createdAtMs !== b.createdAtMs) return a.createdAtMs - b.createdAtMs;
        return a.id.localeCompare(b.id);
      });
  }, [pendingCourses, pendingChanges, dismissedKeys]);

  // Clean up dismissedKeys once snapshot removes those items
  useEffect(() => {
    const activeKeys = new Set<string>([
      ...pendingCourses.map((c) => `new:${c.id}`),
      ...pendingChanges.map((r) => `change:${r.courseId}`),
    ]);
    setDismissedKeys((prev) => {
      let changed = false;
      const next = new Set<string>();
      prev.forEach((k) => {
        if (activeKeys.has(k)) next.add(k);
        else changed = true;
      });
      return changed ? next : prev;
    });
  }, [pendingCourses, pendingChanges]);

  const filteredItems = useMemo(() => {
    if (filterKind === 'all') return queueItems;
    return queueItems.filter((item) => item.kind === filterKind);
  }, [queueItems, filterKind]);

  const totalPending = filteredItems.length;
  const totalPages = Math.min(MAX_PAGES, Math.max(1, Math.ceil(totalPending / PAGE_SIZE)));

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, page]);

  const pageButtons = useMemo(() => buildPageList(page, totalPages), [page, totalPages]);

  const handleDecision = async (item: ApprovalQueueItem, decision: 'approved' | 'rejected') => {
    if (busyKeys.has(item.key)) return;

    // Optimistically remove immediately so the card vanishes and the next row shifts up
    setDismissedKeys((prev) => new Set(prev).add(item.key));
    setBusyKeys((prev) => new Set(prev).add(item.key));

    try {
      if (item.kind === 'new') {
        await adminSetCourseStatus(item.id, decision);
        showToast(
          decision === 'approved'
            ? `Approved "${item.title}". Course is now live.`
            : `Denied "${item.title}".`,
          decision === 'approved' ? 'success' : 'info'
        );
      } else {
        await adminReviewCourseChangeRequest(item.id, decision);
        showToast(
          decision === 'approved'
            ? `Approved updates for "${item.title}".`
            : `Denied edit request for "${item.title}".`,
          decision === 'approved' ? 'success' : 'info'
        );
      }
    } catch (err) {
      // Restore item if Firestore write failed
      setDismissedKeys((prev) => {
        const next = new Set(prev);
        next.delete(item.key);
        return next;
      });
      showToast(formatFirestoreErrorMessage(err, 'Unable to update course status.'), 'error');
    } finally {
      setBusyKeys((prev) => {
        const next = new Set(prev);
        next.delete(item.key);
        return next;
      });
    }
  };

  if (serverVerified === null) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 text-center text-sm text-[#5E5044]">
        Verifying administrator authorization...
      </div>
    );
  }

  if (!user || !isAdmin || !serverVerified) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6">
        <div className="rounded-2xl border border-[#C86D51]/40 bg-[#FDF3EF] p-10">
          <ShieldAlert className="mx-auto h-8 w-8 text-[#A1452C]" />
          <h1 className="mt-3 font-serif-display text-2xl font-semibold text-[#7B321C]">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-[#7B321C]/85">
            Course Approvals are restricted to the Owner and promoted Administrators.
          </p>
        </div>
      </div>
    );
  }

  const newCount = queueItems.filter((i) => i.kind === 'new').length;
  const changeCount = queueItems.filter((i) => i.kind === 'change').length;
  const startIndex = totalPending === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(totalPending, page * PAGE_SIZE);

  return (
    <div className="mx-auto w-full max-w-5xl min-w-0 px-3 py-6 pb-28 sm:px-6 sm:py-8 sm:pb-14">
      {/* Header Row */}
      <div className="flex flex-col gap-3 border-b border-[#E2D8C8] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif-display text-2xl font-semibold tracking-tight text-[#231B15] sm:text-3xl">
            Course Approvals
          </h1>
          <p className="mt-1 text-xs text-[#5E5044]">
            <span className="font-mono-tabular font-semibold text-[#231B15]">{queueItems.length}</span> pending review
            <span aria-hidden="true" className="mx-1.5 text-[#847566]">·</span>
            Up to {PAGE_SIZE} per page
            <span aria-hidden="true" className="mx-1.5 text-[#847566]">·</span>
            Tap a course to preview lessons
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#E2D8C8] bg-[#F3EDE2]/70 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setFilterKind('all');
                setPage(1);
              }}
              className={`whitespace-nowrap rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                filterKind === 'all' ? 'bg-[#FFFDF9] text-[#231B15] shadow-xs' : 'text-[#5E5044] hover:text-[#231B15]'
              }`}
            >
              All ({queueItems.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterKind('new');
                setPage(1);
              }}
              className={`whitespace-nowrap rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                filterKind === 'new' ? 'bg-[#FFFDF9] text-[#231B15] shadow-xs' : 'text-[#5E5044] hover:text-[#231B15]'
              }`}
            >
              New ({newCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterKind('change');
                setPage(1);
              }}
              className={`whitespace-nowrap rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                filterKind === 'change' ? 'bg-[#FFFDF9] text-[#231B15] shadow-xs' : 'text-[#5E5044] hover:text-[#231B15]'
              }`}
            >
              Edits ({changeCount})
            </button>
          </div>

          <button
            type="button"
            onClick={() => setRefreshNonce((n) => n + 1)}
            aria-label="Refresh pending queue"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E2D8C8] bg-[#FFFDF9] px-3 py-1.5 text-xs font-medium text-[#5E5044] transition-colors hover:bg-[#F3EDE2] hover:text-[#231B15]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Landscape Queue List */}
      <div className="mt-4 space-y-2.5">
        {loading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 rounded-xl border border-[#E2D8C8] bg-[#FFFDF9] p-2.5 sm:gap-4 sm:p-3"
            >
              <div className="h-14 w-24 shrink-0 animate-pulse rounded-lg bg-[#EAE1D2] sm:h-20 sm:w-36" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-3 w-36 animate-pulse rounded bg-[#EAE1D2]" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-[#E2D8C8]" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-[#F3EDE2]" />
              </div>
              <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row">
                <div className="h-9 w-20 animate-pulse rounded-lg bg-[#EAE1D2]" />
                <div className="h-9 w-16 animate-pulse rounded-lg bg-[#EAE1D2]" />
              </div>
            </div>
          ))
        ) : totalPending === 0 ? (
          <div className="rounded-2xl border border-[#E2D8C8] bg-[#FFFDF9] px-6 py-12 text-center">
            <BookOpen className="mx-auto h-7 w-7 text-[#8C6239]" />
            <h2 className="mt-3 font-serif-display text-xl font-semibold text-[#231B15]">
              All caught up
            </h2>
            <p className="mt-1 text-xs text-[#5E5044]">
              {filterKind === 'all'
                ? 'There are no pending courses or edit requests waiting for approval right now.'
                : `No pending ${filterKind === 'new' ? 'new courses' : 'edit requests'} right now.`}
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false} mode="popLayout">
            {pageItems.map((item) => {
              const imgFailed = brokenImages.has(item.key);
              const isBusy = busyKeys.has(item.key);
              const openPreview = () =>
                setPreviewModal({
                  course: item.course,
                  source: item.kind === 'new' ? 'courses' : 'courseChangeRequests',
                  banner:
                    item.kind === 'new'
                      ? `Previewing pending new course by ${item.creatorName}. Only Owner & Admins can see this until approved.`
                      : `Previewing requested edits by ${item.creatorName}. Live learners still see the unchanged version until approved.`,
                });

              return (
                <motion.article
                  key={item.key}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 24, transition: { duration: 0.16 } }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center gap-2.5 rounded-xl border border-[#E2D8C8] bg-[#FFFDF9] p-2.5 transition-colors hover:border-[#8C6239]/55 sm:gap-4 sm:p-3"
                >
                  {/* Small Landscape Thumbnail */}
                  <button
                    type="button"
                    onClick={openPreview}
                    aria-label={`Preview ${item.title}`}
                    className="group relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-[#E2D8C8]/80 bg-[#F3EDE2] text-left focus-visible:outline-2 focus-visible:outline-[#8C6239] sm:h-20 sm:w-36"
                  >
                    {!imgFailed && item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={`${item.title} — course review thumbnail`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => {
                            const next = new Set(prev);
                            next.add(item.key);
                            return next;
                          })
                        }
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F3EDE2] to-[#E2D8C8] text-[#8C6239]">
                        <BookOpen className="h-5 w-5" />
                      </div>
                    )}
                  </button>

                  {/* Middle Metadata & Title */}
                  <button
                    type="button"
                    onClick={openPreview}
                    className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-[#8C6239]"
                  >
                    <p className="truncate text-[11px] text-[#5E5044]">
                      <span className="font-semibold text-[#8C6239]">
                        {item.kind === 'new' ? 'New Course' : 'Course Edit'}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{item.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono-tabular">
                        {item.price === 0 ? 'Free' : `${item.price} SC`}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>By {item.creatorName}</span>
                    </p>
                    <h2 className="mt-0.5 truncate font-serif-display text-sm font-semibold text-[#231B15] hover:text-[#8C6239] sm:text-base">
                      {item.title}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-tabular inline-flex items-center gap-1 rounded border border-[#8C6239]/40 bg-[#F3EDE2] px-2 py-0.5 text-[10px] font-semibold text-[#8C6239]">
                        ID: {item.id}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void navigator.clipboard.writeText(item.id);
                            showToast(`Copied Course ID: ${item.id}`, 'info');
                          }}
                          className="p-0.5 text-[#8C6239] hover:text-[#231B15]"
                          title="Copy Course ID"
                        >
                          <Copy className="h-2.5 w-2.5" />
                        </button>
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#847566]">
                      {item.description || item.level}
                    </p>
                  </button>

                  {/* Side Buttons: Approve & Deny */}
                  <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDecision(item, 'approved')}
                      className="inline-flex min-h-[34px] min-w-[78px] items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-[#4E5D42] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#3F4D34] disabled:opacity-50 sm:min-h-[40px] sm:px-3.5"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDecision(item, 'rejected')}
                      className="inline-flex min-h-[34px] min-w-[78px] items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-[#C86D51]/45 bg-[#FDF3EF] px-3 py-1.5 text-xs font-medium text-[#A1452C] transition-colors hover:bg-[#F9E3DA] disabled:opacity-50 sm:min-h-[40px] sm:px-3.5"
                    >
                      <X className="h-3.5 w-3.5 shrink-0" />
                      <span>Deny</span>
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Bottom Pagination Bar: 1, 2, 3 ... 99 (up to 20 courses per page) */}
      {totalPending > 0 && (
        <nav
          aria-label="Course approvals pagination"
          className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-[#E2D8C8] pt-4 sm:flex-row"
        >
          <p className="font-mono-tabular text-xs text-[#5E5044]">
            Showing {startIndex}–{endIndex} of {totalPending} pending
            <span aria-hidden="true" className="mx-1.5 text-[#847566]">·</span>
            Page {page} of {totalPages}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-lg border border-[#E2D8C8] bg-[#FFFDF9] px-2 text-xs font-medium text-[#231B15] transition-colors hover:bg-[#F3EDE2] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {pageButtons.map((entry) => {
              if (entry === 'ellipsis-left' || entry === 'ellipsis-right') {
                return (
                  <span
                    key={entry}
                    className="font-mono-tabular px-1.5 text-xs text-[#847566]"
                  >
                    …
                  </span>
                );
              }
              const isActive = entry === page;
              return (
                <button
                  key={entry}
                  type="button"
                  onClick={() => setPage(entry)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`font-mono-tabular inline-flex h-9 min-w-[36px] items-center justify-center rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#231B15] text-[#FAF7F2]'
                      : 'border border-[#E2D8C8] bg-[#FFFDF9] text-[#5E5044] hover:bg-[#F3EDE2] hover:text-[#231B15]'
                  }`}
                >
                  {entry}
                </button>
              );
            })}

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
              className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-lg border border-[#E2D8C8] bg-[#FFFDF9] px-2 text-xs font-medium text-[#231B15] transition-colors hover:bg-[#F3EDE2] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </nav>
      )}

      {/* Course Preview Modal */}
      {previewModal && (
        <CourseClassroomModal
          course={previewModal.course}
          lessonsSource={previewModal.source}
          previewBanner={previewModal.banner}
          isEnrolled={true}
          isOwner={previewModal.course.creatorId === user?.uid}
          isAdmin={true}
          isPlatformOwner={isOwner}
          isDemo={false}
          viewerLabel={profile?.displayName || user?.email || 'Admin'}
          walletBalance={wallet?.balance ?? 0}
          onClose={() => setPreviewModal(null)}
          onEnroll={() => {}}
          onManage={() => setPreviewModal(null)}
          onReport={async () => {}}
        />
      )}
    </div>
  );
}
