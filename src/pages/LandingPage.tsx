import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { downloadSkillSwapApk, isInsideAndroidAppWrapper } from '@/src/lib/apkDownload';
import { useToast } from '@/src/components/ui/Toast';
import { GENERATED_IMAGES, SHOWCASE_PROFILES } from '@/src/lib/constants';
import { EMBEDDED_COURSES } from '@/src/lib/embeddedCourses';
import { LANDING_FAQS } from '@/src/lib/seoMeta';
import type { AppPage } from '@/src/components/layout/TopNav';
import type { Course } from '@/src/types';

interface LandingPageProps {
  courses: Course[];
  onNavigate: (page: AppPage) => void;
  onSelectCourse: (course: Course) => void;
  onOpenAuth: () => void;
  onEnterDemo: () => void;
  onOpenApkPopup?: () => void;
  isSignedIn: boolean;
}

export function LandingPage({
  courses,
  onNavigate,
  onSelectCourse,
  onOpenAuth,
  onEnterDemo,
  onOpenApkPopup,
  isSignedIn,
}: LandingPageProps) {
  const { showToast } = useToast();
  const [downloadingApk, setDownloadingApk] = useState(false);
  const insideAndroidApp = useMemo(() => isInsideAndroidAppWrapper(), []);
  const featured = useMemo(() => {
    const approvedCourses = courses.filter((c) => c.status === 'approved');
    const combined = [
      ...approvedCourses,
      ...EMBEDDED_COURSES.filter((ec) => !approvedCourses.some((rc) => rc.id === ec.id)),
    ];
    return combined.slice(0, 4);
  }, [courses]);

  const handleDownloadApk = async () => {
    if (onOpenApkPopup) {
      onOpenApkPopup();
      return;
    }
    setDownloadingApk(true);
    try {
      await downloadSkillSwapApk();
      showToast('Starting KnackBit Android APK download...', 'success');
    } catch {
      showToast('Could not start APK download. Please try again.', 'error');
    } finally {
      setDownloadingApk(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Hero Split */}
      <section className="grid items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-[#E2D8C8] bg-[#FFFDF9] p-7 sm:p-10 lg:col-span-6">
          <div>
            <p className="text-xs font-medium text-[#8C6239]">
              KnackBit · Skill Exchange · Curated Courses · Peer Studio
            </p>
            <h1 className="font-serif-display mt-4 text-balance text-4xl font-semibold leading-[1.12] tracking-tight text-[#231B15] sm:text-5xl">
              Trade what you know. Publish what you build.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#5E5044]">
              KnackBit helps learners and creators swap skills directly at zero cost, explore open courses, and earn SkillCoins.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="/courses"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigate('courses');
                  }
                }}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#231B15] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#3A2E25]"
              >
                Browse Courses
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="/discover"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigate('discover');
                  }
                }}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#E2D8C8] bg-[#FAF7F2] px-5 py-2.5 text-sm font-medium text-[#231B15] transition-colors hover:bg-[#F3EDE2]"
              >
                Explore Skills
              </a>
            </div>

            {(!isSignedIn || !insideAndroidApp) && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#5E5044]">
                {!isSignedIn && (
                  <button
                    type="button"
                    onClick={onEnterDemo}
                    className="underline decoration-[#E2D8C8] underline-offset-4 hover:text-[#231B15]"
                  >
                    Try Demo Explorer
                  </button>
                )}
                {!insideAndroidApp && (
                  <button
                    type="button"
                    disabled={downloadingApk}
                    onClick={() => void handleDownloadApk()}
                    className="text-[#8C6239] underline decoration-[#8C6239]/40 underline-offset-4 hover:text-[#231B15] disabled:opacity-60"
                  >
                    {downloadingApk ? 'Preparing APK...' : 'Get Android App'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E2D8C8] bg-[#F3EDE2] lg:col-span-6">
          <img
            src={GENERATED_IMAGES.heroAtelier}
            alt="Creators and learners collaborating around a sunlit travertine table in the KnackBit studio"
            width={1200}
            height={670}
            referrerPolicy="no-referrer"
            fetchPriority="high"
            decoding="async"
            className="h-full min-h-[280px] w-full object-cover"
          />
        </div>
      </section>

      {/* Clean Metrics Bar */}
      <section className="mt-10 grid grid-cols-2 gap-6 border-y border-[#E2D8C8] py-6 sm:grid-cols-4">
        <div>
          <p className="font-mono-tabular text-2xl font-semibold text-[#231B15]">0 SC</p>
          <p className="mt-1 text-xs text-[#5E5044]">Free swaps &amp; messages</p>
        </div>
        <div>
          <p className="font-mono-tabular text-2xl font-semibold text-[#231B15]">1–50 SC</p>
          <p className="mt-1 text-xs text-[#5E5044]">Course pricing &amp; open lessons</p>
        </div>
        <div>
          <p className="font-mono-tabular text-2xl font-semibold text-[#231B15]">+10 SC</p>
          <p className="mt-1 text-xs text-[#5E5044]">Welcome bonus on signup</p>
        </div>
        <div>
          <p className="font-mono-tabular text-2xl font-semibold text-[#231B15]">1 / 50</p>
          <p className="mt-1 text-xs text-[#5E5044]">SkillCoin per 50 unique views</p>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2D8C8] pb-4">
          <h2 className="font-serif-display text-2xl font-semibold text-[#231B15] sm:text-3xl">
            Featured Courses
          </h2>
          <a
            href="/courses"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigate('courses');
              }
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#8C6239] hover:text-[#231B15]"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => onSelectCourse(course)}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#E2D8C8] bg-[#FFFDF9] text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#8C6239]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3EDE2]">
                <img
                  src={course.thumbnailUrl || GENERATED_IMAGES.designCraft}
                  alt={`${course.title} — ${course.category} course on KnackBit`}
                  width={960}
                  height={717}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="text-xs text-[#847566]">
                    <span>{course.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{course.level}</span>
                  </p>
                  <h3 className="mt-1.5 line-clamp-2 font-serif-display text-lg font-semibold leading-snug text-[#231B15]">
                    {course.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#5E5044]">By {course.creatorName}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#E2D8C8]/70 pt-3 text-xs">
                  <span className="font-mono-tabular font-semibold text-[#8C6239]">
                    {course.price === 0 ? 'Free' : `${course.price} SC`}
                  </span>
                  <span className="font-mono-tabular text-[#847566]">
                    {course.enrollmentsCount} enrolled
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* How Skill Swapping Works + Community Mentors */}
      <section className="mt-16 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="font-serif-display text-2xl font-semibold text-[#231B15] sm:text-3xl">
            How It Works
          </h2>
          <div className="mt-6 space-y-5 border-t border-[#E2D8C8] pt-5">
            <div>
              <h3 className="text-sm font-semibold text-[#231B15]">01. List Your Skills</h3>
              <p className="mt-1 text-sm text-[#5E5044]">
                Share what you teach and what you want to learn.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#231B15]">02. Swap for Free</h3>
              <p className="mt-1 text-sm text-[#5E5044]">
                Connect with peers and coordinate sessions via direct messages.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#231B15]">03. Publish &amp; Earn</h3>
              <p className="mt-1 text-sm text-[#5E5044]">
                Publish courses, grow views, and collect SkillCoins.
              </p>
            </div>
          </div>
          {!isSignedIn && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="mt-7 rounded-lg bg-[#231B15] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A2E25]"
            >
              Create Account
            </button>
          )}
        </div>

        <div className="rounded-2xl border border-[#E2D8C8] bg-[#FFFDF9] p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E2D8C8] pb-4">
            <h2 className="font-serif-display text-xl font-semibold text-[#231B15]">
              Community Mentors
            </h2>
            <a
              href="/discover"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigate('discover');
                }
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#8C6239] hover:text-[#231B15]"
            >
              Browse all
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="divide-y divide-[#E2D8C8]">
            {SHOWCASE_PROFILES.map((m) => (
              <div key={m.uid} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                  <img
                    src={m.avatarUrl}
                    alt={`${m.displayName}, ${m.location || 'KnackBit'} mentor`}
                    width={44}
                    height={44}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="h-11 w-11 shrink-0 rounded-full border border-[#E2D8C8] object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#231B15]">
                      {m.displayName}
                      <span className="ml-2 text-xs font-normal text-[#847566]">{m.location}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#5E5044]">
                      {m.skillsOffered.join(' · ')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('discover')}
                  className="shrink-0 self-start rounded-lg border border-[#E2D8C8] bg-[#FAF7F2] px-3.5 py-1.5 text-xs font-medium text-[#231B15] hover:bg-[#F3EDE2] sm:self-center"
                >
                  Connect
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section aria-labelledby="knackbit-faq-heading" className="mt-16 border-t border-[#E2D8C8] pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="knackbit-faq-heading" className="font-serif-display text-2xl font-semibold text-[#231B15] sm:text-3xl">
              About KnackBit
            </h2>
            <p className="mt-1 text-sm text-[#5E5044]">
              Answers to common questions on{' '}
              <a
                href="/discover"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigate('discover');
                  }
                }}
                className="font-medium text-[#8C6239] underline decoration-[#8C6239]/40 underline-offset-4 hover:text-[#231B15]"
              >
                skill swaps
              </a>{' '}
              and{' '}
              <a
                href="/courses"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigate('courses');
                  }
                }}
                className="font-medium text-[#8C6239] underline decoration-[#8C6239]/40 underline-offset-4 hover:text-[#231B15]"
              >
                online courses
              </a>
              .
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-[#5E5044]">
            <a
              href="/privacy"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigate('privacy');
                }
              }}
              className="hover:text-[#231B15]"
            >
              Privacy Policy
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigate('terms');
                }
              }}
              className="hover:text-[#231B15]"
            >
              Terms of Service
            </a>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {LANDING_FAQS.map((faq) => (
            <div key={faq.question} className="rounded-xl border border-[#E2D8C8] bg-[#FFFDF9] p-5">
              <dt className="text-sm font-semibold text-[#231B15]">{faq.question}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-[#5E5044]">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
