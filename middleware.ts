export { auth as middleware } from "next-auth/middleware";
export const config = { matcher: ["/flow/:path*", "/api/private/:path*"] };
