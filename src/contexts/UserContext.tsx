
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
  const [isFirstLogin, setIsFirstLogin] = useState(false);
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
        // A user is only on their "first login" flow if the flag is explicitly true.
        // If it's null (never set) or false, they are not on their first login.
        setIsFirstLogin(storedFirstLogin === 'true');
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
    // Check if the user has ever logged in before by looking for any stored data.
    const hasBeenAuthenticatedBefore = localStorage.getItem('isAuthenticated') === 'true';

    if (!hasBeenAuthenticatedBefore) {
      // This is a brand new user, so it's their first login.
      setIsFirstLogin(true);
    } else {
      // This user has logged in before.
      setIsFirstLogin(false);
    }
    setIsAuthenticated(true);
  };

  const logout = () => {
    setIsAuthenticated(false);
    // Don't clear data on logout, just authentication status.
    if (typeof window !== 'undefined') {
        localStorage.setItem('isAuthenticated', 'false');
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
