import Link from 'next/link';
import { ArrowRight, Briefcase, Check, Download, FileText } from 'lucide-react';

const workflow = [
  {
    step: '01',
    title: 'Add your resume',
    description: 'Upload a PDF or Word file, or paste your resume text.',
    icon: FileText,
  },
  {
    step: '02',
    title: 'Add the job post',
    description: 'Upload the job description or paste the listing.',
    icon: Briefcase,
  },
  {
    step: '03',
    title: 'Review and download',
    description: 'Edit suggestions, then export a PDF or Word file.',
    icon: Download,
  },
];

export default function HomePage() {
  return (
    <div className="space-y-16 py-5 sm:space-y-20 sm:py-10">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-orange-50 p-6 sm:p-10 lg:p-14">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-teal-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/4 h-64 w-64 rounded-full bg-orange-200/30 blur-3xl" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_0.95fr] lg:gap-12">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1.5 text-sm font-medium text-teal-800">
              <span className="h-2 w-2 rounded-full bg-brand-teal" />
              A clearer way to tailor your resume
            </div>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-tight text-brand-ink sm:text-5xl lg:text-5xl">
              Make your resume fit the role.
              <span className="mt-2 block text-brand-teal">Keep it yours.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
              Add your resume and a job post. Review the suggested changes, edit what you want, and download your copy.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/workspace"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-teal px-5 text-base font-semibold text-white shadow-lg shadow-teal-900/15 transition hover:-translate-y-0.5 hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2"
              >
                Start with your resume
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-emerald-200 bg-white/80 px-5 text-base font-medium text-brand-ink transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
              >
                See how it works
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-brand-teal" aria-hidden="true" />
                PDF and Word files
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-brand-teal" aria-hidden="true" />
                You approve every edit
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-3 top-8 h-20 w-20 rounded-2xl bg-brand-coral/20 blur-xl sm:-right-6" />
            <div className="relative rounded-3xl border border-white bg-white/90 p-4 shadow-2xl shadow-teal-950/10 backdrop-blur sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-brand-ink">Role match overview</p>
                  <p className="mt-1 text-xs text-slate-500">Example data · Product engineer</p>
                </div>
                <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-800">
                  Example
                </span>
              </div>

              <div className="mt-5 grid grid-cols-[96px_1fr] items-center gap-4 sm:grid-cols-[116px_1fr] sm:gap-6">
                <div className="relative aspect-square">
                  <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" role="img" aria-label="Illustrative role match score of 78 percent">
                    <circle cx="50" cy="50" r="36" fill="none" stroke="#e5eee9" strokeWidth="8" />
                    <circle
                      className="score-ring"
                      cx="50"
                      cy="50"
                      r="36"
                      fill="none"
                      stroke="#107c72"
                      strokeLinecap="round"
                      strokeWidth="8"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold tracking-tight text-brand-ink sm:text-3xl">78%</span>
                    <span className="text-[11px] font-medium text-slate-500">role match</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-brand-ink">Area match</span>
                    <span className="text-xs text-slate-500">illustrative</span>
                  </div>
                  <div className="relative mt-3 flex h-24 items-end gap-2 overflow-hidden rounded-xl bg-emerald-50/80 px-3 pt-3">
                    <div className="chart-bar chart-bar-1 h-[45%] flex-1 rounded-t-md bg-teal-300" />
                    <div className="chart-bar chart-bar-2 h-[72%] flex-1 rounded-t-md bg-teal-400" />
                    <div className="chart-bar chart-bar-3 h-[58%] flex-1 rounded-t-md bg-brand-teal" />
                    <div className="chart-bar chart-bar-4 h-[88%] flex-1 rounded-t-md bg-brand-ink" />
                    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true">
                      <path
                        className="chart-line"
                        d="M4 62 C17 58 22 45 37 49 S57 39 69 36 S86 23 96 17"
                        fill="none"
                        stroke="#e98d68"
                        strokeLinecap="round"
                        strokeWidth="3"
                      />
                    </svg>
                  </div>
                  <div className="mt-2 grid grid-cols-4 text-center text-[10px] font-medium text-slate-500">
                    <span>Skills</span><span>Scope</span><span>Clarity</span><span>Fit</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-emerald-100 bg-[#f7fbf8] p-3 sm:p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">Relevant skills found</p>
                    <p className="mt-1 text-sm text-brand-ink">TypeScript · REST APIs · PostgreSQL</p>
                  </div>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-brand-teal">
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>
              </div>

              <div className="relative mt-4">
                <div className="absolute left-[17%] right-[17%] top-5 h-px bg-emerald-200" aria-hidden="true" />
                <div className="relative grid grid-cols-3 gap-2">
                  {workflow.map(({ step, title }, index) => (
                    <div
                      key={step}
                      className="workflow-node rounded-xl border border-emerald-100 bg-white px-2 py-2.5 text-center"
                    >
                      <span className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${
                        index === 2 ? 'bg-orange-100 text-orange-800' : 'bg-brand-mint text-teal-800'
                      }`}>
                        {index < 2 ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : step}
                      </span>
                      <span className="mt-1.5 block text-[10px] font-medium leading-tight text-slate-600 sm:text-xs">
                        {title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-teal">How it works</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-brand-ink sm:text-3xl">
            Three steps. You stay in control.
          </h2>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {workflow.map(({ step, title, description, icon: Icon }) => (
            <article key={step} className="editorial-card rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-brand-coral">{step}</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-mint text-brand-teal">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-brand-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid items-center gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-teal">A useful first draft</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-brand-ink sm:text-3xl">
            Clearer wording, still your experience.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
            JobSync compares the job post with what you provide. Keep, edit, or remove each suggestion before exporting.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-2xl border border-orange-200 bg-orange-50/70 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-orange-800">Before</p>
            <p className="mt-3 text-base leading-relaxed text-brand-ink">
              “Worked on backend APIs for the product.”
            </p>
            <p className="mt-4 text-xs text-slate-600">A little context goes a long way.</p>
          </article>
          <article className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">Possible edit</p>
            <p className="mt-3 text-base leading-relaxed text-brand-ink">
              “Built backend APIs for the product using TypeScript.”
            </p>
            <p className="mt-4 text-xs text-slate-600">Example only—review before using.</p>
          </article>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl bg-brand-ink px-6 py-9 text-white sm:px-10 sm:py-12">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-emerald-200">Ready when you are</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Bring a resume. Leave with a draft you can edit.
            </h2>
          </div>
          <Link
            href="/workspace"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-base font-semibold text-brand-ink transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-ink"
          >
            Open workspace
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
