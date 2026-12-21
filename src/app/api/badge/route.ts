import { NextRequest } from 'next/server';
import BlogBadge from './Badge';

// The SVG is served from the site's own origin, so anything reflected into it
// can run script there. Only accept plain sizes.
function size(value: string | null, fallback: number): string {
  const n = Number.parseInt(value ?? '', 10);
  return String(Number.isFinite(n) ? Math.min(Math.max(n, 50), 2000) : fallback);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const width = size(searchParams.get('width'), 450);
  const height = size(searchParams.get('height'), 130);
  const category = searchParams.get('category') ?? null;
  const date = searchParams.get('date') ?? null;

  const badge = await BlogBadge({ width, height, date, category });
  if (!badge) return new Response('Not found', { status: 404 });
  return new Response(badge, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
