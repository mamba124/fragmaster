"use client";
import { useT } from "@/lib/i18n";
import { PlaceholderPage } from "@/components/ui/PlaceholderPage";

export default function ForumPage() {
  const t = useT();
  return <PlaceholderPage icon="💬" title={t("topForum")} desc={t("forumDesc")} />;
}
