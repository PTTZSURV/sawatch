
export interface SurveyQuestion {
  surveyQuestion: string;
  surveyType: number;
  surveyAnswers: string[];
}

export interface Survey {
  surveyId: string;
  surveyCategory: string;
  surveyPaid: boolean;
  surveyAmount: number;
  surveyQuestions: SurveyQuestion[];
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
