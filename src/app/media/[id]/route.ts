import { readPublicDoc } from '@/lib/firestore-rest';

export const dynamic = 'force-dynamic';
const TYPES = new Set(['image/webp', 'image/jpeg', 'image/png']);
const YEAR = 31_536_000;

/** Pictures added by reviewers. They never change once saved, so they can be cached for good. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return new Response('Not found', { status: 404 });
  try {
    const doc = await readPublicDoc(`media/${id}`, YEAR);
    if (!doc || typeof doc.data !== 'string' || typeof doc.type !== 'string' || !TYPES.has(doc.type)) return new Response('Not found', { status: 404 });
    return new Response(Buffer.from(doc.data, 'base64'), {
      headers: { 'Content-Type': doc.type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': `public, max-age=${YEAR}, immutable` },
    });
  } catch {
    return new Response('Try again soon', { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
