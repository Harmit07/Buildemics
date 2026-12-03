import { redirect } from "next/navigation";
import { getSessionUser, isGoogleOAuthConfigured } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default async function SignupPage() {
  const user = await getSessionUser();
  if (user) {
    redirect("/profile");
  }

  return <AuthForm mode="signup" googleEnabled={isGoogleOAuthConfigured()} />;
}
