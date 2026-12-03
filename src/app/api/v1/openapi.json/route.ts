import { NextResponse } from 'next/server';
import { buildOpenApiSpec } from '@/lib/widget/openapi';
import { API_V1_CACHE_CONTROL, API_V1_CORS_HEADERS } from '@/lib/widget/parametros';

export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json(buildOpenApiSpec(), {
    status: 200,
    headers: {
      ...API_V1_CORS_HEADERS,
      'Cache-Control': API_V1_CACHE_CONTROL,
      'CDN-Cache-Control': 'public, s-maxage=3600',
    },
  });
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      ...API_V1_CORS_HEADERS,
      'Cache-Control': API_V1_CACHE_CONTROL,
    },
  });
}
