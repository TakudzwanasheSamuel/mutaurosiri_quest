import { parsePublished } from '@/lib/content';
import { readPublicDoc } from '@/lib/firestore-rest';

export const dynamic = 'force-dynamic';
const FRESH_SECONDS = 60;

/** Approved content for the game. A new approval reaches players within a minute or two. */
export async function GET() {
  try {
    const published = parsePublished(await readPublicDoc('public/content', FRESH_SECONDS));
    return Response.json(published, { headers: { 'Cache-Control': `public, s-maxage=${FRESH_SECONDS}, stale-while-revalidate=600` } });
  } catch {
    // The game keeps the last copy it has.
    return Response.json({ error: 'Content is not available right now.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
