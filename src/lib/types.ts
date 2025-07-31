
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
