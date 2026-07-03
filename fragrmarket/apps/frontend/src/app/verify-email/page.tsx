"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { verifyApi } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { Spinner } from "@/components/ui/Spinner";

export default function VerifyEmailPage() {
  const params = useSearchParams();
  const t = useT();
  const token = params.get("token");
  const [state, setState] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) { setState("error"); setMessage(t("verifyMissingToken")); return; }
    verifyApi.verify(token).then(({ data }) => {
      setState("success");
      setMessage(`Email ${data.email}`);
    }).catch((e) => {
      setState("error");
      setMessage(e.response?.data?.error || t("verifyFailedDefault"));
    });
  }, [token, t]);

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4">
      <div className="w-full max-w-sm text-center">
        {state === "loading" && (
          <>
            <Spinner size="lg" className="mx-auto mb-4" />
            <p className="text-gray-600">{t("verifyChecking")}</p>
          </>
        )}
        {state === "success" && (
          <>
            <div className="text-5xl mb-3">✓</div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">{t("verifySuccess")}</h1>
            <p className="text-gray-600 text-sm mb-4">{message}</p>
            <Link href="/profile" className="text-brand-600 hover:underline">{t("verifyToProfile")}</Link>
          </>
        )}
        {state === "error" && (
          <>
            <div className="text-5xl mb-3">✕</div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">{t("verifyFailed")}</h1>
            <p className="text-gray-600 text-sm mb-4">{message}</p>
            <Link href="/profile/settings" className="text-brand-600 hover:underline">{t("verifyRequestNew")}</Link>
          </>
        )}
      </div>
    </div>
  );
}
