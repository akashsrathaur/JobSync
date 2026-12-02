'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { UserSession } from '@/shared/types/api';
import { Menu } from 'lucide-react';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const [session, setSession] = useState<UserSession | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setSession(data.data);
        }
      })
      .catch(() => {});
  }, []);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/workspace', label: 'Workspace' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/account', label: 'Account' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-100 bg-brand-paper/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded-md bg-brand-teal text-white flex items-center justify-center font-mono font-bold text-sm tracking-tighter">
              JS
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-stone-900 text-sm tracking-tight flex items-center gap-1.5">
                JobSync
                <span className="text-[10px] font-mono px-1 py-0.2 bg-brand-mint text-brand-ink rounded">
                  India
                </span>
              </span>
              <span className="text-[10px] text-stone-500 hidden sm:block -mt-1">
                Resume tailoring, made straightforward
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-10 px-3 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-mint text-brand-ink font-semibold'
                      : 'text-stone-600 hover:text-brand-teal hover:bg-white'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Action & Credits Badge */}
        <div className="flex items-center gap-3">
          {session && (
            <div className="hidden items-center gap-2 bg-white border border-emerald-100 px-2.5 py-1 rounded text-xs font-mono sm:flex">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal"></span>
              <span className="text-stone-600">Runs:</span>
              <span className="font-bold text-stone-900">{session.creditsRemaining}</span>
              <span className="text-[10px] text-stone-400">({session.tier})</span>
            </div>
          )}

          <Link
            href="/workspace"
            className="inline-flex min-h-10 items-center rounded-md bg-brand-teal px-3 text-sm font-semibold text-white transition hover:bg-teal-800"
          >
            Workspace
          </Link>
          <details className="relative md:hidden">
            <summary className="flex min-h-10 min-w-10 cursor-pointer list-none items-center justify-center rounded-md border border-emerald-200 bg-white text-brand-ink hover:bg-brand-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal">
              <span className="sr-only">Open navigation menu</span>
              <Menu className="h-5 w-5" aria-hidden="true" />
            </summary>
            <nav className="absolute right-0 top-full z-50 mt-2 w-52 rounded-md border border-stone-200 bg-white p-2 shadow-lg">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={pathname === link.href ? 'page' : undefined}
                  className={`flex min-h-11 items-center rounded px-3 text-sm font-medium ${
                    pathname === link.href ? 'bg-stone-100 text-stone-900' : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
};
