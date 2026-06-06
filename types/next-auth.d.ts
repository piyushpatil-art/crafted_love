import type { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: string;
      isBlocked: boolean;
      profileImage?: string;
    } & DefaultSession['user'];
  }

  interface User {
    role: string;
    isBlocked: boolean;
    profileImage?: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: string;
    isBlocked: boolean;
    picture?: string;
  }
}
