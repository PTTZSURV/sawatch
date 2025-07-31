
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
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedBalance = localStorage.getItem('userBalance');
      const storedPoints = localStorage.getItem('userPoints');
      const storedPlan = localStorage.getItem('userPlan');
      const storedAuth = localStorage.getItem('isAuthenticated');
      const storedFirstLogin = localStorage.getItem('isFirstLogin');
      const storedWatchedSurveys = localStorage.getItem('watchedSurveyIds');

      if (storedAuth === 'true') {
        setIsAuthenticated(true);
        setBalance(storedBalance ? JSON.parse(storedBalance) : 0);
        setPoints(storedPoints ? JSON.parse(storedPoints) : 0);
        setPlan(storedPlan || 'Free Account');
        setIsFirstLogin(storedFirstLogin ? JSON.parse(storedFirstLogin) : false);
        setWatchedSurveyIds(storedWatchedSurveys ? JSON.parse(storedWatchedSurveys) : []);
      }
    } catch (error) {
      console.error("Failed to parse user data from localStorage", error);
      // Reset to default if data is corrupted
      logout();
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('userBalance', JSON.stringify(balance));
    }
  }, [balance, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('userPoints', JSON.stringify(points));
    }
  }, [points, isLoaded]);

  useEffect(() => {
     if (isLoaded) {
      localStorage.setItem('userPlan', plan);
    }
  }, [plan, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('isAuthenticated', JSON.stringify(isAuthenticated));
    }
  }, [isAuthenticated, isLoaded]);
  
  useEffect(() => {
    if (isLoaded) {
        localStorage.setItem('isFirstLogin', JSON.stringify(isFirstLogin));
    }
  }, [isFirstLogin, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('watchedSurveyIds', JSON.stringify(watchedSurveyIds));
    }
  }, [watchedSurveyIds, isLoaded]);


  const addBalance = (amount: number) => setBalance((prev) => prev + amount);
  const addPoints = (amount: number) => setPoints((prev) => prev + amount);
  const addWatchedSurvey = (surveyId: string) => setWatchedSurveyIds((prev) => [...new Set([...prev, surveyId])]);
  
  const login = () => {
    const storedAuth = localStorage.getItem('isAuthenticated');
    if (storedAuth === 'true') {
        // User is already logged in from a previous session
        const storedFirstLogin = localStorage.getItem('isFirstLogin');
        setIsFirstLogin(storedFirstLogin ? JSON.parse(storedFirstLogin) : false);
    } else {
        // This is a fresh login
        setIsFirstLogin(true);
    }
    setIsAuthenticated(true);
  };

  const logout = () => {
    setIsAuthenticated(false);
    setBalance(0);
    setPoints(0);
    setPlan('Free Account');
    setIsFirstLogin(true);
    setWatchedSurveyIds([]);
    // Clear all user data from storage on logout
    if (typeof window !== 'undefined') {
        localStorage.removeItem('userBalance');
        localStorage.removeItem('userPoints');
        localStorage.removeItem('userPlan');
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('isFirstLogin');
        localStorage.removeItem('watchedSurveyIds');
    }
  };
  const completeFirstLogin = () => setIsFirstLogin(false);
  const withdraw = (amount: number) => {
    setBalance((prev) => prev - amount);
    setPlan('Free Account');
    setWatchedSurveyIds([]); // Reset watched videos on withdrawal
  }

  const value = { balance, points, plan, watchedSurveyIds, addBalance, addPoints, addWatchedSurvey, setPlan, withdraw, isAuthenticated, login, logout, isFirstLogin, completeFirstLogin };

  return (
    <UserContext.Provider value={value}>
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
