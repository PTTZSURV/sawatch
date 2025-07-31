
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface UserContextType {
  balance: number;
  points: number;
  plan: string;
  watchedSurveyIds: string[];
  addBalance: (amount: number) => void;
  addPoints: (amount: number) => void;
  addWatchedSurvey: (surveyId: string) => void;
  setPlan: (plan: string) => void;
  withdraw: (amount: number) => void;
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
  isFirstLogin: boolean;
  completeFirstLogin: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [balance, setBalance] = useState(0);
  const [points, setPoints] = useState(0);
  const [plan, setPlan] = useState('Free Account');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isFirstLogin, setIsFirstLogin] = useState(true);
  const [watchedSurveyIds, setWatchedSurveyIds] = useState<string[]>([]);

  const addBalance = (amount: number) => setBalance((prev) => prev + amount);
  const addPoints = (amount: number) => setPoints((prev) => prev + amount);
  const addWatchedSurvey = (surveyId: string) => setWatchedSurveyIds((prev) => [...prev, surveyId]);
  
  const login = () => setIsAuthenticated(true);
  const logout = () => {
    setIsAuthenticated(false);
    // Potentially reset state on logout
    setBalance(0);
    setPoints(0);
    setPlan('Free Account');
    setIsFirstLogin(true);
    setWatchedSurveyIds([]);
  };
  const completeFirstLogin = () => setIsFirstLogin(false);
  const withdraw = (amount: number) => {
    setBalance((prev) => prev - amount);
    setPlan('Free Account');
    setWatchedSurveyIds([]); // Reset watched videos on withdrawal
  }

  return (
    <UserContext.Provider value={{ balance, points, plan, watchedSurveyIds, addBalance, addPoints, addWatchedSurvey, setPlan, withdraw, isAuthenticated, login, logout, isFirstLogin, completeFirstLogin }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
