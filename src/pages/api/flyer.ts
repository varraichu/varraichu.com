import type { APIRoute } from 'astro';
import { STRIP_COUNT, getState, tearStrip } from '../../lib/flyer-store';

export const prerender = false;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

export const GET: APIRoute = async () => json(await getState());

export const POST: APIRoute = async ({ request }) => {
  let body: { index?: unknown; gen?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad json' }, 400);
  }
  const { index, gen } = body;
  if (!Number.isInteger(index) || (index as number) < 0 || (index as number) >= STRIP_COUNT || !Number.isInteger(gen)) {
    return json({ error: 'bad strip' }, 400);
  }
  return json(await tearStrip(index as number, gen as number));
};
