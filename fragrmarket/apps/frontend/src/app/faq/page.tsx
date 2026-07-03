"use client";
import { useT } from "@/lib/i18n";
import { PlaceholderPage } from "@/components/ui/PlaceholderPage";

export default function FAQPage() {
  const t = useT();
  return <PlaceholderPage icon="❓" title={t("topFaq")} desc={t("faqDesc")} />;
}
