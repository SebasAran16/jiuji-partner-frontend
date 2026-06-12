import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

const apiUrl = process.env.API_URL_INTERNAL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const { handlers, signIn, signOut, auth } = NextAuth({
  // Phone mode (`./jjp start --phone`) has no AUTH_URL, and Auth.js reads that empty
  // value before AUTH_TRUST_HOST, so the flag has to be passed here.
  trustHost: process.env.AUTH_TRUST_HOST === 'true' || undefined,
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        isRegister: { label: 'Is Register', type: 'hidden' },
        accessToken: { label: 'Access Token', type: 'hidden' },
      },
      async authorize(credentials) {
        const { email, password, isRegister, accessToken } = credentials as {
          email: string;
          password: string;
          isRegister?: string;
          accessToken?: string;
        };

        if (isRegister === 'true' && accessToken) {
          return { id: email, email, accessToken };
        }

        const res = await fetch(`${apiUrl}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || 'Invalid credentials');
        }
        const data = await res.json();
        return { id: email, email, accessToken: data.accessToken };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.accessToken = (user as any).accessToken;
        token.email = user.email;
      }

      if (trigger === 'update' && session) {
        Object.assign(token, session);
        return token;
      }

      if (token.accessToken) {
        try {
          const res = await fetch(`${apiUrl}/auth/me`, {
            headers: { Authorization: `Bearer ${token.accessToken}` },
          });
          if (res.ok) {
            const profile = await res.json();
            token.isVerified = profile.isVerified;
            token.onboardingComplete = !!(profile.firstName && profile.lastName);
            token.firstName = profile.firstName;
            token.lastName = profile.lastName;
            token.avatarUrl = profile.avatarUrl;
            token.role = profile.role || 'USER';
          }
        } catch {
          // Profile fetch failed — keep existing token data
        }
      }

      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      session.user.email = token.email as string;
      (session.user as any).isVerified = token.isVerified as boolean;
      (session.user as any).onboardingComplete = token.onboardingComplete as boolean;
      (session.user as any).firstName = token.firstName as string;
      (session.user as any).lastName = token.lastName as string;
      (session.user as any).avatarUrl = token.avatarUrl as string;
      (session.user as any).role = token.role as string;
      return session;
    },
  },
  pages: {
    signIn: '/auth/login',
  },
  session: {
    strategy: 'jwt',
  },
});
