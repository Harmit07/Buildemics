import { redirect } from "next/navigation";
import { getSessionUser, isGoogleOAuthConfigured } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getSessionUser();
  if (user) {
    redirect("/profile");
  }

  const params = await searchParams;
  const oauthError = params.error
    ? "Google sign-in could not be completed. Please try again or use email login."
    : undefined;

  return (
    <AuthForm
      mode="login"
      googleEnabled={isGoogleOAuthConfigured()}
      oauthError={oauthError}
    />
  );
}
