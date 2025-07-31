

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
  monthlyIncome: number;
  dailyIncome: number;
  minimumWithdrawal: number;
  earningPerSurvey: string;
  price: string;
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
    }
];
