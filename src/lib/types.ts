

export interface AdConfig {
    enabled: boolean;
    url: string;
    imageUrl: string;
}

export interface NativeAdConfig extends AdConfig {
    headline: string;
    body: string;
    cta: string;
}

export interface InterstitialAdConfig extends AdConfig {
    countdown?: number; // seconds before the close button is enabled
}

export interface SurveyAds {
    native?: NativeAdConfig;
    banner?: AdConfig;
    interstitial?: InterstitialAdConfig;
}

export interface Survey {
  surveyId: string;
  surveyCategory: string;
  surveyPaid: boolean;
  surveyAmount: number;
  surveyVideoUrl: string;
  ads?: SurveyAds;
}

export interface Plan {
  planName: string;
  dailySurvey: number;
  minimumWithdrawal: number;
  earningPerSurvey: string;
  price: string;
}

export interface Referral {
    referredUserId: string;
    referredUserName: string;
    date: string;
    amount: number;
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
  referralCode: string;
  referredByCode?: string;
  referralEarnings: number;
  referrals: Referral[];
  todaysEarnings?: number;
  lastLoginDate?: string;
}

// Default user data in case the fetch fails.
export const defaultUsers: User[] = [
    {
        id: 'default_user_1',
        name: "John Kamau",
        email: "john.kamau@example.com",
        balance: 1250.50,
        points: 500,
        plan: 'Business Basic',
        watchedSurveyIds: ['1'],
        isFirstLogin: false,
        referralCode: 'JOHN123',
        referralEarnings: 30,
        referrals: [
          {
            "referredUserId": "user_12345",
            "referredUserName": "Test User",
            "date": "2024-07-29T10:00:00.000Z",
            "amount": 30
          }
        ],
        todaysEarnings: 50,
        lastLoginDate: new Date().toISOString().split('T')[0],
    }
];

    
