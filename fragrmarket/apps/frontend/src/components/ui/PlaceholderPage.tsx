"use client";
import { useT } from "@/lib/i18n";

interface Props {
  icon: string;
  title: string;
  desc: string;
}

export function PlaceholderPage({ icon, title, desc }: Props) {
  const t = useT();
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="text-6xl mb-6">{icon}</div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
      <p className="text-gray-600 mb-6">{desc}</p>
      <div className="inline-flex items-center gap-2 rounded-full bg-brand-100 text-brand-800 px-4 py-1.5 text-sm font-medium">
        ⏳ {t("pageSoon")}
      </div>
    </div>
  );
}
