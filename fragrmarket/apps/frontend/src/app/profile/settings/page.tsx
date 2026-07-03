"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { usersApi, verifyApi } from "@/lib/api";
import { useAuthStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const settingsSchema = z.object({
  displayName: z.string().max(100).optional().or(z.literal("")),
  bio: z.string().max(1000).optional().or(z.literal("")),
  city: z.string().max(100).optional().or(z.literal("")),
  avatarUrl: z.string().url().optional().or(z.literal("")),
});

type SettingsValues = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  const t = useT();
  const [status, setStatus] = useState("");
  const [verifyStatus, setVerifyStatus] = useState("");

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
  });

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    usersApi.get(user.id).then(({ data }) => {
      reset({
        displayName: data.profile?.displayName ?? "",
        bio: data.profile?.bio ?? "",
        city: data.profile?.city ?? "",
        avatarUrl: data.profile?.avatarUrl ?? "",
      });
    });
  }, [user, router, reset]);

  async function onSubmit(values: SettingsValues) {
    try {
      setStatus("");
      const cleaned: Record<string, string> = {};
      for (const [k, v] of Object.entries(values)) if (v) cleaned[k] = v;
      const { data } = await usersApi.updateMe(cleaned);
      if (user) {
        setUser({ ...user, displayName: data.displayName ?? user.displayName, avatarUrl: data.avatarUrl ?? user.avatarUrl });
      }
      setStatus(t("settingsSaved"));
      setTimeout(() => setStatus(""), 2000);
    } catch {
      setStatus(t("settingsSaveFailed"));
    }
  }

  async function resendVerification() {
    setVerifyStatus(t("settingsSending"));
    try {
      const { data } = await verifyApi.resend();
      setVerifyStatus(data.alreadyVerified ? t("settingsAlreadyVerified") : t("settingsEmailSent"));
    } catch {
      setVerifyStatus(t("settingsSendFailed"));
    }
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t("settings")}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white border border-gray-200 rounded-xl p-5">
        <Input label={t("settingsDisplayName")} hint={t("settingsDisplayNameHint")} error={errors.displayName?.message} {...register("displayName")} />
        <Input label={t("settingsCity")} error={errors.city?.message} {...register("city")} />
        <Input label={t("settingsAvatar")} placeholder="https://…" error={errors.avatarUrl?.message} {...register("avatarUrl")} />
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">{t("settingsBio")}</label>
          <textarea {...register("bio")} rows={4} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder={t("settingsBioPlaceholder")} />
          {errors.bio?.message && <p className="text-xs text-red-500 mt-1">{errors.bio.message}</p>}
        </div>

        {status && <p className="text-sm text-green-600">{status}</p>}

        <Button type="submit" loading={isSubmitting}>{t("settingsSave")}</Button>
      </form>

      <div className="mt-6 bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="font-semibold text-gray-800 mb-2">{t("settingsEmailVerification")}</h2>
        <p className="text-sm text-gray-600 mb-3">{t("settingsEmailVerificationText")}</p>
        <Button variant="outline" size="sm" onClick={resendVerification}>{t("settingsResend")}</Button>
        {verifyStatus && <p className="text-sm text-gray-600 mt-2">{verifyStatus}</p>}
      </div>
    </div>
  );
}
