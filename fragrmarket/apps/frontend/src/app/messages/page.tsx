"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { messagesApi } from "@/lib/api";
import { useAuthStore } from "@/store/useStore";
import { useT, useLang, formatDate } from "@/lib/i18n";
import { Spinner } from "@/components/ui/Spinner";
import type { Conversation } from "@/types";

export default function MessagesPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const t = useT();
  const lang = useLang();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    messagesApi.conversations().then(({ data }) => setConversations(data)).finally(() => setLoading(false));
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t("messagesTitle")}</h1>

      {loading ? (
        <div className="flex justify-center py-12"><Spinner /></div>
      ) : conversations.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>{t("messagesEmpty")}</p>
          <p className="text-sm mt-1">{t("messagesEmptyHint")}</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          {conversations.map((c) => (
            <Link
              key={c.counterpart.id}
              href={`/messages/${c.counterpart.id}`}
              className="flex items-center gap-3 p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition"
            >
              <div className="h-11 w-11 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold shrink-0">
                {(c.counterpart.profile?.displayName || c.counterpart.username).charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-gray-900 truncate">{c.counterpart.profile?.displayName || c.counterpart.username}</p>
                  <p className="text-xs text-gray-400 shrink-0">{formatDate(c.lastMessage.createdAt, lang)}</p>
                </div>
                {c.listing && (
                  <p className="text-xs text-gray-500 truncate">{t("messagesAbout")}: {c.listing.fragrance.brand} — {c.listing.fragrance.name}</p>
                )}
                <p className="text-sm text-gray-600 truncate mt-0.5">
                  {c.lastMessage.senderId === user.id && t("messagesYou")}
                  {c.lastMessage.content}
                </p>
              </div>
              {c.unread > 0 && (
                <span className="bg-brand-600 text-white text-xs rounded-full px-2 py-0.5 shrink-0">{c.unread}</span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
