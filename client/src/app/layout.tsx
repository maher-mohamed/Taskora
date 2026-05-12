import '@/styles/globals.css';
import { Inter } from 'next/font/google';
import Providers from '@/components/Providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Taskora | High-End Team Management',
  description: 'Manage teams, track productivity, and analyze performance with Taskora.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="mesh-gradient min-h-screen text-white">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
