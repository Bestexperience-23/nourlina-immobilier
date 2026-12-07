import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { CATEGORY_LIST } from '@/data/seoCategories';
import { invalidateCatalogCache } from '@/lib/chat/catalog';

async function isAuthenticatedStaff(request: Request): Promise<boolean> {
  const authHeader = request.headers.get('authorization');
  if (authHeader?.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      const rawUrl =
        process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://yjbeytjyiztiiikwcpdq.supabase.co';
      const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/, '');
      const anonKey =
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        'sb_publishable_V5unbd4C1GppQ64suyVs0g_y4FUNiHh';
      const client = createSupabaseClient(supabaseUrl, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data, error } = await client.auth.getUser(token);
      if (!error && data.user) {
        return true;
      }
    }
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    return !error && Boolean(data.user);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const authorized = await isAuthenticatedStaff(request);
  if (!authorized) {
    return NextResponse.json({ ok: false, error: 'Non autorisé.' }, { status: 401 });
  }

  let slug: string | undefined;
  try {
    const body = (await request.json()) as { slug?: unknown };
    if (typeof body?.slug === 'string' && body.slug.trim()) {
      slug = body.slug.trim();
    }
  } catch {
    // Optional JSON body
  }

  invalidateCatalogCache();

  revalidatePath('/');
  revalidatePath('/biens');
  revalidatePath('/sitemap.xml');
  revalidatePath('/biens/[slug]', 'page');
  for (const cat of CATEGORY_LIST) {
    revalidatePath(`/${cat.slug}`);
  }
  if (slug) {
    revalidatePath(`/biens/${slug}`);
  }

  return NextResponse.json({ ok: true, revalidated: true });
}
