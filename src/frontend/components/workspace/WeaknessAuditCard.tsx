'use client';

import React, { useState } from 'react';
import { ResumeWeaknessAudit } from '@/shared/types/audit';
import { ScoreBadge } from '../shared/ScoreBadge';

interface WeaknessAuditCardProps {
  audit: ResumeWeaknessAudit | null;
  atsBefore: number;
  atsAfter: number;
}

export const WeaknessAuditCard: React.FC<WeaknessAuditCardProps> = ({
  audit,
  atsBefore,
  atsAfter,
}) => {
  const [activeTab, setActiveTab] = useState<'keywords' | 'impact' | 'structure' | 'mismatches' | 'questions'>('keywords');

  if (!audit) {
    return (
      <div className="editorial-card p-8 rounded-md text-center space-y-3">
        <div className="w-10 h-10 mx-auto rounded-full bg-stone-100 flex items-center justify-center text-stone-400 font-mono text-sm">
          02
        </div>
        <h3 className="text-sm font-semibold text-stone-800">Your resume review</h3>
        <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed">
          Add your resume and the job description to see the review here.
        </p>
      </div>
    );
  }

  return (
    <div className="editorial-card p-5 rounded-md space-y-5">
      {/* Diagnostic Header & Honest Match Comparison */}
      <div className="border-b border-stone-200 pb-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-sm font-medium text-stone-500">Resume review</span>
            <h3 className="mt-1 text-lg font-semibold text-stone-900">What to improve</h3>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="block text-[10px] text-stone-400 uppercase font-mono">Original</span>
              <ScoreBadge score={atsBefore} size="sm" />
            </div>
            <span className="text-stone-300">→</span>
            <div className="text-right">
              <span className="block text-[10px] text-stone-400 uppercase font-mono">Tailored</span>
              <ScoreBadge score={atsAfter} size="sm" />
            </div>
          </div>
        </div>

        {/* Executive Recruiter Verdict */}
        <div className="p-3 bg-stone-50 border border-stone-200 rounded text-xs text-stone-800 leading-relaxed">
          <strong className="font-semibold text-stone-900 mr-1">
            Summary:
          </strong>
          {audit.executiveVerdict}
        </div>

      </div>

      {/* Diagnostic Category Tabs */}
      <div className="flex border-b border-stone-200 overflow-x-auto text-sm">
        <button
          type="button"
          aria-pressed={activeTab === 'keywords'}
          onClick={() => setActiveTab('keywords')}
          className={`min-h-11 px-3 py-2 border-b-2 font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 ${
            activeTab === 'keywords'
              ? 'border-brand-teal text-brand-teal'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          Keywords ({audit.atsKeywordIssues.length})
        </button>
        <button
          type="button"
          aria-pressed={activeTab === 'impact'}
          onClick={() => setActiveTab('impact')}
          className={`min-h-11 px-3 py-2 border-b-2 font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 ${
            activeTab === 'impact'
              ? 'border-brand-teal text-brand-teal'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          Bullet points ({audit.impactDeficits.length})
        </button>
        <button
          type="button"
          aria-pressed={activeTab === 'structure'}
          onClick={() => setActiveTab('structure')}
          className={`min-h-11 px-3 py-2 border-b-2 font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 ${
            activeTab === 'structure'
              ? 'border-brand-teal text-brand-teal'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          Structure ({audit.structuralFlaws.length})
        </button>
        <button
          type="button"
          aria-pressed={activeTab === 'mismatches'}
          onClick={() => setActiveTab('mismatches')}
          className={`min-h-11 px-3 py-2 border-b-2 font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 ${
            activeTab === 'mismatches'
              ? 'border-brand-teal text-brand-teal'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          Skill gaps ({audit.missingHardSkills.length})
        </button>
        <button
          type="button"
          aria-pressed={activeTab === 'questions'}
          onClick={() => setActiveTab('questions')}
          className={`min-h-11 px-3 py-2 border-b-2 font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 ${
            activeTab === 'questions'
              ? 'border-brand-teal text-brand-teal'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          Questions ({audit.metricDiscoveryQuestions.length})
        </button>
      </div>

      {/* Tab Panels */}
      <div className="space-y-4">
        {/* 1. Keywords & ATS Alignment */}
        {activeTab === 'keywords' && (
          <div className="space-y-3">
            {audit.atsKeywordIssues.map((item, idx) => (
              <div key={idx} className="p-3 border border-stone-200 rounded-md bg-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-900">{item.issue}</span>
                  <span
                    className={`editorial-tag ${
                      item.impact === 'CRITICAL'
                        ? 'bg-rose-100 text-rose-800'
                        : item.impact === 'HIGH'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {item.impact}
                  </span>
                </div>

                <div className="text-xs space-y-1.5">
                  <div>
                    <span className="text-[11px] font-mono text-stone-500 block mb-1">
                      Skills missing from this resume:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {item.keywordsMissing.map((kw, kIdx) => (
                        <span
                          key={kIdx}
                          className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded font-mono text-[11px]"
                        >
                          ✕ {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  {item.keywordsFound.length > 0 && (
                    <div className="pt-1">
                      <span className="text-[11px] font-mono text-stone-500 block mb-1">
                        Matched skills:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {item.keywordsFound.map((kw, kIdx) => (
                          <span
                            key={kIdx}
                            className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-mono text-[11px]"
                          >
                            ✓ {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="text-stone-600 text-[11px] pt-1">
                    <strong className="text-stone-800 font-medium">Suggested action:</strong> {item.fix}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 2. Impact Deficits & Bullet Rewrites */}
        {activeTab === 'impact' && (
          <div className="space-y-3">
            {audit.impactDeficits.map((item, idx) => (
              <div key={idx} className="p-3 border border-stone-200 rounded-md bg-white space-y-2.5">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-rose-700 block font-semibold">
                    Current bullet
                  </span>
                  <div className="text-xs text-stone-700 italic border-l-2 border-rose-300 pl-2.5 my-1">
                    "{item.originalBullet}"
                  </div>
                  <p className="text-[11px] text-stone-500">
                    <strong className="text-stone-700">Flaw:</strong> {item.flaw}
                  </p>
                </div>

                <div className="bg-emerald-50/70 border border-emerald-200 p-2.5 rounded">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-800 block font-semibold mb-1">
                    Possible rewrite
                  </span>
                  <div className="text-xs text-stone-900 font-medium">
                    {item.improvedDraft}
                  </div>
                  <div className="text-[10px] font-mono text-emerald-700 mt-1">
                    Angle: {item.suggestedMetricAngle}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 3. Structural & Clarity Flaws */}
        {activeTab === 'structure' && (
          <div className="space-y-3">
            {audit.structuralFlaws.map((item, idx) => (
              <div key={idx} className="p-3 border border-stone-200 rounded-md bg-white space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-900">{item.section}</span>
                  <span className="editorial-tag bg-stone-100 text-stone-700">FORMATTING</span>
                </div>
                <p className="text-xs text-stone-700">
                  <strong className="text-stone-900">Issue:</strong> {item.flaw}
                </p>
                <p className="text-[11px] text-stone-500">
                  <strong className="text-stone-700">Recommendation:</strong> {item.recommendation}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* 4. Missing Skills & Truthful Bridges */}
        {activeTab === 'mismatches' && (
          <div className="space-y-3">
            <div className="p-2.5 bg-amber-50 border border-amber-200 rounded text-xs text-amber-900">
              Only add skills you have. Related experience is listed separately so you can decide whether it applies.
            </div>

            {audit.missingHardSkills.map((item, idx) => (
              <div key={idx} className="p-3 border border-stone-200 rounded-md bg-white space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-mono text-stone-900">{item.skill}</span>
                  <span
                    className={`editorial-tag ${
                      item.importance === 'MANDATORY' ? 'bg-rose-100 text-rose-800' : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {item.importance}
                  </span>
                </div>
                <p className="text-xs text-stone-600">
                  <strong className="text-stone-800">JD Context:</strong> {item.jdContext}
                </p>
                <div className="p-2 bg-stone-50 border border-stone-200 rounded text-xs text-stone-800">
                  <strong className="text-stone-900 font-mono text-[11px] block mb-0.5">
                    Related experience:
                  </strong>
                  {item.adjacentTransferableExperience}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 5. Metric Discovery Questions */}
        {activeTab === 'questions' && (
          <div className="space-y-3">
            <div className="p-2.5 bg-stone-100 border border-stone-200 rounded text-xs text-stone-700">
              Answer these targeted questions to supply real, un-hallucinated numbers from your past projects:
            </div>

            {audit.metricDiscoveryQuestions.map((q, idx) => (
              <div key={idx} className="p-3 border border-stone-200 rounded-md bg-white space-y-2">
                <div className="text-xs font-semibold text-stone-900">
                  {idx + 1}. {q.question}
                </div>
                <div className="text-[11px] text-stone-500">
                  <strong>Target:</strong> {q.targetRoleOrProject} • <strong>Why:</strong> {q.whyItMatters}
                </div>
                <div className="p-2 bg-stone-50 border border-dashed border-stone-300 rounded text-[11px] font-mono text-stone-700">
                  Format: {q.exampleAnswerFormat}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
