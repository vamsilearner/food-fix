import { createClient } from '@supabase/supabase-js';

const getEnvVar = (name: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY'): string => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[name]) {
    return import.meta.env[name];
  }
  return '';
};

const defaultUrl = 'https://vokxhnpqbikrachonhjd.supabase.co';
const defaultKey = 'sb_publishable_6hRockJ3MVuztwl--tzMtg_IP_Jx_vt';

const envUrl = getEnvVar('VITE_SUPABASE_URL');
const envKey = getEnvVar('VITE_SUPABASE_ANON_KEY');

const rawUrl = envUrl && envUrl !== 'YOUR_SUPABASE_URL' && envUrl.trim() !== '' ? envUrl : defaultUrl;
const rawKey = envKey && envKey !== 'YOUR_SUPABASE_ANON_KEY' && envKey.trim() !== '' ? envKey : defaultKey;

export const isSupabaseConfigured = !!(
  rawUrl &&
  rawUrl !== 'YOUR_SUPABASE_URL' &&
  rawUrl.trim() !== '' &&
  rawKey &&
  rawKey !== 'YOUR_SUPABASE_ANON_KEY' &&
  rawKey.trim() !== '' &&
  !rawUrl.includes('placeholder')
);

// Use a safe loopback or dummy URL in local/unconfigured dev mode to prevent network DNS lookup failures
const supabaseUrl = isSupabaseConfigured ? rawUrl : 'http://localhost:3000/mock-supabase';
const supabaseAnonKey = isSupabaseConfigured ? rawKey : 'mock-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

