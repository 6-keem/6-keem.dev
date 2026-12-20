import NextAuth from 'next-auth';
import GitHub from 'next-auth/providers/github';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
      authorization: {
        params: {
          scope: 'read:user user:email',
        },
      },
    }),
  ],
  pages: {
    error: '/auth',
  },
  callbacks: {
    // Admin-only login: reject any other GitHub account so no session is created.
    async signIn({ account }) {
      const adminGithubId = process.env.ADMIN_GITHUB_ID;
      return (
        account?.provider === 'github' &&
        !!adminGithubId &&
        account.providerAccountId === adminGithubId
      );
    },
    async jwt({ token, account }) {
      // Numeric GitHub user id: stable, unlike the email, which the user can change.
      if (account?.provider === 'github') {
        token.githubId = account.providerAccountId;
        token.signedInAt = Date.now();
      }
      return token;
    },
    async session({ session, token }) {
      if (token.githubId) {
        session.user.githubId = token.githubId;
      }
      if (token.signedInAt) {
        session.user.signedInAt = token.signedInAt;
      }
      return session;
    },
  },
});

export const checkPermission = async (): Promise<boolean> => {
  const session = await auth();
  const adminGithubId = process.env.ADMIN_GITHUB_ID;

  return !!(adminGithubId && session?.user?.githubId === adminGithubId);
};

// Destructive actions (deletes) need a sign-in this recent; otherwise the
// admin is sent back through GitHub, which records a fresh signedInAt.
export const RECENT_AUTH_WINDOW_MS = 5 * 60 * 1000;

export const isRecentlySignedIn = async (): Promise<boolean> => {
  const session = await auth();
  const signedInAt = session?.user?.signedInAt;
  return !!signedInAt && Date.now() - signedInAt < RECENT_AUTH_WINDOW_MS;
};
