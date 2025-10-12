

'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { User, defaultUsers, Referral } from '@/lib/types';
import { Loader2 } from 'lucide-react';


interface UserContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoaded: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  signup: (name: string, email: string, referralCode?: string) => Promise<boolean>;
  isFirstLogin: boolean;
  completeFirstLogin: () => void;
  verifyPhone: () => void;
  isPhoneVerified: boolean;
  addBalance: (amount: number) => void;
  addPoints: (amount: number) => void;
  addWatchedSurvey: (surveyId: string) => void;
  setPlan: (plan: string) => void;
  withdraw: (amount: number) => void;
  withdrawReferrals: () => void;
  redeemPoints: () => void;
  balance: number | undefined;
  points: number | undefined;
  plan: string | undefined;
  watchedSurveyIds: string[] | undefined;
  referralCode: string | undefined;
  referralEarnings: number | undefined;
  referrals: Referral[] | undefined;
  todaysEarnings: number | undefined;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

// In a real app, this would be an API call to a proper database.
const fetchUsers = async (): Promise<User[]> => {
    try {
        const res = await fetch('/data/users.json');
        if (!res.ok) {
            console.error("Could not fetch users, using default.");
            return defaultUsers;
        }
        const data = await res.json();
        const tempUsers = JSON.parse(localStorage.getItem('temp_users') || '[]') as User[];

        // Combine and remove duplicates, giving precedence to tempUsers
        const combined = [...tempUsers, ...data.users];
        const uniqueUsers = combined.filter((user, index, self) =>
            index === self.findIndex((u) => u.id === user.id)
        );
        return uniqueUsers;
    } catch (error) {
        console.error("Error fetching or parsing users.json:", error);
        return defaultUsers;
    }
};

// In a real app, you would have an API endpoint to save users.
const saveUser = (userToSave: User) => {
    console.log("Simulating user save for:", userToSave.id);
    const tempUsers = JSON.parse(localStorage.getItem('temp_users') || '[]') as User[];
    const userIndex = tempUsers.findIndex(u => u.id === userToSave.id);

    if (userIndex !== -1) {
        tempUsers[userIndex] = userToSave;
    } else {
        tempUsers.push(userToSave);
    }
    localStorage.setItem('temp_users', JSON.stringify(tempUsers));
};


