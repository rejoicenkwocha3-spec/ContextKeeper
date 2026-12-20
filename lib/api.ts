import 'server-only';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { HttpError } from '@/lib/supabase/admin';

export async function handle(fn: () => Promise<unknown>, status = 200) {
  try {
    return NextResponse.json(await fn(), { status });
  } catch (e) {
    if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
    if (e instanceof ZodError) return NextResponse.json({ error: 'Invalid request', details: e.issues.map((i) => `${i.path.join('.')}: ${i.message}`) }, { status: 400 });
    if (e instanceof SyntaxError) return NextResponse.json({ error: 'Body must be valid JSON.' }, { status: 400 });
    console.error('[api]', e);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
