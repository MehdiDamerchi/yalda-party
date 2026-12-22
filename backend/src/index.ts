import { RoomDO } from "./rooms/RoomDO";

export { RoomDO };

interface Env {
  ROOM: DurableObjectNamespace;
  YALDA_KV: KVNamespace;
  STATS_PASSWORD: string;
}

async function hashVisitor(ip: string, ua: string): Promise<string> {
  const data = new TextEncoder().encode(`${ip}::${ua}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  const bytes = Array.from(new Uint8Array(buf));
  return bytes
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 16);
}

function getClientIp(request: Request): string {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "127.0.0.1"
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Room API (HTTP polling)
    if (url.pathname.startsWith("/api/room/")) {
      const roomId = url.searchParams.get("roomId");
      if (!roomId) return new Response("Missing roomId", { status: 400 });
      const id = env.ROOM.idFromName(roomId.toUpperCase());
      const stub = env.ROOM.get(id);
      return stub.fetch(request);
    }

    if (url.pathname === "/ws") {
      const roomId = url.searchParams.get("roomId");
      if (!roomId) return new Response("Missing roomId", { status: 400 });
      const id = env.ROOM.idFromName(roomId.toUpperCase());
      const stub = env.ROOM.get(id);
      return stub.fetch(request);
    }

    if (url.pathname === "/health") {
      return new Response("ok");
    }

    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-Stats-Token",
    };
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // ثبت بازدید
    if (url.pathname === "/api/visit" && request.method === "POST") {
      try {
        const body = (await request.json()) as {
          nickname?: string;
          roomId?: string;
        };
        const nickname = String(body.nickname ?? "")
          .slice(0, 40)
          .trim();
        const ts = Date.now();
        const id = crypto.randomUUID();
        const ip = getClientIp(request);
        const ua = request.headers.get("user-agent") ?? "";
        const visitorHash = await hashVisitor(ip, ua);

        await env.YALDA_KV.put(
          `visit:${ts}:${id}`,
          JSON.stringify({
            id,
            nickname,
            roomId: body.roomId ?? null,
            ts,
            visitorHash,
          }),
        );

        const countRaw = await env.YALDA_KV.get("visits:count");
        const count = (countRaw ? parseInt(countRaw, 10) : 0) + 1;
        await env.YALDA_KV.put("visits:count", String(count));

        const uniqueKey = `unique:${visitorHash}`;
        const existing = await env.YALDA_KV.get(uniqueKey);
        let uniqueCount: number;
        if (!existing) {
          await env.YALDA_KV.put(uniqueKey, String(ts));
          const ucRaw = await env.YALDA_KV.get("visits:unique");
          uniqueCount = (ucRaw ? parseInt(ucRaw, 10) : 0) + 1;
          await env.YALDA_KV.put("visits:unique", String(uniqueCount));
        } else {
          const ucRaw = await env.YALDA_KV.get("visits:unique");
          uniqueCount = ucRaw ? parseInt(ucRaw, 10) : 0;
        }

        return new Response(JSON.stringify({ ok: true, count, uniqueCount }), {
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: String(e) }), {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    }

    // ورود به آمار
    if (url.pathname === "/api/stats/login" && request.method === "POST") {
      try {
        const body = (await request.json()) as { password?: string };
        if (body.password === env.STATS_PASSWORD) {
          return new Response(JSON.stringify({ ok: true, token: "valid" }), {
            headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }
        return new Response(
          JSON.stringify({ ok: false, error: "رمز اشتباه" }),
          {
            status: 401,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          },
        );
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: String(e) }), {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    }

    // دریافت آمار
    if (url.pathname === "/api/visits" && request.method === "GET") {
      const auth = request.headers.get("X-Stats-Token");
      if (auth !== "valid") {
        return new Response(
          JSON.stringify({ ok: false, error: "unauthorized" }),
          {
            status: 401,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          },
        );
      }
      try {
        const countRaw = await env.YALDA_KV.get("visits:count");
        const count = countRaw ? parseInt(countRaw, 10) : 0;
        const uniqueRaw = await env.YALDA_KV.get("visits:unique");
        const uniqueCount = uniqueRaw ? parseInt(uniqueRaw, 10) : 0;

        const list = await env.YALDA_KV.list({ prefix: "visit:", limit: 1000 });
        const records: Array<{
          id: string;
          nickname: string;
          roomId: string | null;
          ts: number;
          visitorHash: string;
        }> = [];
        for (const key of list.keys) {
          const raw = await env.YALDA_KV.get(key.name);
          if (raw) {
            try {
              const r = JSON.parse(raw);
              records.push({
                id: r.id,
                nickname: r.nickname,
                roomId: r.roomId,
                ts: r.ts,
                visitorHash: r.visitorHash ?? "",
              });
            } catch {}
          }
        }
        records.sort((a, b) => b.ts - a.ts);

        return new Response(JSON.stringify({ count, uniqueCount, records }), {
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: String(e) }), {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    }

    // ذخیره‌ی داستان
    if (url.pathname === "/api/story" && request.method === "POST") {
      try {
        const body = (await request.json()) as {
          roomId?: string;
          storyPrompt?: string;
          parts?: string[];
          participants?: string[];
        };
        const parts = Array.isArray(body.parts)
          ? body.parts.filter((p) => typeof p === "string")
          : [];
        if (parts.length === 0) {
          return new Response(
            JSON.stringify({ ok: false, error: "Empty story" }),
            {
              status: 400,
              headers: { "Content-Type": "application/json", ...corsHeaders },
            },
          );
        }
        const ts = Date.now();
        const id = crypto.randomUUID();
        const story = {
          id,
          roomId: body.roomId ?? null,
          storyPrompt: String(body.storyPrompt ?? "").slice(0, 500),
          parts,
          participants: body.participants ?? [],
          ts,
        };
        await env.YALDA_KV.put(`story:${ts}:${id}`, JSON.stringify(story));
        return new Response(JSON.stringify({ ok: true, id }), {
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: String(e) }), {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    }

    // دریافت داستان‌ها
    if (url.pathname === "/api/stories" && request.method === "GET") {
      try {
        const list = await env.YALDA_KV.list({ prefix: "story:", limit: 1000 });
        const stories: Array<{
          id: string;
          roomId: string | null;
          storyPrompt: string;
          parts: string[];
          participants: string[];
          ts: number;
        }> = [];
        for (const key of list.keys) {
          const raw = await env.YALDA_KV.get(key.name);
          if (raw) {
            try {
              const s = JSON.parse(raw);
              stories.push(s);
            } catch {}
          }
        }
        stories.sort((a, b) => b.ts - a.ts);
        return new Response(JSON.stringify({ stories }), {
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: String(e) }), {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    }

    return new Response("Yalda Party backend");
  },
};
