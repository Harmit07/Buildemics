import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  getRequestOrigin,
  isGoogleOAuthConfigured,
  setSessionCookie,
} from "@/lib/auth";
import { ensureUniqueSlug } from "@/lib/slug";

interface GoogleTokenResponse {
  access_token?: string;
}

interface GoogleUserInfo {
  sub: string;
  email: string;
  name?: string;
}

export async function GET(request: Request) {
  const siteUrl = getRequestOrigin(request);
  if (!isGoogleOAuthConfigured()) {
    return NextResponse.redirect(new URL("/login?error=google_not_configured", siteUrl));
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const savedState = cookieStore.get("google_oauth_state")?.value;
  cookieStore.delete("google_oauth_state");

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(new URL("/login?error=oauth_state_invalid", siteUrl));
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${siteUrl}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL("/login?error=oauth_token_failed", siteUrl));
    }

    const tokenData = (await tokenRes.json()) as GoogleTokenResponse;
    if (!tokenData.access_token) {
      return NextResponse.redirect(new URL("/login?error=oauth_token_missing", siteUrl));
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!userRes.ok) {
      return NextResponse.redirect(new URL("/login?error=oauth_userinfo_failed", siteUrl));
    }

    const profile = (await userRes.json()) as GoogleUserInfo;
    const email = profile.email.toLowerCase();
    const displayName = profile.name?.trim() || email.split("@")[0];

    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      const slug = await ensureUniqueSlug(displayName);
      user = await prisma.user.create({
        data: {
          email,
          name: displayName,
          googleId: profile.sub,
          role: "STUDENT",
          profile: {
            create: {
              slug,
              fullName: displayName,
              consentGiven: false,
              isPublished: false,
              hideEmail: true,
            },
          },
        },
      });
    } else if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId: profile.sub },
      });
    }

    await setSessionCookie({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.redirect(new URL("/profile", siteUrl));
  } catch (error) {
    console.error("Google OAuth callback error:", error);
    return NextResponse.redirect(new URL("/login?error=oauth_error", siteUrl));
  }
}
