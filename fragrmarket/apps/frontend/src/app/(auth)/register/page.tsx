"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterValues } from "@/lib/schemas";
import { registerUser } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const t = useT();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterValues) {
    try {
      setError("");
      await registerUser(values.email, values.username, values.password);
      router.push("/");
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } }).response?.data?.error;
      setError(typeof msg === "string" ? msg : t("authRegisterFailed"));
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{t("authCreateAccount")}</h1>
          <p className="text-gray-500 text-sm mt-1">{t("authRegisterSubtitle")}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
          <Input label={t("authUsername")} hint={t("authUsernameHint")} error={errors.username?.message} {...register("username")} />
          <Input label={t("authPassword")} type="password" hint={t("authPasswordHint")} autoComplete="new-password" error={errors.password?.message} {...register("password")} />
          <Input label={t("authConfirmPassword")} type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />

          {error && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

          <Button type="submit" className="w-full" loading={isSubmitting}>{t("authCreateAccount")}</Button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          {t("authHaveAccount")}{" "}
          <Link href="/login" className="text-brand-600 hover:underline font-medium">{t("authSignIn")}</Link>
        </p>
      </div>
    </div>
  );
}
