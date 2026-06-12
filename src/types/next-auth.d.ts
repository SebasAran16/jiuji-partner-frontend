import 'next-auth';

declare module 'next-auth' {
  interface Session {
    accessToken?: string;
    user: {
      email: string;
      name?: string | null;
      image?: string | null;
      isVerified?: boolean;
      onboardingComplete?: boolean;
      firstName?: string;
      lastName?: string;
      avatarUrl?: string | null;
      role?: string;
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    accessToken?: string;
    isVerified?: boolean;
    onboardingComplete?: boolean;
    firstName?: string;
    lastName?: string;
    avatarUrl?: string | null;
    role?: string;
  }
}

