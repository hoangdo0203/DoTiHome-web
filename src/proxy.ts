import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

// Kiểm tra sơ bộ: chưa đăng nhập thì chuyển tới trang đăng nhập.
// Quyền thật sự được kiểm tra lại ở layout và server action.
export async function proxy(request: NextRequest) {
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  const { pathname } = request.nextUrl;
  if (!session || (pathname.startsWith("/admin") && session.role !== "admin")) {
    const url = new URL("/dang-nhap", request.url);
    url.searchParams.set("tiep", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/tai-khoan/:path*"],
};
