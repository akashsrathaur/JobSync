'use client';

import React, { useRef, useState } from 'react';
import { AlertCircle, FileText, Loader2, Upload, X } from 'lucide-react';
import { ApiResponse, IngestResponseData, JobDescriptionIngestResponseData } from '@/shared/types/api';

interface ResumeUploaderProps {
  resumeText: string;
  jdText: string;
  formError: string | null;
  onIngestSuccess: (data: { resumeText: string; fileName: string; resumeId?: string }) => void;
  onResumeTextChange: (text: string) => void;
  onJdChange: (jdText: string) => void;
  onTargetDetailsChange: (role: string, company: string, deepPolish: boolean) => void;
  isProcessing: boolean;
  onStartTailoring: () => void;
}

const MAX_UPLOAD_SIZE = 5 * 1024 * 1024;
const FILE_ACCEPT = '.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const SAMPLE_RESUME_TEXT = `Akash Sharma
Bengaluru, India | +91-9876543210 | akash.sharma@example.com | linkedin.com/in/akash-sharma-dev | github.com/akash-sharma

PROFESSIONAL SUMMARY
Full-Stack Software Engineer with 4 years of experience building web applications. Passionate and results-driven developer leveraging cutting-edge technologies to spearhead dynamic features and create synergistic user experiences.

TECHNICAL SKILLS
- Languages: JavaScript, TypeScript, Python, HTML5, CSS3
- Frameworks & Libraries: React, Node.js, Express, Tailwind CSS
- Databases & Tools: MongoDB, PostgreSQL, Git, Docker, Postman

WORK EXPERIENCE
Software Engineer | Apex FinTech Solutions, Bengaluru | July 2022 – Present
- Responsible for developing customer-facing web dashboard using React and TypeScript.
- Worked on backend REST APIs in Node.js and integrated PostgreSQL database.
- Collaborated with product managers to deliver sprint items on time.
- Helped optimize database queries and resolved bugs reported by QA team.

Associate Software Engineer | CloudNine Tech, Pune | August 2020 – June 2022
- Built reusable UI components in React and styled with Tailwind CSS.
- Assisted in migrating monolithic endpoints to express microservices.
- Fixed frontend bugs and improved cross-browser responsiveness.

PROJECTS
E-Commerce Checkout Redesign | React, Node.js, PostgreSQL
- Built cart and payment checkout flow for an online marketplace.
- Integrated third-party payment gateway and tested webhooks.

EDUCATION
B.Tech in Computer Science & Engineering | Visvesvaraya Technological University (VTU) | 2016 – 2020 | CGPA: 8.2/10
`;

const SAMPLE_JD_TEXT = `Role: Senior Full-Stack Engineer (Platform & Payments)
Company: ZetaFlow Technologies
Location: Bengaluru / Hybrid (India)
Experience: 3-6 Years

About the Role:
We are looking for a Senior Full-Stack Engineer to own mission-critical payment workflows, high-throughput microservices, and high-performance React frontends. You will build resilient, distributed systems processing millions of transactions each month.

Key Responsibilities:
- Design and scale distributed backend services in TypeScript / Node.js or Go handling high RPS and low-latency p99 targets.
- Implement idempotency keys, transactional outbox patterns, and event streaming via Apache Kafka or Redis.
- Architect modern Next.js / React frontends utilizing Server Components for rapid first-contentful paint.
- Profile and optimize slow PostgreSQL queries, create composite indexes, and prevent connection pool exhaustion.
- Build resilient third-party integrations with Razorpay, Cashfree, or Stripe with webhook retry loops and constant-time HMAC signature checks.

