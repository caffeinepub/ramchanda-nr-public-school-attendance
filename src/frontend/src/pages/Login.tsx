import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useSimpleAuth } from '../hooks/useSimpleAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BookOpen, LogIn, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function Login() {
  const { login } = useSimpleAuth();
  const navigate = useNavigate();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    await new Promise((r) => setTimeout(r, 400));

    const success = login(userId.trim(), password);
    if (success) {
      navigate({ to: '/attendance-marking' });
    } else {
      setError('Invalid User ID or Password. Please try again.');
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-app-bg">
      {/* Header Banner */}
      <header className="relative overflow-hidden">
        <div className="relative w-full overflow-hidden">
          {/* School Photo */}
          <div className="relative h-48 md:h-64 w-full overflow-hidden">
            <img
              src="/assets/uploads/file_00000000cf14720998c8d4cdc7b4bfb9-1.png"
              alt="RAMCHAND NR PUBLIC SCHOOL Building"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60" />
          </div>
          {/* School Name Overlay */}
          <div className="absolute bottom-0 left-0 right-0 pb-4 pt-8 px-4 flex flex-col items-center justify-end bg-gradient-to-t from-black/70 to-transparent">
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
      </header>

      {/* Login Form */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Card Header */}
            <div className="bg-gradient-to-r from-school-teal to-school-violet px-8 py-6 text-center">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
                <LogIn className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-extrabold text-white">Teacher Login</h2>
              <p className="text-white/80 text-sm mt-1">Attendance Management System</p>
            </div>

            {/* Card Body */}
            <form onSubmit={handleSubmit} className="px-8 py-7 space-y-5">
              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="userId" className="text-gray-700 font-semibold text-sm">
                  User ID
                </Label>
                <Input
                  id="userId"
                  type="text"
                  placeholder="Enter your User ID"
                  value={userId}
                  onChange={(e) => {
                    setUserId(e.target.value);
                    setError('');
                  }}
                  required
                  autoComplete="username"
                  className="border-gray-300 focus:border-school-teal focus:ring-school-teal/20 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-gray-700 font-semibold text-sm">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your Password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    required
                    autoComplete="current-password"
                    className="border-gray-300 focus:border-school-teal focus:ring-school-teal/20 rounded-lg pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading || !userId || !password}
                className="w-full bg-gradient-to-r from-school-teal to-school-violet hover:opacity-90 text-white font-bold py-2.5 rounded-xl shadow-md transition-all mt-2"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true"><title>Loading</title>
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Logging in...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <LogIn className="w-4 h-4" />
                    Login
                  </span>
                )}
              </Button>
            </form>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-4">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-500">
          <p className="font-medium text-school-teal">
            © {new Date().getFullYear()} RAMCHAND NR PUBLIC SCHOOL — Class 11th Non-NEET
          </p>
          <p className="flex items-center gap-1">
            Built with ❤️ using{' '}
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
