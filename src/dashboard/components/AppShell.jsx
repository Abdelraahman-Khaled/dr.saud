'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { Download, ExternalLink, FileText, HelpCircle, LogOut, Menu, Users, X } from 'lucide-react';
import { signOut } from '../api/auth';

const NAV = [
  { name: 'Blogs', nameAr: 'المقالات', href: '/dashboard/blogs', icon: FileText, match: ['/dashboard/blogs', '/dashboard/blog/'] },
  { name: 'FAQ', nameAr: 'الأسئلة الشائعة', href: '/dashboard/faq', icon: HelpCircle, match: ['/dashboard/faq'] },
  { name: 'Users', nameAr: 'المستخدمون', href: '/dashboard/users', icon: Users, match: ['/dashboard/users'] },
];

// Sidebar + header around every signed-in dashboard page (the TailAdmin layout, simplified).
export default function AppShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      toast.error('Could not sign out. Try again.');
      return;
    }
    router.replace('/dashboard/signin');
    router.refresh();
  };

  const sidebar = (
    <aside className="flex h-full w-64 flex-col border-r border-gray-200 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-5">
        <Link href="/dashboard/blogs" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <img src="/symbol.png" alt="" className="h-10 w-9 object-contain" />
          <span>
            <b className="block text-base text-navy">د. سعود الزهراني</b>
            <small className="text-xs text-gray-500">Website Dashboard</small>
          </span>
        </Link>
        <button className="text-gray-500 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X size={20} />
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        <p className="px-3 pb-2 text-xs font-medium uppercase tracking-wider text-gray-400">Menu</p>
        {NAV.map((item) => {
          const active = item.match.some((prefix) => pathname.startsWith(prefix));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Icon size={18} />
              <span className="flex-1">{item.name}</span>
              <span className="text-xs text-gray-400">{item.nameAr}</span>
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-gray-100 px-3 py-4">
        <button
          type="button"
          onClick={() => window.location.assign(new URL('/api/backup', window.location.origin))}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
          title="Download the database and uploaded images (.tar.gz)"
        >
          <Download size={18} /> Download backup
        </button>
        <a
          href="/ar/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          <ExternalLink size={18} /> Visit website
        </a>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen">
      <div className="sticky top-0 hidden h-screen lg:block">{sidebar}</div>
      {open && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="h-full">{sidebar}</div>
          <button className="flex-1 bg-black/40" onClick={() => setOpen(false)} aria-label="Close menu" />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
          <button
            className="rounded-lg border border-gray-200 p-2 text-gray-600 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div className="hidden text-sm text-gray-500 lg:block">Dr. Saud Al-Zahrani — content management</div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">{user.name || user.email}</p>
              <p className="text-xs text-gray-500">
                {user.email}
                {user.role === 'super_admin' && <span className="ml-1 text-blue-600">· Super admin</span>}
              </p>
            </div>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-(--breakpoint-2xl) flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
