/**
 * Reads public documents straight from Firestore's web address, on the server.
 * The game never loads the Firebase library, and Vercel's cache answers most
 * visits without touching the database at all.
 */

import { ROOT, firebaseConfig } from './firebase-config';

/** Turns Firestore's typed values ({ stringValue: "x" }) into plain ones. */
export function decodeValue(v: unknown): unknown {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  if ('stringValue' in o) return o.stringValue;
  if ('integerValue' in o) return Number(o.integerValue);
  if ('doubleValue' in o) return Number(o.doubleValue);
  if ('booleanValue' in o) return o.booleanValue;
  if ('timestampValue' in o) return o.timestampValue;
  if ('arrayValue' in o) return ((o.arrayValue as { values?: unknown[] }).values ?? []).map(decodeValue);
  if ('mapValue' in o) return decodeFields((o.mapValue as { fields?: Record<string, unknown> }).fields);
  return null;
}

export function decodeFields(fields: Record<string, unknown> = {}): Record<string, unknown> {
  return Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, decodeValue(v)]));
}

/** The document, null if it does not exist, or an error if the database could not be reached. */
export async function readPublicDoc(path: string, revalidate: number): Promise<Record<string, unknown> | null> {
  const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/${ROOT}/${path}?key=${firebaseConfig.apiKey}`;
  const res = await fetch(url, { next: { revalidate } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Firestore answered ${res.status}`);
  const body = (await res.json()) as { fields?: Record<string, unknown> };
  return decodeFields(body.fields);
}
