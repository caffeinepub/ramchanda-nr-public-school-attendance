import React from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useUserProfile';
import ProfileSetup from './ProfileSetup';
import { Button } from '@/components/ui/button';
import { LogIn, Loader2, School } from 'lucide-react';

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const { login, loginStatus, identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <Loader2 className="w-10 h-10 animate-spin text-school-teal mx-auto" />
          <p className="text-gray-500 font-medium">Initializing...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-6 max-w-md mx-auto px-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-school-teal via-school-violet to-school-coral flex items-center justify-center mx-auto shadow-lg">
            <School className="w-14 h-14 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-school-teal mb-2">
              Teacher Login Required
            </h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Please log in to access the attendance management system for{' '}
              <span className="font-semibold text-school-violet">Class 11th Non-NEET</span>.
            </p>
          </div>
          <Button
            onClick={login}
            disabled={isLoggingIn}
            size="lg"
            className="bg-gradient-to-r from-school-teal to-school-violet hover:opacity-90 text-white font-bold px-8 py-3 rounded-xl shadow-md transition-all"
          >
            {isLoggingIn ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Logging in...</>
            ) : (
              <><LogIn className="w-5 h-5 mr-2" /> Login as Teacher</>
            )}
          </Button>
        </div>
      </div>
    );
  }

  if (profileLoading && !isFetched) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <Loader2 className="w-10 h-10 animate-spin text-school-teal mx-auto" />
          <p className="text-gray-500 font-medium">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {showProfileSetup && <ProfileSetup open={showProfileSetup} />}
      {children}
    </>
  );
}
