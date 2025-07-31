
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User, defaultUsers, Referral } from '@/lib/types';


interface UserContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  signup: (name: string, email: string, referralCode?: string) => Promise<boolean>;
  isFirstLogin: boolean;
  completeFirstLogin: () => void;
  addBalance: (amount: number) => void;
  addPoints: (amount: number) => void;
  addWatchedSurvey: (surveyId: string) => void;
  setPlan: (plan: string) => void;
  withdraw: (amount: number) => void;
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
        const tempUsers = JSON.parse(localStorage.getItem('temp_users') || '[]');
        return [...data.users, ...tempUsers];
    } catch (error) {
        console.error("Error fetching or parsing users.json:", error);
        return defaultUsers;
    }
};

// In a real app, you would have an API endpoint to save users.
// We simulate it here by reminding that this is a prototype limitation.
const saveUser = async (userToSave: User) => {
    console.log("Simulating user save. In a real app, this would be an API call.");
    
    // In a real production environment, you would POST this to a backend.
    // For this prototype, we can't write to the filesystem, but we can update our mock "database" in localStorage.
    const tempUsers = JSON.parse(localStorage.getItem('temp_users') || '[]') as User[];
    const userIndex = tempUsers.findIndex(u => u.id === userToSave.id);

    if (userIndex !== -1) {
        tempUsers[userIndex] = userToSave;
    } else {
        // This case is unlikely if the user exists but good to have
        tempUsers.push(userToSave);
    }
    localStorage.setItem('temp_users', JSON.stringify(tempUsers));
    console.log("Updated Temp Users in localStorage:", tempUsers);
};


export const UserProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isFirstLogin, setIsFirstLogin] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const storedUserId = localStorage.getItem('loggedInUserId');
                if (storedUserId) {
                    const users = await fetchUsers();
                    const loggedInUser = users.find(u => u.id === storedUserId);
                    if (loggedInUser) {
                        setUser(loggedInUser);
                        setIsAuthenticated(true);
                        setIsFirstLogin(loggedInUser.isFirstLogin);
                    } else {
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
    }, []);

    const updateUserStateAndStorage = (updatedUser: User) => {
        setUser(updatedUser);
        saveUser(updatedUser);
    }

    const login = async (email: string) => {
        const users = await fetchUsers();
        const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (existingUser) {
            setUser(existingUser);
            setIsAuthenticated(true);
            setIsFirstLogin(existingUser.isFirstLogin);
            localStorage.setItem('loggedInUserId', existingUser.id);
            return true;
        }
        return false;
    };

    const signup = async (name: string, email: string, referralCode?: string) => {
        const users = await fetchUsers();
        const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (existingUser) {
            return login(email);
        }
        
        const generateReferralCode = (name: string) => {
            const namePart = name.split(' ')[0].toUpperCase().substring(0, 4);
            const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
            return `${namePart}${randomPart}`;
        }

        const newUser: User = {
            id: `user_${Date.now()}`,
            name,
            email,
            balance: 0,
            points: 0,
            plan: 'Free Account',
            watchedSurveyIds: [],
            isFirstLogin: true,
            referralCode: generateReferralCode(name),
            referralEarnings: 0,
            referrals: [],
        };
        
        let allUsers = [...users];

        if (referralCode) {
            const referrerIndex = allUsers.findIndex(u => u.referralCode.toLowerCase() === referralCode.toLowerCase());
            if (referrerIndex > -1) {
                const referrer = allUsers[referrerIndex];
                newUser.referredByCode = referrer.referralCode;
                
                const referralBonus = 30;
                referrer.balance += referralBonus;
                referrer.referralEarnings += referralBonus;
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
            }
        }
        
        setUser(newUser);
        setIsAuthenticated(true);
        setIsFirstLogin(true);
        localStorage.setItem('loggedInUserId', newUser.id);
        
        const tempUsers = JSON.parse(localStorage.getItem('temp_users') || '[]');
        tempUsers.push(newUser);
        localStorage.setItem('temp_users', JSON.stringify(tempUsers));


        return true;
    };


    const logout = () => {
        setUser(null);
        setIsAuthenticated(false);
        setIsFirstLogin(false);
        if (typeof window !== 'undefined') {
            localStorage.removeItem('loggedInUserId');
        }
    };

    const completeFirstLogin = () => {
      if(!user) return;
      
      const updatedUser = { ...user, isFirstLogin: false };
      updateUserStateAndStorage(updatedUser);
      setIsFirstLogin(false);
    };

    const updateUser = (updatedFields: Partial<User>) => {
        if (!user) return;
        const updatedUser = { ...user, ...updatedFields };
        updateUserStateAndStorage(updatedUser);
    }

    const addBalance = (amount: number) => updateUser({ balance: (user?.balance || 0) + amount });
    const addPoints = (amount: number) => updateUser({ points: (user?.points || 0) + amount });
    
    const addWatchedSurvey = (surveyId: string) => {
        if (user && user.watchedSurveyIds) {
            const newWatchedIds = [...new Set([...user.watchedSurveyIds, surveyId])];
            updateUser({ watchedSurveyIds: newWatchedIds });
        } else if (user) {
            updateUser({ watchedSurveyIds: [surveyId] });
        }
    };

    const setPlan = (plan: string) => updateUser({ plan });

    const withdraw = (amount: number) => {
        if (user) {
            updateUser({
                balance: user.balance - amount,
                plan: 'Free Account',
                watchedSurveyIds: [], // Reset watched videos on withdrawal
            });
        }
    };

    const value = {
        user,
        isAuthenticated,
        login,
        logout,
        signup,
        isFirstLogin,
        completeFirstLogin,
        addBalance,
        addPoints,
        addWatchedSurvey,
        setPlan,
        withdraw,
    };

    if (!isLoaded) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-background">
                <p>Loading...</p>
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
    // We create a proxy to add balance, points etc. directly for convenience
    return new Proxy(context, {
      get(target, prop) {
        if (target.user && prop in target.user) {
          return target.user[prop as keyof User];
        }
        return target[prop as keyof UserContextType];
      }
    }) as UserContextType & Omit<User, 'id'>;
};
