import { NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { parseSellerLeadPayload } from '@/lib/validation';
import { sendSellerLeadEmail } from '@/lib/notifications';

function getServerSupabaseForInsert() {
  const rawUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://yjbeytjyiztiiikwcpdq.supabase.co';
  const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/, '');
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    'sb_publishable_V5unbd4C1GppQ64suyVs0g_y4FUNiHh';

  return createSupabaseClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Requête JSON invalide.' }, { status: 400 });
  }

  const parsed = parseSellerLeadPayload(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
  }

  // Silently accept honeypot triggers without writing or emailing spam
  if (parsed.isBot) {
    return NextResponse.json({ ok: true, savedInDb: false, emailStatus: 'skipped_not_configured' }, { status: 200 });
  }

  const lead = parsed.data;
  const supabase = getServerSupabaseForInsert();

  // Do NOT chain .select() so anon INSERT-only RLS succeeds cleanly
  const { error: dbError } = await supabase.from('seller_leads').insert({
    owner_name: lead.owner_name,
    phone: lead.phone,
    email: lead.email,
    property_type: lead.property_type,
    neighborhood: lead.neighborhood,
    area_sqm: lead.area_sqm,
    title_status: lead.title_status,
    privacy_mode: lead.privacy_mode,
    asking_price_mad: lead.asking_price_mad,
    wants_valuation: lead.wants_valuation,
    notes: lead.notes,
    status: 'new',
  });

  if (dbError) {
    console.error('Supabase seller_leads insert error:', dbError.code, dbError.message);
  }

  const emailStatus = await sendSellerLeadEmail(lead);
  const savedInDb = !dbError;

  if (!savedInDb && emailStatus !== 'sent') {
    return NextResponse.json(
      {
        ok: false,
        error:
          "L'enregistrement est momentanément indisponible. Vous pouvez contacter Meriem directement par WhatsApp ci-dessous.",
      },
      { status: 503 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      savedInDb,
      emailStatus,
    },
    { status: 201 }
  );
}
