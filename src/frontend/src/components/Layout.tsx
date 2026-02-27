import React from 'react';
import { Link, useRouterState, useNavigate } from '@tanstack/react-router';
import { BookOpen, ClipboardList, BarChart3, Heart, LogOut } from 'lucide-react';
import { useSimpleAuth } from '../hooks/useSimpleAuth';
import { Button } from '@/components/ui/button';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const { logout } = useSimpleAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate({ to: '/login' });
  };

  const navLinks = [
    { path: '/attendance-marking', label: 'Mark Attendance', icon: ClipboardList },
    { path: '/attendance-summary', label: 'Summary', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-app-bg">
      {/* Header */}
      <header className="relative overflow-hidden">
        {/* School Photo Banner */}
        <div className="relative h-40 md:h-52 w-full overflow-hidden">
          <img
            src="/assets/uploads/file_00000000cf14720998c8d4cdc7b4bfb9-1.png"
            alt="RAMCHAND NR PUBLIC SCHOOL Building"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60" />
          <div className="absolute bottom-0 left-0 right-0 pb-3 pt-8 px-4 flex flex-col items-center justify-end bg-gradient-to-t from-black/70 to-transparent">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="w-6 h-6 md:w-8 md:h-8 text-school-amber drop-shadow" />
              <h1 className="text-lg md:text-2xl lg:text-3xl font-extrabold tracking-wide text-white drop-shadow-lg text-center uppercase">
                RAMCHAND NR PUBLIC SCHOOL
              </h1>
              <BookOpen className="w-6 h-6 md:w-8 md:h-8 text-school-amber drop-shadow" />
            </div>
            <div className="flex items-center gap-3">
              <span className="bg-school-amber text-white text-xs md:text-sm font-bold px-3 py-0.5 rounded-full shadow">
                Class 11th Non-NEET
              </span>
              <span className="bg-white/20 text-white text-xs md:text-sm font-semibold px-3 py-0.5 rounded-full backdrop-blur-sm">
                Academic Year 2026–2027
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Bar */}
        <nav className="bg-gradient-to-r from-school-teal via-school-violet to-school-blue shadow-lg">
          <div className="max-w-6xl mx-auto px-4 py-2 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1 md:gap-2">
              {navLinks.map(({ path, label, icon: Icon }) => {
                const isActive = currentPath === path || (currentPath === '/' && path === '/attendance-marking');
                return (
                  <Link
                    key={path}
                    to={path}
                    className={`flex items-center gap-1.5 px-3 md:px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-white text-school-teal shadow-md scale-105'
                        : 'text-white/80 hover:bg-white/20 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{label}</span>
                  </Link>
                );
              })}
            </div>
            <Button
              type="button"
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="flex items-center gap-1.5 border-white/50 text-white hover:bg-red-500/20 hover:border-white font-semibold rounded-lg transition-all bg-transparent"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-4 mt-auto">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-500">
          <p className="font-medium text-school-teal">
            © {new Date().getFullYear()} RAMCHAND NR PUBLIC SCHOOL — Class 11th Non-NEET
          </p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-school-coral fill-school-coral" /> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'ramchanda-attendance')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-school-violet font-semibold hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
