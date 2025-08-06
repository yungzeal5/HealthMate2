import React, { createContext, ReactNode, useContext, useState, useEffect, useCallback } from "react";
import { getCurrentUser } from "./appwrite"; 
import { useAppwrite } from "./useAppwrite"; 
import { setI18nConfig, i1n, changeLanguage } from "./localization"; 

interface GlobalContextType {
  isLoggedin: boolean;
  user: User | null;
  isLoading: boolean;
  refetch: () => void;
  appLanguage: string;
  setAppLanguage: (lang: string) => void;
}

interface User {
  $id: string;
  name: string;
  email: string;
  avatar: string;
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

interface GlobalProviderProps {
  children: ReactNode;
}

export const GlobalProvider = ({ children }: GlobalProviderProps) => {
  const {
    data: user,
    loading: isLoading,
    refetch,
  } = useAppwrite({
    fn: getCurrentUser,
    suppressErrors: true,
  });

  
 
  const [appLanguage, setAppLanguageState] = useState<string>(i1n.locale);

 
  const isLoggedin = !!user;

 
  const setAppLanguage = useCallback(async (lang: string) => {
    try {
      await changeLanguage(lang);
      setAppLanguageState(lang);
    } catch (error) {
      console.error("Failed to set app language in GlobalProvider:", error);
    
    }
  }, []);

  
  useEffect(() => {
    const initializeLanguage = async () => {
      try {
        const initialLocale = await setI18nConfig();
        setAppLanguageState(initialLocale);
      } catch (error) {
        console.error("Error initializing i18n config:", error);
       
        setAppLanguageState(i1n.defaultLocale);
      }
    };

    initializeLanguage();
  }, []);

  return (
    <GlobalContext.Provider
      value={{
        isLoggedin,
        user: user as User | null,
        isLoading,
        refetch,
        appLanguage,
        setAppLanguage, 
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobalContext = (): GlobalContextType => {
  const context = useContext(GlobalContext);
  if (!context)
    throw new Error("useGlobalContext must be used within a GlobalProvider");

  return context;
};

export default GlobalProvider;
