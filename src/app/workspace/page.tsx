'use client';

import React, { useRef, useState } from 'react';
import { CheckCircle2, FileText, Loader2 } from 'lucide-react';
import { ResumeUploader } from '@/frontend/components/workspace/ResumeUploader';
import { WeaknessAuditCard } from '@/frontend/components/workspace/WeaknessAuditCard';
import { TailoredEditor } from '@/frontend/components/workspace/TailoredEditor';
import { ResumeWeaknessAudit, TailorEngineResult } from '@/shared/types/audit';
import { ApiResponse } from '@/shared/types/api';
import { TailoredResume } from '@/shared/types/resume';

export default function WorkspacePage() {
  const [resumeText, setResumeText] = useState('');
  const [resumeId, setResumeId] = useState<string | undefined>();
  const [jdText, setJdText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [targetCompany, setTargetCompany] = useState('');
  const [deepPolish, setDeepPolish] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audit, setAudit] = useState<ResumeWeaknessAudit | null>(null);
  const [tailoredResume, setTailoredResume] = useState<TailoredResume | null>(null);
  const [atsBefore, setAtsBefore] = useState(0);
  const [atsAfter, setAtsAfter] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const resultsRef = useRef<HTMLElement>(null);

  const handleIngestSuccess = (data: {
    resumeText: string;
    fileName: string;
    resumeId?: string;
  }) => {
    setResumeText(data.resumeText);
    setResumeId(data.resumeId);
  };

  const handleStartTailoring = async () => {
    setErrorMessage(null);
    if (resumeText.trim().length < 50) {
      setErrorMessage('Add at least 50 characters of resume text.');
      return;
    }
    if (jdText.trim().length < 50) {
      setErrorMessage('Add at least 50 characters of the job description.');
      return;
    }

    setAudit(null);
    setTailoredResume(null);
    setIsProcessing(true);

    try {
      const idempotencyKey = `job_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const response = await fetch('/api/tailor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText,
          resumeId,
          jobDescriptionText: jdText,
          targetRole,
          targetCompany,
          deepPolish,
          idempotencyKey,
        }),
      });

      const result: ApiResponse<TailorEngineResult> = await response.json();
      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.error?.message || 'Could not tailor this resume. Please try again.');
      }

      const data = result.data;
      setAudit(data.weaknessAudit);
      setTailoredResume(data.tailoredResume);
      setAtsBefore(data.atsScoreBefore);
      setAtsAfter(data.atsScoreAfter);
      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 0);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not tailor this resume. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="border-b border-stone-200 pb-5">
        <p className="text-sm font-semibold text-brand-teal">JobSync workspace</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-stone-900">
          Tailor your resume
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-stone-600">
          Compare your experience with a job post, review the suggested edits, then download your resume.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <ResumeUploader
          resumeText={resumeText}
          jdText={jdText}
          formError={errorMessage}
          onIngestSuccess={handleIngestSuccess}
          onResumeTextChange={(text) => {
            setResumeText(text);
            setResumeId(undefined);
          }}
          onJdChange={setJdText}
          onTargetDetailsChange={(role, company, polish) => {
            setTargetRole(role);
            setTargetCompany(company);
            setDeepPolish(polish);
          }}
          isProcessing={isProcessing}
          onStartTailoring={handleStartTailoring}
        />

        <section
          ref={resultsRef}
          aria-live="polite"
          aria-busy={isProcessing}
          className="min-w-0 scroll-mt-6 space-y-5"
        >
          {isProcessing && (
            <div className="editorial-card flex items-center gap-3 rounded-lg p-5 text-sm text-stone-700" role="status">
              <Loader2 className="h-5 w-5 animate-spin text-brand-teal" aria-hidden="true" />
              Comparing your resume with the job description…
            </div>
          )}

          {audit ? (
            <WeaknessAuditCard
              audit={audit}
              atsBefore={atsBefore}
              atsAfter={atsAfter}
            />
          ) : !isProcessing ? (
            <div className="editorial-card rounded-lg p-6 sm:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-mint text-brand-teal">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-stone-900">Your review will appear here</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Add your resume and the job description, then select “Review and tailor my resume.”
              </p>
              <ul className="mt-5 space-y-2 text-sm text-stone-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-stone-500" aria-hidden="true" />
                  See relevant skills and experience gaps
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-stone-500" aria-hidden="true" />
                  Review and edit every suggested change
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-stone-500" aria-hidden="true" />
                  Download a PDF or Word document
                </li>
              </ul>
            </div>
          ) : null}

          {tailoredResume && (
            <TailoredEditor
              initialResume={tailoredResume}
              atsBefore={atsBefore}
              atsAfter={atsAfter}
            />
          )}
        </section>
      </div>
    </div>
  );
}
