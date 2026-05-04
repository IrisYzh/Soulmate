import { NextRequest, NextResponse } from "next/server"

export function middleware(request: NextRequest) {
  const response = NextResponse.next()

  // Assign a stable browser identity if not yet set
  if (!request.cookies.get("soulmate_uid")) {
    response.cookies.set("soulmate_uid", crypto.randomUUID(), {
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: "/",
      sameSite: "lax",
      httpOnly: false, // readable client-side for the chat page
    })
  }

  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
