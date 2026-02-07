import { Montserrat } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/Sidebar';

const montserrat = Montserrat({ subsets: ['latin'] });

export const metadata = {
  title: 'Zyora Admin Portal',
  description: 'Admin dashboard for Zyora AI platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={montserrat.className}>
        <div className="flex h-screen bg-slate-950">
          <Sidebar />
          <main className="flex-1 overflow-y-auto ml-20">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
