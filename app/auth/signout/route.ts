import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { siteOrigin } from '@/lib/origin';

export async function POST(request: Request) {
  await (await createClient()).auth.signOut();
  return NextResponse.redirect(new URL('/', siteOrigin(request)), { status: 303 });
}
