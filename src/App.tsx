/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { LoginPage } from './components/LoginPage';
import { FoodFixMain } from './components/FoodFixMain';
import { supabase, isSupabaseConfigured } from './lib/supabase';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isGuest, setIsGuest] = useState(() => {
    return typeof window !== 'undefined' && localStorage.getItem('foodfix_is_guest') === 'true';
  });
  
  useEffect(() => {
    if (!isSupabaseConfigured) {
      console.log("Supabase is not configured. Running in Demo / Guest mode.");
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setIsAuthenticated(true);
    }).catch(err => {
      console.warn("Could not retrieve Supabase session:", err);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []);

  const handleGuestLogin = () => {
    localStorage.setItem('foodfix_is_guest', 'true');
    setIsGuest(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('foodfix_is_guest');
    setIsGuest(false);
    if (isSupabaseConfigured) {
      supabase.auth.signOut().catch(err => {
        console.warn("Could not sign out of Supabase:", err);
      });
    }
  };

  if (!isAuthenticated && !isGuest) {
    return <LoginPage onGuestLogin={handleGuestLogin} />;
  }

  return <FoodFixMain onLogout={handleLogout} />;
}
