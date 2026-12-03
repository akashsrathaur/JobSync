'use client';

import React, { useState } from 'react';
import { TailoredResume, WorkExperienceItem } from '@/shared/types/resume';
import { AlertCircle, Check, Copy, Download, FileText, Loader2 } from 'lucide-react';

interface TailoredEditorProps {
  initialResume: TailoredResume | null;
  atsBefore: number;
  atsAfter: number;
}

export const TailoredEditor: React.FC<TailoredEditorProps> = ({
  initialResume,
  atsBefore,
  atsAfter,
}) => {
  const [resume, setResume] = useState<TailoredResume | null>(initialResume);
  const [exportingFormat, setExportingFormat] = useState<'pdf' | 'docx' | null>(null);
  const [copied, setCopied] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  React.useEffect(() => {
    setResume(initialResume);
  }, [initialResume]);

  if (!resume) {
    return null;
  }

  const handleExport = async (format: 'pdf' | 'docx') => {
    setExportingFormat(format);
    setActionError(null);
    try {
      const response = await fetch(`/api/export/${format}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resume),
      });

      if (!response.ok) {
        throw new Error(`Could not create the ${format.toUpperCase()} file. Please try again.`);
      }

      const blobUrl = window.URL.createObjectURL(await response.blob());
      const safeName = (resume.contactInfo.fullName || 'Resume')
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '_') || 'Resume';
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${safeName}_JobSync.${format}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'The download failed. Please try again.');
    } finally {
      setExportingFormat(null);
    }
  };

  const handleCopyPlainText = async () => {
    const textLines: string[] = [
      resume.contactInfo.fullName,
      [
        resume.contactInfo.email,
        resume.contactInfo.phone,
        resume.contactInfo.location,
        resume.contactInfo.linkedinUrl,
        resume.contactInfo.githubUrl,
        resume.contactInfo.portfolioUrl,
      ].filter(Boolean).join(' | '),
      '\nSUMMARY',
      resume.professionalSummary,
      '\nEDUCATION',
      ...resume.education.map((edu) =>
        `${edu.institution}${edu.location ? ` | ${edu.location}` : ''}\n${edu.degree}${edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''} (${edu.graduationYear})`
      ),
      '\nTECHNICAL SKILLS',
      resume.skills.map((skill) => `${skill.category}: ${skill.skills.join(', ')}`).join('\n'),
      '\nEXPERIENCE & LEADERSHIP',
      ...resume.experience.map(
        (exp) => `${exp.role} — ${exp.company} (${[exp.startDate, exp.endDate || (exp.isCurrent ? 'Present' : '')].filter(Boolean).join(' – ')})\n` + exp.bullets.map((b) => `• ${b}`).join('\n')
      ),
      '\nPROJECTS',
      ...resume.projects.map(
        (project) => `${project.title}${project.role ? ` - ${project.role}` : ''}${project.technologies.length ? ` - ${project.technologies.join(', ')}` : ''}${project.link ? ` - ${project.link}` : ''}\n` + project.bullets.map((bullet) => `• ${bullet}`).join('\n')
      ),
      '\nCERTIFICATIONS & EXTRACURRICULARS',
      ...(resume.certifications || []).map((certification) => `${certification.name} - ${certification.issuer}${certification.year ? ` (${certification.year})` : ''}`),
      ...(resume.additionalSections ?? []).flatMap((section) => [
        ...section.items.map((item) => (
          section.title.toLowerCase() === 'certifications & extracurriculars'
            ? `• ${item}`
            : `• ${section.title}: ${item}`
        )),
      ]),
    ];

    setActionError(null);
    try {
      await navigator.clipboard.writeText(textLines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setActionError('Could not access the clipboard. You can still download the PDF or Word file.');
    }
  };

  const updateExperienceBullet = (expIndex: number, bulletIndex: number, newText: string) => {
    setResume((current) => current && ({
      ...current,
      experience: current.experience.map((experience, index) =>
        index === expIndex
          ? {
              ...experience,
              bullets: experience.bullets.map((bullet, bulletIndexInExperience) =>
                bulletIndexInExperience === bulletIndex ? newText : bullet
              ),
            }
          : experience
      ),
    }));
  };

  return (
    <div className="editorial-card rounded-lg p-5 space-y-5">
      {/* Action Header */}
      <div className="border-b border-stone-200 pb-4">
        <div>
          <p className="text-sm font-medium text-stone-500">Your tailored resume</p>
          <h3 className="mt-1 text-lg font-semibold text-stone-900">Review and make changes</h3>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-stone-600">
            <span>Match score</span>
            <strong className="text-stone-900">{atsBefore}%</strong>
            <span aria-hidden="true">→</span>
            <strong className="text-emerald-700">{atsAfter}%</strong>
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <button
            type="button"
            disabled={exportingFormat !== null}
            onClick={handleCopyPlainText}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-stone-300 px-3 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700"
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy text'}
          </button>
          <button
            type="button"
            disabled={exportingFormat !== null}
            onClick={() => handleExport('docx')}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-stone-300 px-3 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700"
          >
            {exportingFormat === 'docx' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <FileText className="h-4 w-4" aria-hidden="true" />}
            {exportingFormat === 'docx' ? 'Creating Word file…' : 'Download Word'}
          </button>
          <button
            type="button"
            disabled={exportingFormat !== null}
            onClick={() => handleExport('pdf')}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-brand-teal px-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-wait disabled:bg-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2"
          >
            {exportingFormat === 'pdf' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
            {exportingFormat === 'pdf' ? 'Creating PDF…' : 'Download PDF'}
          </button>
        </div>
        {actionError && (
          <p className="mt-3 flex items-start gap-2 text-sm text-rose-700" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {actionError}
          </p>
        )}
      </div>

      {/* Live Resume Canvas */}
      <div className="space-y-4 rounded-md border border-stone-200 bg-white p-5 text-sm sm:p-7">
        {/* Contact Info Header */}
        <div className="space-y-1 border-b border-stone-200 pb-3 text-center">
          <input
            type="text"
            value={resume.contactInfo.fullName}
            aria-label="Full name"
            onChange={(e) =>
              setResume({
                ...resume,
                contactInfo: { ...resume.contactInfo, fullName: e.target.value },
              })
            }
            className="w-full bg-transparent text-center text-base font-bold text-stone-900 focus:outline-none"
          />
          <div className="flex flex-wrap justify-center gap-x-2 text-xs text-stone-600">
            {[
              resume.contactInfo.email,
              resume.contactInfo.phone,
              resume.contactInfo.location,
              resume.contactInfo.linkedinUrl,
              resume.contactInfo.githubUrl,
              resume.contactInfo.portfolioUrl,
            ].filter(Boolean).map((value, index) => (
              <React.Fragment key={`${value}-${index}`}>
                {index > 0 && <span aria-hidden="true">•</span>}
                <span className="break-all">{value}</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-1.5">
          <h4 className="border-b border-stone-200 pb-1 text-sm font-semibold text-stone-800">
            Summary
          </h4>
          <textarea
            rows={3}
            value={resume.professionalSummary}
            aria-label="Professional summary"
            onChange={(e) =>
              setResume({ ...resume, professionalSummary: e.target.value })
            }
            className="w-full rounded border border-stone-200 bg-white p-2 text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-stone-700"
          />
        </div>

        <div className="space-y-2">
          <h4 className="border-b border-stone-200 pb-1 text-sm font-semibold text-stone-800">
            Education
          </h4>
          {resume.education.map((edu, edIdx) => (
            <div key={edu.id || edIdx} className="space-y-0.5 text-sm">
              <div className="flex flex-wrap justify-between gap-x-3">
                <span className="font-semibold text-stone-900">{edu.institution}</span>
                {edu.location && <span className="text-stone-500">{edu.location}</span>}
              </div>
              <div className="flex flex-wrap justify-between gap-x-3 text-stone-600">
                <span>{edu.degree}{edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}</span>
                <span>{edu.graduationYear}</span>
              </div>
              {edu.scoreOrGpa && <p className="text-stone-500">{edu.scoreOrGpa}</p>}
            </div>
          ))}
        </div>

        {/* Technical Skills */}
        <div className="space-y-2">
          <h4 className="border-b border-stone-200 pb-1 text-sm font-semibold text-stone-800">
            Technical Skills
          </h4>
          {resume.skills.map((skillGroup, sIdx) => (
            <div key={sIdx} className="text-sm leading-snug text-stone-700">
              <span className="font-semibold text-stone-900">{skillGroup.category}: </span>
              <span>{skillGroup.skills.join(', ')}</span>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <h4 className="border-b border-stone-200 pb-1 text-sm font-semibold text-stone-800">
            Experience &amp; Leadership
          </h4>
          {resume.experience.map((exp: WorkExperienceItem, eIdx: number) => (
            <div key={exp.id || eIdx} className="space-y-1">
              <div className="flex flex-wrap justify-between gap-x-3 text-sm">
                <span className="font-bold text-stone-900">{exp.role} — {exp.company}</span>
                <span className="text-stone-500">
                  {[exp.startDate, exp.endDate || (exp.isCurrent ? 'Present' : '')].filter(Boolean).join(' – ')}
                </span>
              </div>
              {exp.location && <p className="text-xs text-stone-500">{exp.location}</p>}
              <ul className="list-disc space-y-0.5 pl-5 text-sm leading-snug text-stone-700">
                {exp.bullets.map((bullet, bIdx) => (
                  <li key={bIdx}>
                    <textarea
                      rows={2}
                      value={bullet}
                      aria-label={`Experience bullet ${bIdx + 1} for ${exp.role}`}
                      onChange={(e) => updateExperienceBullet(eIdx, bIdx, e.target.value)}
                      className="w-full resize-y border-0 bg-transparent p-0 text-sm leading-snug focus:outline-none focus:ring-1 focus:ring-brand-teal"
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {resume.projects.length > 0 && (
          <div className="space-y-2">
            <h4 className="border-b border-stone-200 pb-1 text-sm font-semibold text-stone-800">
              Projects
            </h4>
            {resume.projects.map((project, index) => (
              <div key={project.id || index} className="space-y-1">
                <div className="flex flex-wrap justify-between gap-x-3 text-sm">
                  <p className="font-semibold text-stone-900">
                    {project.title}{project.role ? ` — ${project.role}` : ''}
                    {project.technologies.length > 0 ? ` | ${project.technologies.join(', ')}` : ''}
                  </p>
                  {project.link && /^https?:\/\//i.test(project.link) ? (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-stone-700 underline underline-offset-2"
                    >
                      {project.link.toLowerCase().includes('github') ? 'GitHub' : project.link}
                    </a>
                  ) : project.link ? (
                    <span className="text-stone-700">{project.link}</span>
                  ) : null}
                </div>
                <ul className="list-disc space-y-0.5 pl-5 text-sm leading-snug text-stone-700">
                  {project.bullets.map((bullet, bulletIndex) => <li key={bulletIndex}>{bullet}</li>)}
                </ul>
              </div>
            ))}
          </div>
        )}

        {(resume.certifications?.length ?? 0) > 0 || (resume.additionalSections?.length ?? 0) > 0 ? (
          <div className="space-y-2">
            <h4 className="border-b border-stone-200 pb-1 text-sm font-semibold text-stone-800">
              Certifications &amp; Extracurriculars
            </h4>
            <ul className="list-disc space-y-0.5 pl-5 text-sm leading-snug text-stone-700">
              {resume.certifications?.map((certification, index) => (
                <li key={`${certification.name}-${index}`}>
                  {certification.name}
                  {certification.issuer && ` — ${certification.issuer}`}
                  {certification.year && ` | ${certification.year}`}
                </li>
              ))}
              {resume.additionalSections?.flatMap((section, sectionIndex) =>
                section.items.map((item, itemIndex) => (
                  <li key={`${sectionIndex}-${itemIndex}`}>
                    {section.title.toLowerCase() === 'certifications & extracurriculars'
                      ? item
                      : `${section.title}: ${item}`}
                  </li>
                ))
              )}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
};
