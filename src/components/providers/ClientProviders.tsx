'use client';

import { ReferralPrompt } from '@/components/refer/ReferralPrompt';
import { ReactNode, Suspense } from 'react';
import { ReferralCapture } from '@/components/refer/ReferralCapture';
import { SignInOnLanding } from '@/components/auth/SignInOnLanding';
import { AuthProvider } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ChatProvider } from '@/contexts/ChatContext';
import { RatesProvider } from '@/contexts/RatesContext';
import type { Rates } from '@/lib/dailyRates';

// Ensure Amplify is configured
import '@/lib/amplify';

export function ClientProviders({ children, rates }: { children: ReactNode; rates: Rates | null }) {
  return (
    <LanguageProvider>
      <RatesProvider rates={rates}>
      <AuthProvider>
        <ChatProvider>{children}<ReferralPrompt /><Suspense fallback={null}><ReferralCapture /><SignInOnLanding /></Suspense></ChatProvider>
      </AuthProvider>
      </RatesProvider>
    </LanguageProvider>
  );
}
