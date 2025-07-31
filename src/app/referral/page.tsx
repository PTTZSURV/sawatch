
'use client';

import { useRouter } from 'next/navigation';

// This page is no longer needed as the referral code is entered during signup.
// It will be removed in a future update, for now it just redirects.
export default function ReferralPage() {
  const router = useRouter();
  
  if (typeof window !== 'undefined') {
    router.push('/spin');
  }

  return null;
}
