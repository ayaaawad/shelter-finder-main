import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

import {
  canAccessDashboard,
  DASHBOARD_ROUTE_PERMISSIONS,
  hasAnyPermission,
} from "@/lib/permissions";
import { Permission } from "@/types/auth";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!pathname.startsWith("/dashboard")) {
    return NextResponse.next();
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (!token) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const user = {
    role: (token.role as string | undefined) ?? "tenant",
    permissions: (token.permissions as Permission[] | undefined) ?? [],
  };

  if (!canAccessDashboard(user)) {
    return NextResponse.redirect(new URL("/", req.nextUrl.origin));
  }

  const matchedRoute = DASHBOARD_ROUTE_PERMISSIONS.find((route) =>
    pathname.startsWith(route.prefix),
  );

  if (matchedRoute?.permissions && !hasAnyPermission(user, matchedRoute.permissions)) {
    return NextResponse.redirect(new URL("/dashboard?forbidden=1", req.nextUrl.origin));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
