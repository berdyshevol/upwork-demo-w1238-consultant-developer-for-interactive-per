import type { Metadata } from 'next';
import './globals.css';
import { JourneyProvider } from '@/components/JourneyProvider';
import { Header } from '@/components/Header';
import { readState } from '@/lib/store';

// Every page reads the visitor's cookie; never prerender with an empty journey baked in.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Your Financial Journey — Interactive MAP prototype',
  description: 'A clickable companion-site prototype: the Cash Flow Allocation MAP, calculator, Job Plans and a weekly calendar.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const initial = await readState();
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <JourneyProvider initial={initial}>
          <Header />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        </JourneyProvider>
        <footer className="border-t border-stone-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-4 text-xs text-stone-500">
            Educational prototype only — not financial, tax or legal advice. Your entries are stored in a cookie in
            this browser only; nothing is kept on a server. Clearing cookies or “Reset demo” starts you over.
          </div>
        </footer>
      </body>
    </html>
  );
}
