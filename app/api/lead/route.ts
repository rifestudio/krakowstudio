import { NextResponse } from "next/server";
import { leadSchema } from "@/lib/lead";

/**
 * Receives a brief. If TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set, forwards it to the
 * studio's Telegram chat; otherwise it only validates and logs (wire up the admin panel here).
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "invalid" }, { status: 422 });
  const lead = parsed.data;

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID?.trim();
  if (token && chat) {
    const handle = lead.contact.startsWith("@") ? lead.contact : `@${lead.contact}`;
    const text = `◆ Новая заявка\nТип: ${lead.type}\nTelegram: ${handle}\nЯзык: ${lead.locale ?? "ru"}\n\n${lead.desc}`;
    const delivered = await sendToTelegram(token, chat, text);
    if (!delivered) return NextResponse.json({ ok: false, error: "delivery" }, { status: 502 });
    return NextResponse.json({ ok: true, delivered: true });
  }
  console.info("[lead]", { type: lead.type, contact: lead.contact, length: lead.desc.length });
  return NextResponse.json({ ok: true, delivered: false });
}

/**
 * Group ids are negative in the Bot API (basic group: -ID, supergroup: -100ID), but they are often copied without the sign.
 * A bare number is tried in those forms; the one Telegram accepts is remembered for later leads.
 */
let resolvedChat: string | null = null;

async function sendToTelegram(token: string, chat: string, text: string): Promise<boolean> {
  const candidates = resolvedChat ? [resolvedChat] : /^\d+$/.test(chat) ? [`-${chat}`, `-100${chat}`, chat] : [chat];
  for (const id of candidates) {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: id, text }),
    }).catch(() => null);
    if (res?.ok) {
      resolvedChat = id;
      return true;
    }
    // Only a wrong id form is worth another try; anything else (bad token, bot not in the group, network) is final.
    const err = res ? ((await res.json().catch(() => ({}))) as { description?: string }) : {};
    if (!/chat not found/i.test(err.description ?? "")) {
      console.error("[lead] telegram", res?.status, err.description);
      return false;
    }
  }
  console.error("[lead] telegram: chat not found for", chat);
  return false;
}
