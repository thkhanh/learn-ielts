import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Create account" };

export default async function SignUpPage() {
  const session = await getSession();
  if (session?.user) redirect("/today");
  return <AuthForm mode="sign-up" />;
}
