
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';

type Country = 'KE' | 'UG';
type Currency = 'KES' | 'UGX';

interface CurrencyContextType {
    country: Country;
    setCountry: (country: Country) => void;
    currency: Currency;
    rate: number;
    format: (amount: number, from: Currency) => string;
    isCurrencyLoading: boolean;
}

const KES_TO_UGX_RATE = 28;

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
    const [country, setCountryState] = useState<Country>('KE');
    const [currency, setCurrency] = useState<Currency>('KES');
    const [rate, setRate] = useState(1);
    const [isCurrencyLoading, setIsCurrencyLoading] = useState(true);

    useEffect(() => {
        const storedCountry = localStorage.getItem('userCountry') as Country | null;

        if (storedCountry) {
            setCountryState(storedCountry);
            setIsCurrencyLoading(false);
        } else {
            fetch('https://ipapi.co/json/')
                .then(res => res.json())
                .then(data => {
                    const detectedCountry = data.country_code as Country;
                    if (detectedCountry === 'UG') {
                        setCountryState('UG');
                    } else {
                        setCountryState('KE'); // Default to Kenya
                    }
                })
                .catch(() => {
                    setCountryState('KE'); // Default on error
                })
                .finally(() => {
                    setIsCurrencyLoading(false);
                });
        }
    }, []);

    const setCountry = (newCountry: Country) => {
        setCountryState(newCountry);
        localStorage.setItem('userCountry', newCountry);
    };

    useEffect(() => {
        if (country === 'UG') {
            setCurrency('UGX');
            setRate(KES_TO_UGX_RATE);
        } else {
            setCurrency('KES');
            setRate(1);
        }
    }, [country]);

    const format = useCallback((amount: number, from: 'KES' | 'UGX' = 'KES') => {
        if (from === 'KES') {
            const convertedAmount = amount * rate;
            const prefix = currency === 'KES' ? 'Kshs' : 'UGX';
            return `${prefix} ${convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        } else { // from UGX
            const convertedAmount = amount / rate;
             const prefix = currency === 'KES' ? 'Kshs' : 'UGX';
            return `${prefix} ${convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        }
    }, [currency, rate]);

    const value = {
        country,
        setCountry,
        currency,
        rate,
        format,
        isCurrencyLoading,
    };

    return (
        <CurrencyContext.Provider value={value}>
            {children}
        </CurrencyContext.Provider>
    );
};

export const useCurrency = () => {
    const context = useContext(CurrencyContext);
    if (context === undefined) {
        throw new Error('useCurrency must be used within a CurrencyProvider');
    }
    return context;
};
