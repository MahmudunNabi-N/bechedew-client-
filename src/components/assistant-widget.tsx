"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  listings?: AssistantListing[];
}

interface AssistantListing {
  id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  category: string;
  image: string;
}

const SUGGESTIONS = [
  "Find a used iPhone under 45000 BDT in Dhaka",
  "Show me a sofa under 20000 BDT",
  "How do payments work?",
  "How can I sell on Bechedaw?",
];

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Assalamu alaikum! I'm the Bechedaw AI assistant. Tell me what you're looking for — product, budget in BDT, condition and city — and I'll search live listings for you. I only recommend real products from the marketplace.",
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open, sending]);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || sending) return;
    setInput("");
    setSending(true);
    const history = messages.slice(-10).map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    try {
      const data = await api.post<{ reply: string; listings: AssistantListing[]; aiAvailable: boolean }>(
        "/api/assistant/chat",
        { message, history },
        false,
      );
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply, listings: data.listings }]);
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, the assistant is having trouble right now. You can browse live listings on the Browse page — or try again in a moment." },
      ]);
      toast.error(e?.message ?? "Assistant unavailable");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-4 z-50 flex h-[min(560px,calc(100dvh-8rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-lift sm:bottom-6 sm:right-6"
            aria-label="Bechedaw AI assistant"
          >
            <header className="flex items-center gap-3 bg-brand-800 px-5 py-4 text-white">
              <span className="grid size-10 place-items-center rounded-full bg-lime-accent text-brand-900">
                <Sparkles className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg leading-tight">Bechedaw Assistant</p>
                <p className="truncate text-xs text-white/70">Searches live marketplace listings</p>
              </div>
              <button onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-full hover:bg-white/10" aria-label="Close assistant">
                <X className="size-5" />
              </button>
            </header>

            <div ref={scrollRef} className="scrollbar-thin flex-1 space-y-4 overflow-y-auto bg-cream px-4 py-4">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm",
                      m.role === "user" ? "rounded-br-md bg-brand-700 text-white" : "rounded-bl-md bg-white text-charcoal",
                    )}
                  >
                    {m.content}
                    {m.listings && m.listings.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {m.listings.map((l) => (
                          <Link
                            key={l.id}
                            href={`/listings/${l.id}`}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-cream p-2 transition hover:border-brand-300"
                          >
                            <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                              {l.image && <Image src={l.image} alt="" fill sizes="48px" className="object-cover" />}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-[13px] font-semibold text-charcoal">{l.title}</span>
                              <span className="block text-xs font-medium text-brand-800">{formatBDT(l.price)} · {l.condition} · {l.location}</span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> Searching live listings…
                </div>
              )}
              {messages.length <= 2 && !sending && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => void send(s)} className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-800 shadow-sm transition hover:bg-brand-50">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => { e.preventDefault(); void send(input); }}
              className="flex items-center gap-2 border-t border-neutral-200 bg-white p-3"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g. Used laptop under 40000 in Dhaka…"
                aria-label="Message the assistant"
                maxLength={1000}
                className="h-11 rounded-full"
              />
              <Button type="submit" size="icon" disabled={sending || !input.trim()} aria-label="Send message" className="size-11 shrink-0 rounded-full">
                {sending ? <Loader2 className="animate-spin" /> : <Send />}
              </Button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-4 z-50 flex items-center gap-2 rounded-full bg-brand-700 py-3 pl-4 pr-5 text-white shadow-lift transition hover:bg-brand-800 sm:bottom-6 sm:right-6"
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        aria-expanded={open}
      >
        {open ? <X className="size-5" /> : <MessageCircle className="size-5" />}
        <span className="text-sm font-semibold">{open ? "Close" : "AI Assistant"}</span>
        {!open && <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-white bg-lime-accent" />}
      </button>
    </>
  );
}
