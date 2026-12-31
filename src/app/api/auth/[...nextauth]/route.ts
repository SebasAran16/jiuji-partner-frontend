import { NextRequest } from 'next/server';
import { handlers } from '@/lib/auth';

// In phone mode there is no AUTH_URL, and Next reports its own address (localhost) here.
// Use the address the browser used, so URLs such as the one after sign-out stay on it.
function withBrowserOrigin(req: NextRequest) {
  if (process.env.AUTH_TRUST_HOST !== 'true') return req;
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (!host) return req;
  const protocol = req.headers.get('x-forwarded-proto') ?? 'http';
  const { href, origin } = req.nextUrl;
  return new NextRequest(href.replace(origin, `${protocol}://${host}`), req);
}

export const GET = (req: NextRequest) => handlers.GET(withBrowserOrigin(req));
export const POST = (req: NextRequest) => handlers.POST(withBrowserOrigin(req));
