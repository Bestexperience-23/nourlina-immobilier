import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://yjbeytjyiztiiikwcpdq.supabase.co';
  const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/, '');
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_V5unbd4C1GppQ64suyVs0g_y4FUNiHh';

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
