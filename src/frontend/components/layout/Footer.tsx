import Link from 'next/link';
import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-20 border-t border-emerald-100 bg-white/70 text-xs text-stone-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Philosophy */}
          <div className="md:col-span-2 space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded bg-brand-teal text-white flex items-center justify-center font-mono text-[10px] font-bold">
                JS
              </div>
              <span className="font-semibold text-stone-900 text-sm">JobSync India</span>
            </div>
            <p className="text-stone-500 leading-relaxed text-sm max-w-md">
              Compare your resume with a job post, review suggested changes, and export a copy. You decide what to keep.
            </p>
          </div>

          {/* Product & Navigation */}
          <div>
            <h4 className="font-semibold text-stone-900 mb-2.5">Product</h4>
            <ul className="space-y-1.5 text-stone-600">
              <li>
                <Link href="/workspace" className="hover:text-stone-900">
                  Resume workspace
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-stone-900">
                  Plans and pricing
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-stone-900">
                  Account and data
                </Link>
              </li>
              <li>
                <a href="/pricing" className="hover:text-stone-900">
                  Pricing calculator
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-stone-900 mb-2.5">Files and exports</h4>
            <div className="space-y-2">
              <p className="text-sm leading-relaxed text-stone-500">
                Upload a PDF or Word resume and job description. Download your reviewed draft as a PDF or Word file.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-stone-500 text-[11px]">
          <div>© {new Date().getFullYear()} JobSync India.</div>
          <div className="flex items-center gap-4">
            <Link href="/account" className="hover:text-stone-800">
              Permanent Privacy Deletion
            </Link>
            <span>•</span>
            <span className="font-medium text-teal-800">You approve every change.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
