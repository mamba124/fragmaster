"use client";
import { useT } from "@/lib/i18n";
import { PlaceholderPage } from "@/components/ui/PlaceholderPage";

export default function ContactsPage() {
  const t = useT();
  return <PlaceholderPage icon="📞" title={t("topContacts")} desc={t("contactsDesc")} />;
}
