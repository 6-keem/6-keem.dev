import 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      githubId?: string;
      signedInAt?: number;
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    githubId?: string;
    signedInAt?: number;
  }
}
