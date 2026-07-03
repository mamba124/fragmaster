"use client";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { messagesApi, usersApi } from "@/lib/api";
import { useAuthStore } from "@/store/useStore";
import { useT, useLang, formatTime } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import type { Message } from "@/types";

interface Counterpart {
  id: string;
  username: string;
  profile?: { displayName?: string; avatarUrl?: string };
}

export default function MessageThreadPage() {
  const { userId } = useParams<{ userId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const t = useT();
  const lang = useLang();
  const initialListing = searchParams.get("listingId") || undefined;

  const [messages, setMessages] = useState<Message[]>([]);
  const [counterpart, setCounterpart] = useState<Counterpart | null>(null);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    Promise.all([
      messagesApi.thread(userId).then(({ data }) => setMessages(data)),
      usersApi.get(userId).then(({ data }) => setCounterpart(data)),
    ]).finally(() => setLoading(false));
  }, [user, userId, router]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() || sending) return;
    setSending(true);
    try {
      const { data } = await messagesApi.send({ receiverId: userId, content: content.trim(), listingId: initialListing });
      setMessages((m) => [...m, data]);
      setContent("");
    } finally {
      setSending(false);
    }
  }

  if (!user) return null;
  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6 flex flex-col" style={{ minHeight: "calc(100vh - 8rem)" }}>
      <Link href="/messages" className="text-sm text-gray-500 hover:text-brand-600 mb-3">{t("messagesAllConv")}</Link>

      {counterpart && (
        <Link href={`/users/${counterpart.id}`} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 mb-4">
          <div className="h-10 w-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold">
            {(counterpart.profile?.displayName || counterpart.username).charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{counterpart.profile?.displayName || counterpart.username}</p>
            <p className="text-xs text-gray-500">@{counterpart.username}</p>
          </div>
        </Link>
      )}

      <div className="flex-1 overflow-y-auto bg-white border border-gray-200 rounded-xl p-4 space-y-2 mb-3">
        {messages.length === 0 ? (
          <p className="text-center text-gray-400 py-8">{t("messagesEmptyThread")}</p>
        ) : (
          messages.map((m) => {
            const isMine = m.senderId === user.id;
            return (
              <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] rounded-2xl px-3 py-2 ${isMine ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-900"}`}>
                  {m.listing && (
                    <Link href={`/listings/${m.listing.id}`} className={`text-xs block mb-1 underline ${isMine ? "text-brand-100" : "text-brand-600"}`}>
                      {m.listing.fragrance.brand} — {m.listing.fragrance.name}
                    </Link>
                  )}
                  <p className="text-sm whitespace-pre-wrap break-words">{m.content}</p>
                  <p className={`text-[10px] mt-1 ${isMine ? "text-brand-100" : "text-gray-400"}`}>
                    {formatTime(m.createdAt, lang)}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={t("messagesPlaceholder")}
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
          maxLength={2000}
        />
        <Button type="submit" loading={sending} disabled={!content.trim()}>{t("messagesSend")}</Button>
      </form>
    </div>
  );
}