Requirements:
- 3+ years of production experience in TypeScript, React/Next.js, Node.js, and PostgreSQL.
- Solid understanding of distributed systems fundamentals: caching layers (Redis), queue workers, rate limiting, and idempotency.
- Demonstrated experience optimizing database latency, connection pooling (PgBouncer), and index tuning.
- Understanding of web security fundamentals (OWASP Top 10, CSRF, IDOR prevention, and PII protection).
- Excellent communication and ability to explain architectural trade-offs without buzzwords.
`;

export const ResumeUploader: React.FC<ResumeUploaderProps> = ({
  resumeText,
  jdText,
  formError,
  onIngestSuccess,
  onResumeTextChange,
  onJdChange,
  onTargetDetailsChange,
  isProcessing,
  onStartTailoring,
}) => {
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const jdInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload');
  const [resumeFileName, setResumeFileName] = useState<string | null>(null);
  const [jdFileName, setJdFileName] = useState<string | null>(null);
  const [targetRole, setTargetRole] = useState('');
  const [targetCompany, setTargetCompany] = useState('');
  const [deepPolish, setDeepPolish] = useState(false);
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [isUploadingJd, setIsUploadingJd] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [jdError, setJdError] = useState<string | null>(null);
  const [resumeDragActive, setResumeDragActive] = useState(false);
  const [jdDragActive, setJdDragActive] = useState(false);

  const handleResumeUpload = async (file: File) => {
    setResumeError(null);
    if (file.size > MAX_UPLOAD_SIZE) {
      setResumeError('Choose a file smaller than 5 MB.');
      return;
    }

    setIsUploadingResume(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/ingest', { method: 'POST', body: formData });
      const result: ApiResponse<IngestResponseData> = await response.json();
      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.error?.message || 'Could not read this resume.');
      }

      onIngestSuccess({
        resumeText: result.data.extractedText,
        fileName: result.data.fileName,
        resumeId: result.data.resumeId,
      });
      setResumeFileName(result.data.fileName);
    } catch (error) {
      setResumeError(error instanceof Error ? error.message : 'Could not read this resume.');
    } finally {
      setIsUploadingResume(false);
    }
  };

  const handleJdUpload = async (file: File) => {
    setJdError(null);
    if (file.size > MAX_UPLOAD_SIZE) {
      setJdError('Choose a file smaller than 5 MB.');
      return;
    }

    setIsUploadingJd(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/ingest/job-description', {
        method: 'POST',
        body: formData,
      });
      const result: ApiResponse<JobDescriptionIngestResponseData> = await response.json();
      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.error?.message || 'Could not read this job description.');
      }

      onJdChange(result.data.extractedText);
      setJdFileName(result.data.fileName);
    } catch (error) {
      setJdError(error instanceof Error ? error.message : 'Could not read this job description.');
    } finally {
      setIsUploadingJd(false);
    }
  };

  const loadSampleData = () => {
    const role = 'Senior Full-Stack Engineer';
    const company = 'ZetaFlow Technologies';
    setTargetRole(role);
    setTargetCompany(company);
    setResumeFileName('Sample resume');
    setJdFileName(null);
    onIngestSuccess({
      resumeText: SAMPLE_RESUME_TEXT,
      fileName: 'sample_resume.txt',
    });
    onJdChange(SAMPLE_JD_TEXT);
    onTargetDetailsChange(role, company, deepPolish);
  };

  const updateTargetDetails = (role: string, company: string, polish: boolean) => {
    onTargetDetailsChange(role, company, polish);
  };

  const hasResume = resumeText.trim().length >= 50;
  const canStart = hasResume && jdText.trim().length >= 50
    && !isProcessing && !isUploadingResume && !isUploadingJd;

  return (
    <div className="space-y-5">
      <section className="editorial-card rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">Job details</h2>
            <p className="mt-1 text-sm text-stone-600">These details help focus your resume for the role.</p>
          </div>
          <button
            type="button"
            onClick={loadSampleData}
            className="min-h-10 rounded-md border border-stone-300 px-3 text-sm font-medium text-stone-700 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700"
          >
            Use sample
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-stone-700">
            Job title <span className="font-normal text-stone-500">(optional)</span>
            <input
              type="text"
              value={targetRole}
              onChange={(event) => {
                const role = event.target.value;
                setTargetRole(role);
                updateTargetDetails(role, targetCompany, deepPolish);
              }}
              placeholder="e.g. Product Designer"
              className="mt-1.5 min-h-11 w-full rounded-md border border-stone-300 bg-white px-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-stone-600 focus:outline-none focus:ring-2 focus:ring-stone-200"
            />
          </label>
          <label className="block text-sm font-medium text-stone-700">
            Company <span className="font-normal text-stone-500">(optional)</span>
            <input
              type="text"
              value={targetCompany}
              onChange={(event) => {
                const company = event.target.value;
                setTargetCompany(company);
                updateTargetDetails(targetRole, company, deepPolish);
              }}
              placeholder="e.g. Acme"
              className="mt-1.5 min-h-11 w-full rounded-md border border-stone-300 bg-white px-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-stone-600 focus:outline-none focus:ring-2 focus:ring-stone-200"
            />
          </label>
        </div>

        <label className="flex cursor-pointer items-start gap-3 border-t border-stone-100 pt-4 text-sm text-stone-700">
          <input
            type="checkbox"
            checked={deepPolish}
            onChange={(event) => {
              const polish = event.target.checked;
              setDeepPolish(polish);
              updateTargetDetails(targetRole, targetCompany, polish);
            }}
            className="mt-0.5 h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-700"
          />
          <span>
            <span className="block font-medium">More detailed review</span>
            <span className="block text-xs text-stone-500">Takes a little longer.</span>
          </span>
        </label>
      </section>

      <section className="editorial-card rounded-lg p-5 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Your resume</h2>
          <p className="mt-1 text-sm text-stone-600">Upload a PDF or Word file, or paste the text.</p>
        </div>

        <div className="flex rounded-md border border-stone-200 p-1" role="group" aria-label="Resume input method">
          <button
            type="button"
            aria-pressed={activeTab === 'upload'}
            onClick={() => setActiveTab('upload')}
            className={`min-h-10 flex-1 rounded px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 ${
              activeTab === 'upload'               ? 'bg-brand-teal text-white' : 'text-stone-600 hover:bg-stone-50'
            }`}
          >
            Upload file
          </button>
          <button
            type="button"
            aria-pressed={activeTab === 'paste'}
            onClick={() => setActiveTab('paste')}
            className={`min-h-10 flex-1 rounded px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 ${
              activeTab === 'paste'               ? 'bg-brand-teal text-white' : 'text-stone-600 hover:bg-stone-50'
            }`}
          >
            Paste text
          </button>
        </div>

        {activeTab === 'upload' ? (
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setResumeDragActive(true);
            }}
            onDragLeave={() => setResumeDragActive(false)}
            onDrop={(event) => {
              event.preventDefault();
              setResumeDragActive(false);
              const file = event.dataTransfer.files[0];
              if (file) void handleResumeUpload(file);
            }}
            className={`rounded-md border-2 border-dashed p-5 text-center transition-colors ${
              resumeDragActive ? 'border-stone-800 bg-stone-100' : 'border-stone-300 bg-stone-50/60'
            }`}
          >
            <input
              ref={resumeInputRef}
              type="file"
              accept={FILE_ACCEPT}
              className="hidden"
              aria-label="Choose a resume file"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) void handleResumeUpload(file);
              }}
            />
            {isUploadingResume ? (
              <div className="flex items-center justify-center gap-2 text-sm text-stone-700" role="status">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Reading your resume…
              </div>
            ) : resumeFileName ? (
              <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-stone-700">
                <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="max-w-full break-all font-medium">{resumeFileName}</span>
                <button
                  type="button"
                  aria-label="Remove resume"
                  onClick={() => {
                    setResumeFileName(null);
                    onResumeTextChange('');
                  }}
                  className="rounded p-1 text-stone-500 hover:bg-stone-200 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <>
                <Upload className="mx-auto h-5 w-5 text-stone-500" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium text-stone-800">Drop your resume here</p>
                <p className="mt-1 text-sm text-stone-500">PDF or DOCX, up to 5 MB</p>
                <button
                  type="button"
                  onClick={() => resumeInputRef.current?.click()}
                  className="mt-3 min-h-11 rounded-md border border-stone-300 bg-white px-4 text-sm font-medium text-stone-800 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700"
                >
                  Browse files
                </button>
              </>
            )}
          </div>
        ) : (
          <div>
            <label htmlFor="resume-text" className="mb-1.5 block text-sm font-medium text-stone-700">
              Resume text
            </label>
            <textarea
              id="resume-text"
              rows={9}
              maxLength={40_000}
              value={resumeText}
              onChange={(event) => {
                setResumeFileName(null);
                onResumeTextChange(event.target.value);
              }}
              placeholder="Paste the text from your resume here…"
              className="w-full rounded-md border border-stone-300 bg-white p-3 text-base leading-relaxed text-stone-900 placeholder:text-stone-400 focus:border-stone-600 focus:outline-none focus:ring-2 focus:ring-stone-200"
            />
            <p className="mt-1 text-right text-xs text-stone-500">{resumeText.length.toLocaleString()} / 40,000</p>
          </div>
        )}
        {resumeError && <p className="text-sm text-rose-700" role="alert">{resumeError}</p>}
        {!hasResume && activeTab === 'paste' && (
          <p className="text-xs text-stone-500">Add at least 50 characters to continue.</p>
        )}
      </section>

      <section
        onDragOver={(event) => {
          event.preventDefault();
          setJdDragActive(true);
        }}
        onDragLeave={() => setJdDragActive(false)}
        onDrop={(event) => {
          event.preventDefault();
          setJdDragActive(false);
          const file = event.dataTransfer.files[0];
          if (file) void handleJdUpload(file);
        }}
        className={`editorial-card rounded-lg p-5 space-y-4 ${
          jdDragActive ? 'ring-2 ring-stone-700 ring-offset-2' : ''
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">Job description</h2>
            <p className="mt-1 text-sm text-stone-600">Upload a file or paste the full job post.</p>
          </div>
          <input
            ref={jdInputRef}
            type="file"
            accept={FILE_ACCEPT}
            className="hidden"
            aria-label="Choose a job description file"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) void handleJdUpload(file);
            }}
          />
          <button
            type="button"
            disabled={isUploadingJd}
            onClick={() => jdInputRef.current?.click()}
            className="inline-flex min-h-10 items-center gap-2 rounded-md border border-stone-300 px-3 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700"
          >
            {isUploadingJd ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
            {isUploadingJd ? 'Reading file…' : 'Upload PDF or DOCX'}
          </button>
        </div>

        {jdFileName && (
          <div className="flex items-center justify-between gap-3 rounded-md bg-stone-50 px-3 py-2 text-sm text-stone-700">
            <span className="flex min-w-0 items-center gap-2">
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{jdFileName}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setJdFileName(null);
                onJdChange('');
              }}
              className="rounded p-1 text-stone-500 hover:bg-stone-200 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700"
              aria-label="Remove job description"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
        {jdError && <p className="text-sm text-rose-700" role="alert">{jdError}</p>}

        <label htmlFor="job-description" className="sr-only">Job description text</label>
        <textarea
          id="job-description"
          rows={9}
          maxLength={40_000}
          value={jdText}
          onChange={(event) => {
            setJdFileName(null);
            onJdChange(event.target.value);
          }}
          placeholder="Paste the job title, responsibilities, and requirements here…"
          className="w-full rounded-md border border-stone-300 bg-white p-3 text-base leading-relaxed text-stone-900 placeholder:text-stone-400 focus:border-stone-600 focus:outline-none focus:ring-2 focus:ring-stone-200"
        />
        <p className="text-right text-xs text-stone-500">{jdText.length.toLocaleString()} / 40,000</p>
      </section>

      {formError && (
        <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <button
        type="button"
        disabled={!canStart}
        onClick={onStartTailoring}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-brand-teal px-4 text-base font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-stone-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2"
      >
        {isProcessing ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            Reviewing your resume…
          </>
        ) : (
          'Review and tailor my resume'
        )}
      </button>
      {!canStart && !isProcessing && (
        <p className="text-center text-xs text-stone-500">
          Add a resume and at least 50 characters of the job description to continue.
        </p>
      )}
    </div>
  );
};
