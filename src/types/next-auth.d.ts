import 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      githubId?: string;
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    githubId?: string;
  }
}
