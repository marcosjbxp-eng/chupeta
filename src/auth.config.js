// Edge-safe auth config (no Prisma / bcrypt). Used by middleware.
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  trustHost: true,
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = Boolean(auth?.user);
      const path = nextUrl.pathname;

      const isPublic =
        path === "/login" ||
        path === "/api/register" ||
        path.startsWith("/api/auth") ||
        path.startsWith("/api/webhooks");

      if (isPublic) return true;

      if (path.startsWith("/admin")) {
        if (!isLoggedIn) return false; // -> /login
        if (auth.user.role !== "ADMIN") {
          return Response.redirect(new URL("/home", nextUrl)); // logged in, not admin
        }
        return true;
      }

      // Everything else (home, live, movies, series, search, profile, api)
      return isLoggedIn;
    },
  },
};
