import { updateSession } from "./utils/supabase/middleware"

export async function proxy(request) {
  // update user's auth session
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, robots.txt, sitemap.xml
     * - api/health and api/cron (do not use Supabase session cookies)
     * - static media assets
     */
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|api/health|api/cron/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2|ico)$).*)',
  ],
}