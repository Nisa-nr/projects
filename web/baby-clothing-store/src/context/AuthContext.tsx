import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';

interface AuthContextType {
  user: UserProfile;
  isLoggedIn: boolean;
  isAuthModalOpen: boolean;
  authModalTab: 'login' | 'register';
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  login: (email: string, phone?: string) => Promise<boolean>;
  register: (profileData: Omit<UserProfile, 'isLoggedIn'>) => Promise<boolean>;
  updateProfile: (updatedData: Partial<UserProfile>) => void;
  logout: () => void;
}

const STORAGE_KEY = 'cheribebe_user_profile';

const DEFAULT_PROFILE: UserProfile = {
  fullName: '',
  phone: '',
  email: '',
  address: '',
  district: '',
  city: '',
  postalCode: '',
  orderNotes: '',
  isLoggedIn: false,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to parse user profile', e);
    }
    return DEFAULT_PROFILE;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save user profile', e);
    }
  }, [user]);

  const openAuthModal = (tab: 'login' | 'register' = 'login') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const login = async (email: string, phone?: string): Promise<boolean> => {
    // Daha önce kayıtlı bilgi varsa onu kullanıyoruz, yoksa örnek bilgilerle oturum açılıyor
    setUser((prev) => ({
      ...prev,
      email: email || prev.email || 'musteri@cheribebe.com',
      fullName: prev.fullName || 'Ayşe Yılmaz',
      phone: phone || prev.phone || '0555 123 4567',
      city: prev.city || 'İstanbul',
      district: prev.district || 'Kadıköy',
      address: prev.address || 'Moda Cad. No: 42 Daire: 5',
      isLoggedIn: true,
    }));
    setIsAuthModalOpen(false);
    return true;
  };

  const register = async (profileData: Omit<UserProfile, 'isLoggedIn'>): Promise<boolean> => {
    setUser({
      ...profileData,
      isLoggedIn: true,
    });
    setIsAuthModalOpen(false);
    return true;
  };

  const updateProfile = (updatedData: Partial<UserProfile>) => {
    setUser((prev) => ({
      ...prev,
      ...updatedData,
    }));
  };

  const logout = () => {
    setUser((prev) => ({
      ...prev,
      isLoggedIn: false,
    }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: user.isLoggedIn,
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
