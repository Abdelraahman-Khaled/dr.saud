import { Tajawal } from 'next/font/google';
import ToastProvider from '@/dashboard/components/ToastProvider';
import '@/dashboard/dashboard.css';

const tajawal = Tajawal({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '700', '800'],
  display: 'swap',
  variable: '--font-tajawal',
});

export const metadata = {
  title: { default: 'Dashboard | Dr. Saud', template: '%s | Dr. Saud Dashboard' },
  robots: { index: false, follow: false },
  icons: { icon: '/symbol.png' },
};

// The dashboard has its own root layout: none of the public site's header, footer or styles.
export default function DashboardRootLayout({ children }) {
  return (
    <html lang="en" dir="ltr" className={tajawal.variable}>
      <body className="font-sans antialiased">
        {children}
        <ToastProvider />
      </body>
    </html>
  );
}
