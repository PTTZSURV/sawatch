

export interface Survey {
  surveyId: string;
  surveyCategory: string;
  surveyPaid: boolean;
  surveyAmount: number;
  surveyVideoUrl: string;
}

export interface Plan {
  planName: string;
  dailySurvey: number;
  minimumWithdrawal: number;
  earningPerSurvey: string;
  price: string;
}

export interface Referral {
    id: string; // Document ID from Firestore
    referredUserId: string;
    referredUserName: string;
    date: string; // ISO date string
    amount: number;
}

export interface MpesaDetails {
    tillName: string;
    tillNumber: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  balance: number;
  points: number;
  plan: string;
  watchedSurveyIds: string[];
  isFirstLogin: boolean;
  isPhoneVerified: boolean;
  referralCode: string;
  referredByCode?: string;
  referralEarnings: number;
  todaysEarnings?: number;
  lastLoginDate?: string;
  whatsappInviteCount: number;
  referrals?: Referral[];
}
