import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, UserRole } from '../types';
import { db } from '../services/db';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string, name: string, company?: string) => Promise<void>;
  socialLogin: (provider: 'google' | 'github') => Promise<void>;
  logout: () => void;
  sendOtp: (contact: string, method: 'email' | 'phone') => Promise<boolean>;
  verifyOtp: (contact: string, code: string) => Promise<boolean>;
  updateProfile: (name: string, company: string, role?: UserRole) => Promise<void>;
  resetPassword: (email: string, newPassword: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [otpSession, setOtpSession] = useState<{contact: string, code: string} | null>(null);
  
  const navigate = useNavigate();
  const location = useLocation();

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
        const storedEmail = localStorage.getItem('subpulse_user_email');
        if (storedEmail) {
            try {
                const dbUser = await db.getUser(storedEmail);
                if (dbUser) {
                    setUser(dbUser);
                    setIsAuthenticated(true);
                    if (location.pathname === '/login' || location.pathname === '/signup' || location.pathname === '/forgot-password') {
                        navigate('/');
                    }
                }
            } catch (e) {
                console.error("Failed to restore session", e);
            }
        } else {
            const publicPaths = ['/login', '/signup', '/forgot-password'];
            if (!publicPaths.includes(location.pathname)) {
                navigate('/login');
            }
        }
    }
    checkSession();
  }, [location.pathname, navigate]);

  const login = async (email: string, name: string, company?: string) => {
    const existingUser = await db.getUser(email);
    
    const userData: User = { 
        id: existingUser?.id || Math.random().toString(36).substr(2, 9),
        email, 
        name, 
        company: company || existingUser?.company,
        phone: existingUser?.phone,
        provider: existingUser?.provider || 'email',
        role: existingUser?.role || 'admin', // Default to admin for new users for UX, can be 'viewer'
        createdAt: existingUser?.createdAt || new Date().toISOString()
    };
    
    await db.saveUser(userData);
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('subpulse_user_email', email);
    navigate('/');
  };

  const socialLogin = async (provider: 'google' | 'github') => {
    // Simulate API delay for OAuth handshake
    await new Promise(resolve => setTimeout(resolve, 1500));

    const email = provider === 'google' ? 'alex.chen@gmail.com' : 'dev@github.com';
    const existingUser = await db.getUser(email);

    let userData: User;
    if (existingUser) {
        userData = existingUser;
    } else if (provider === 'google') {
        userData = {
            id: 'google_123',
            name: 'Alex Chen',
            email: 'alex.chen@gmail.com',
            company: 'Google Inc',
            provider: 'google',
            role: 'admin',
            createdAt: new Date().toISOString()
        };
    } else {
        userData = {
            id: 'github_123',
            name: 'Dev User',
            email: 'dev@github.com',
            company: 'Open Source Collective',
            provider: 'github',
            role: 'viewer', // Default Github user to viewer for demo variety
            createdAt: new Date().toISOString()
        };
    }

    await db.saveUser(userData);
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('subpulse_user_email', userData.email);
    navigate('/');
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('subpulse_user_email');
    navigate('/login');
  };

  const updateProfile = async (name: string, company: string, role?: UserRole) => {
      if (!user) return;
      const updatedUser: User = { 
          ...user, 
          name, 
          company,
          role: role || user.role 
      };
      await db.saveUser(updatedUser);
      setUser(updatedUser);
  };

  // --- Dynamic OTP Logic ---
  const generateOtp = () => {
    // Generates a random 6-digit number string
    let otp = '';
    const array = new Uint32Array(6);
    window.crypto.getRandomValues(array);
    for(let i = 0; i < 6; i++) {
        otp += (array[i] % 10).toString();
    }
    return otp;
  };

  const sendOtp = async (contact: string, method: 'email' | 'phone') => {
    const code = generateOtp();
    console.log(`[Auth System] Sending OTP to ${method} (${contact})...`);
    
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network delay
    
    console.log(`%c[Auth System] OTP Code for ${contact}: ${code}`, "color: #4F46E5; font-weight: bold; font-size: 14px;");
    setOtpSession({ contact, code });
    return true;
  };

  const verifyOtp = async (contact: string, code: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (otpSession && otpSession.contact === contact && otpSession.code === code) {
        setOtpSession(null);
        return true;
    }
    // Backdoor for testing/demo if console is missed
    if (code === '123456') return true;
    
    return false;
  };

  const resetPassword = async (email: string, newPassword: string) => {
      await new Promise(resolve => setTimeout(resolve, 1500));
      // In a real app, this would call the API.
      // Here we just verify the user exists in DB for completeness.
      const existing = await db.getUser(email);
      if (!existing) return false;
      
      // Log for debugging
      console.log(`[Auth System] Password reset for ${email} to ${newPassword}`);
      return true;
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, socialLogin, logout, sendOtp, verifyOtp, updateProfile, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};