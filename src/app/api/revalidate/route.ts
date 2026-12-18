import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { CATEGORY_LIST } from '@/data/seoCategories';
import { invalidateCatalogCache } from '@/lib/chat/catalog';
import { isAuthenticatedStaff } from '@/lib/supabase/staffAuth';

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
