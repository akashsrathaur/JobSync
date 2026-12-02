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
      '\nSKILLS',
      resume.skills.map((s) => `${s.category}: ${s.skills.join(', ')}`).join('\n'),
      '\nEXPERIENCE',
      ...resume.experience.map(
        (exp) => `${exp.role} - ${exp.company} (${exp.startDate} - ${exp.endDate})\n` + exp.bullets.map((b) => `• ${b}`).join('\n')
      ),
      '\nPROJECTS',
      ...resume.projects.map(
        (project) => `${project.title}${project.role ? ` - ${project.role}` : ''}${project.technologies.length ? ` - ${project.technologies.join(', ')}` : ''}${project.link ? ` - ${project.link}` : ''}\n` + project.bullets.map((bullet) => `• ${bullet}`).join('\n')
      ),
      '\nEDUCATION',
      ...resume.education.map((edu) => `${edu.degree} - ${edu.institution} (${edu.graduationYear})`),
      '\nCERTIFICATIONS',
      ...(resume.certifications || []).map((certification) => `${certification.name} - ${certification.issuer}${certification.year ? ` (${certification.year})` : ''}`),
      ...(resume.additionalSections ?? []).flatMap((section) => [
        `\n${section.title.toUpperCase()}`,
        ...section.items.map((item) => `• ${item}`),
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
      <div className="space-y-5 rounded-md border border-stone-200 bg-stone-50/70 p-4 text-sm sm:p-5">
        {/* Contact Info Header */}
        <div className="space-y-1 border-b border-stone-200 pb-3">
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
            className="w-full text-base font-bold text-stone-900 bg-transparent border-b border-transparent hover:border-stone-300 focus:border-stone-800 focus:outline-none"
          />
          <div className="flex flex-wrap gap-x-2 text-sm text-stone-600">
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

        {/* Professional Summary */}
        <div className="space-y-1.5">
          <h4 className="border-b border-stone-200 pb-1 text-sm font-semibold text-stone-800">
            Professional Summary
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

        {/* Technical Skills */}
        <div className="space-y-2">
          <h4 className="border-b border-stone-200 pb-1 text-sm font-semibold text-stone-800">
            Technical Skills
          </h4>
          {resume.skills.map((skillGroup, sIdx) => (
            <div key={sIdx} className="space-y-1">
              <span className="text-sm font-semibold text-stone-800">
                {skillGroup.category}:
              </span>
              <div className="flex flex-wrap gap-1">
                {skillGroup.skills.map((skill, kIdx) => (
                  <span
                    key={kIdx}
                    className="px-2 py-0.5 bg-white border border-stone-200 rounded text-[11px] font-mono text-stone-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Work Experience with Editable Bullets */}
        <div className="space-y-3">
          <h4 className="border-b border-stone-200 pb-1 text-sm font-semibold text-stone-800">
            Work Experience
          </h4>
          {resume.experience.map((exp: WorkExperienceItem, eIdx: number) => (
            <div key={exp.id || eIdx} className="space-y-2 rounded border border-stone-200 bg-white p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-stone-900">{exp.role}</span>
              <span className="text-sm text-stone-500">
                  {exp.startDate} – {exp.endDate}
                </span>
              </div>
              <div className="text-sm text-stone-600">
                {exp.company} {exp.location ? `| ${exp.location}` : ''}
              </div>

              <div className="space-y-1.5 pt-1">
                {exp.bullets.map((bullet, bIdx) => (
                  <div key={bIdx} className="flex gap-2 items-start">
                    <span className="text-stone-400 mt-1">•</span>
                    <textarea
                      rows={2}
                      value={bullet}
                      aria-label={`Experience bullet ${bIdx + 1} for ${exp.role}`}
                      onChange={(e) => updateExperienceBullet(eIdx, bIdx, e.target.value)}
                      className="w-full rounded border border-stone-200 bg-stone-50 p-2 text-base leading-relaxed focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-700"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {resume.projects.length > 0 && (
          <div className="space-y-2">
            <h4 className="border-b border-stone-200 pb-1 text-sm font-semibold text-stone-800">Projects</h4>
            {resume.projects.map((project, index) => (
              <div key={project.id || index} className="rounded border border-stone-200 bg-white p-3">
                <p className="font-semibold text-stone-900">{project.title}</p>
                {project.technologies.length > 0 && (
                  <p className="mt-1 text-sm text-stone-600">{project.technologies.join(', ')}</p>
                )}
                {(project.role || project.link) && (
                  <p className="mt-1 text-sm text-stone-600">
                    {[project.role, project.link].filter(Boolean).join(' · ')}
                  </p>
                )}
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-700">
                  {project.bullets.map((bullet, bulletIndex) => <li key={bulletIndex}>{bullet}</li>)}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        <div className="space-y-2">
          <h4 className="border-b border-stone-200 pb-1 text-sm font-semibold text-stone-800">
            Education
          </h4>
          {resume.education.map((edu, edIdx) => (
            <div key={edu.id || edIdx} className="flex flex-wrap justify-between gap-2 text-sm">
              <div>
                <span className="font-semibold text-stone-900">{edu.degree}</span>
                <span className="mt-0.5 block text-stone-500">
                  {edu.institution} {edu.scoreOrGpa ? `| GPA: ${edu.scoreOrGpa}` : ''}
                </span>
              </div>
              <span className="text-stone-500">
                {edu.graduationYear}
              </span>
            </div>
          ))}
        </div>

        {(resume.certifications?.length ?? 0) > 0 && (
          <div className="space-y-2">
            <h4 className="border-b border-stone-200 pb-1 text-sm font-semibold text-stone-800">Certifications</h4>
            <ul className="space-y-1 text-sm text-stone-700">
              {resume.certifications?.map((certification, index) => (
                <li key={`${certification.name}-${index}`}>
                  <span className="font-medium">{certification.name}</span>
                  {certification.issuer && ` · ${certification.issuer}`}
                  {certification.year && ` · ${certification.year}`}
                </li>
              ))}
            </ul>
          </div>
        )}

        {resume.additionalSections?.map((section, index) => (
          <div key={`${section.title}-${index}`} className="space-y-2">
            <h4 className="border-b border-stone-200 pb-1 text-sm font-semibold text-stone-800">
              {section.title}
            </h4>
            <ul className="list-disc space-y-1 pl-5 text-sm text-stone-700">
              {section.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
