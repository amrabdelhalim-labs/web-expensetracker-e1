import { NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import isAuthenticated from "./app/libs/isAuthenticated";

export const config = {
    matcher: ["/api/transaction/", "/((?!api|_next|.*\\..*).*)"],
};

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const segments = pathname.split("/").filter(Boolean);
    const LOCALES = new Set(["en", "ar"]);

    // Redirect trailing-locale paths like "/register/en" to "/en/register"
    if (segments.length >= 1) {
        const first = segments[0];
        const last = segments[segments.length - 1];
        if (!LOCALES.has(first) && LOCALES.has(last)) {
            const normalized = `/${last}/${segments.slice(0, -1).join("/")}`;
            const url = new URL(normalized, request.url);
            return NextResponse.redirect(url);
        }
    }

    if (pathname.startsWith("/api/transaction")) {
        const userId = await isAuthenticated(request);

        if (userId) {
            request.cookies.set("userId", userId);
            return NextResponse.next({ request });
        } else {
            return NextResponse.json(
                { message: "You are not authenticated" },
                { status: 401 }
            );
        };
    };
};

export default createMiddleware({
    locales: ["en", "ar"],
    defaultLocale: "en",
});