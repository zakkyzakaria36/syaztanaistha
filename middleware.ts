import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // Proteksi semua route admin dan API admin
    "/admin/:path*",
    "/api/admin/:path*",
    // Kecualikan file statis dan Next.js internals
    "/((?!_next/static|_next/image|favicon.ico|icons|images|downloads).*)",
  ],
};