export const UserProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isFirstLogin, setIsFirstLogin] = useState(false);
    const [isPhoneVerified, setIsPhoneVerified] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);

    const logout = useCallback(() => {
        setUser(null);
        setIsAuthenticated(false);
        setIsFirstLogin(false);
        setIsPhoneVerified(false);
        if (typeof window !== 'undefined') {
            localStorage.removeItem('loggedInUserId');
            localStorage.removeItem('temp_users');
            localStorage.removeItem('usedMpesaCodes');
            localStorage.removeItem('dailySurveys');
        }
    }, []);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const storedUserId = localStorage.getItem('loggedInUserId');
                if (storedUserId) {
                    const users = await fetchUsers();
                    let loggedInUser = users.find(u => u.id === storedUserId);
                    if (loggedInUser) {
                        const today = new Date().toISOString().split('T')[0];
                        // Reset today's earnings if it's a new day
                        if (loggedInUser.lastLoginDate !== today) {
                            loggedInUser = {
                                ...loggedInUser,
                                todaysEarnings: 0,
                                lastLoginDate: today,
                            };
                            saveUser(loggedInUser);
                        }
                        setUser(loggedInUser);
                        setIsAuthenticated(true);
                        setIsFirstLogin(loggedInUser.isFirstLogin);
                        setIsPhoneVerified(loggedInUser.isPhoneVerified);
                    } else {
                        // User ID was stored but user not found, clear session
                        logout();
                    }
                }
            } catch (error)
                {
                console.error("Failed to load user data:", error);
                logout();
            } finally {
                setIsLoaded(true);
            }
        };

        loadUser();
    }, [logout]);


    const updateUserAndState = (updatedUser: User | null) => {
        setUser(updatedUser);
        if (updatedUser) {
            saveUser(updatedUser);
        }
    }

    const login = async (email: string) => {
        const users = await fetchUsers();
        let existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (existingUser) {
            const today = new Date().toISOString().split('T')[0];
            if (existingUser.lastLoginDate !== today) {
                 existingUser = {
                    ...existingUser,
                    todaysEarnings: 0,
                    lastLoginDate: today
                };
                saveUser(existingUser);
            }
            setUser(existingUser);
            setIsAuthenticated(true);
            setIsFirstLogin(existingUser.isFirstLogin);
            setIsPhoneVerified(existingUser.isPhoneVerified);
            localStorage.setItem('loggedInUserId', existingUser.id);
            return true;
        }
        return false;
    };

    const signup = async (name: string, email: string, referralCode?: string) => {
        const allUsers = await fetchUsers();
        const existingUser = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    
        if (existingUser) {
            return login(email);
        }
    
        const generateReferralCode = (name: string) => {
            const namePart = name.split(' ')[0].toUpperCase().substring(0, 4);
            const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
            return `${namePart}${randomPart}`;
        };
    
        const newUser: User = {
            id: `user_${Date.now()}`,
            name,
            email,
            balance: 0,
            points: 0,
            plan: 'Free Account',
            watchedSurveyIds: [],
            isFirstLogin: true,
            isPhoneVerified: false,
            referralCode: generateReferralCode(name),
            referralEarnings: 0,
            referrals: [],
            todaysEarnings: 0,
            lastLoginDate: new Date().toISOString().split('T')[0],
        };
    
        if (referralCode) {
            const referrerIndex = allUsers.findIndex(u => u.referralCode && u.referralCode.toLowerCase() === referralCode.toLowerCase());
            if (referrerIndex !== -1) {
                const referrer = { ...allUsers[referrerIndex] }; // Create a copy to modify
                newUser.referredByCode = referrer.referralCode;
    
                const referralBonus = 30;
                referrer.referralEarnings = (referrer.referralEarnings || 0) + referralBonus;
                
                const newReferral: Referral = {
                    referredUserId: newUser.id,
                    referredUserName: newUser.name,
                    date: new Date().toISOString(),
                    amount: referralBonus,
                };

                if (!referrer.referrals) {
                    referrer.referrals = [];
                }
                referrer.referrals.push(newReferral);
                
                saveUser(referrer);
                allUsers[referrerIndex] = referrer; // Update the user in the local list

                // If the referrer is the currently logged-in user, update their state
                if (user && user.id === referrer.id) {
                    setUser(referrer);
                }
            }
        }
    
        updateUserAndState(newUser);
        setIsAuthenticated(true);
        setIsFirstLogin(true);
        setIsPhoneVerified(false);
        localStorage.setItem('loggedInUserId', newUser.id);
    
        return true;
    };

    const completeFirstLogin = () => {
      if(!user) return;
      const updatedUser = { ...user, isFirstLogin: false };
      updateUserAndState(updatedUser);
      setIsFirstLogin(false);
    };

    const verifyPhone = () => {
      if(!user) return;
      const updatedUser = { ...user, isPhoneVerified: true };
      updateUserAndState(updatedUser);
      setIsPhoneVerified(true);
    };

    const addBalance = useCallback((amount: number) => {
        setUser(currentUser => {
            if (!currentUser) return null;
            const updatedUser = { 
                ...currentUser, 
                balance: currentUser.balance + amount,
                todaysEarnings: (currentUser.todaysEarnings || 0) + amount,
            };
            saveUser(updatedUser);
            return updatedUser;
        });
    }, []);
    
    const addPoints = useCallback((amount: number) => {
        setUser(currentUser => {
            if (!currentUser) return null;
            const updatedUser = { ...currentUser, points: currentUser.points + amount };
            saveUser(updatedUser);
            return updatedUser;
        });
    }, []);
    
    const addWatchedSurvey = useCallback((surveyId: string) => {
        setUser(currentUser => {
            if (!currentUser) return null;
            const newWatchedIds = [...new Set([...(currentUser.watchedSurveyIds || []), surveyId])];
            const updatedUser = { ...currentUser, watchedSurveyIds: newWatchedIds };
            saveUser(updatedUser);
            return updatedUser;
        });
    }, []);

    const setPlan = useCallback((plan: string) => {
        setUser(currentUser => {
            if (!currentUser) return null;
            const updatedUser = { ...currentUser, plan };
            saveUser(updatedUser);
            return updatedUser;
        });
    }, []);

    const withdraw = useCallback((amount: number) => {
        setUser(currentUser => {
            if (currentUser && currentUser.balance >= amount) {
                const updatedUser = {
                    ...currentUser,
                    balance: currentUser.balance - amount,
                    plan: 'Free Account',
                    watchedSurveyIds: [], // Reset watched videos on withdrawal
                };
                saveUser(updatedUser);
                return updatedUser;
            }
            return currentUser;
        });
    }, []);

    const withdrawReferrals = useCallback(() => {
        setUser(currentUser => {
            if (currentUser && currentUser.referralEarnings && currentUser.referralEarnings > 0) {
                const referralAmount = currentUser.referralEarnings;
                const updatedUser = {
                    ...currentUser,
                    balance: currentUser.balance + referralAmount,
                    referralEarnings: 0,
                };
                saveUser(updatedUser);
                return updatedUser;
            }
            return currentUser;
        });
    }, []);

    const redeemPoints = useCallback(() => {
        setUser(currentUser => {
            if (currentUser && currentUser.points > 0) {
                const updatedUser = {
                    ...currentUser,
                    balance: currentUser.balance + currentUser.points,
                    points: 0,
                };
                saveUser(updatedUser);
                return updatedUser;
            }
            return currentUser;
        });
    }, []);

    const value: UserContextType = {
        user,
        isAuthenticated,
        isLoaded,
        login,
        logout,
        signup,
        isFirstLogin,
        completeFirstLogin,
        verifyPhone,
        isPhoneVerified,
        addBalance,
        addPoints,
        addWatchedSurvey,
        setPlan,
        withdraw,
        withdrawReferrals,
        redeemPoints,
        balance: user?.balance,
        points: user?.points,
        plan: user?.plan,
        watchedSurveyIds: user?.watchedSurveyIds,
        referralCode: user?.referralCode,
        referralEarnings: user?.referralEarnings,
        referrals: user?.referrals,
        todaysEarnings: user?.todaysEarnings,
    };

    if (!isLoaded) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-background">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }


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
