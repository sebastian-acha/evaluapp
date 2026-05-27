import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};

export function middleware(req: NextRequest) {
  const hostname = req.headers.get("host") || "";

  // Define allowed domains (including localhost)
  const isLocalhost = hostname.includes("localhost") || hostname.includes("127.0.0.1");
  const baseDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "eduhive.cl";

  // Extract subdomain
  // For localhost:3000, parts are ['localhost:3000']
  // For tenant1.eduhive.cl, parts are ['tenant1', 'eduhive', 'cl']
  let subdomain = "";
  
  if (isLocalhost) {
    const parts = hostname.split(".");
    if (parts.length >= 2 && !hostname.startsWith("localhost")) {
       subdomain = parts[0];
    }
  } else {
    if (hostname.endsWith(baseDomain) && hostname !== baseDomain) {
      subdomain = hostname.replace(`.${baseDomain}`, "");
    }
  }

  // Create response and set subdomain as header
  const response = NextResponse.next();
  if (subdomain) {
    response.headers.set("x-tenant-subdomain", subdomain);
  }

  return response;
}
