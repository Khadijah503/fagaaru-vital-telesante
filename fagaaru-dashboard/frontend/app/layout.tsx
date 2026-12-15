import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Fagaaru Dashboard - Ministère de la Santé',
  description: 'Dashboard de surveillance épidémiologique et de santé publique du Sénégal',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-50">
          {/* Header */}
          <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="container mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <Link href="/" className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-xl">F</span>
                    </div>
                    <div>
                      <h1 className="text-xl font-bold text-gray-900">Fagaaru Dashboard</h1>
                      <p className="text-xs text-gray-500">Ministère de la Santé du Sénégal</p>
                    </div>
                  </Link>
                </div>

                <nav className="flex items-center space-x-6">
                  <Link
                    href="/surveillance"
                    className="text-sm font-medium text-gray-700 hover:text-primary transition-colors"
                  >
                    Surveillance
                  </Link>
                  <Link
                    href="/analytics"
                    className="text-sm font-medium text-gray-700 hover:text-primary transition-colors"
                  >
                    Analytics
                  </Link>
                  <Link
                    href="/epidemics"
                    className="text-sm font-medium text-gray-700 hover:text-primary transition-colors"
                  >
                    Épidémies
                  </Link>
                  <Link
                    href="/prevention"
                    className="text-sm font-medium text-gray-700 hover:text-primary transition-colors"
                  >
                    Prévention
                  </Link>
                </nav>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="container mx-auto px-4 py-8">
            {children}
          </main>

          {/* Footer */}
          <footer className="bg-white border-t border-gray-200 mt-12">
            <div className="container mx-auto px-4 py-6">
              <p className="text-center text-sm text-gray-500">
                © 2025 Fagaaru Vital - Ministère de la Santé et de l'Hygiène Publique du Sénégal
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
