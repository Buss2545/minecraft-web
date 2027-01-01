import { GameRoom } from "./room.js";
import { ZedRoom } from "./zed.js";
import { AccountHub, authApi, whoami, getLocks, profileOf, guestLeft, gidOf } from "./auth.js";

export { GameRoom, AccountHub, ZedRoom };

const UID_OK = /^[A-Za-z0-9_\-]{6,40}$/;
// ส่งต่อคำขอให้ห้อง/DO พร้อมตัวตนที่ "เซิร์ฟเวอร์ตรวจแล้ว" (ลบหัว x-auth-* ที่ผู้ใช้ส่งมาเองทิ้งก่อนเสมอ กันปลอมสิทธิ์)
function withAuth(request, user, dropUid, prof) {
  try {
    let spoof = false;
    for (const k of request.headers.keys()) if (k.toLowerCase().startsWith("x-auth-")) { spoof = true; break; }
    const url = new URL(request.url);
    const hasUid = dropUid && url.searchParams.has("uid");
    if (!user && !spoof && !hasUid) return request; // แขกทั่วไป: ส่งคำขอเดิมตรงๆ (ไม่แตะ WebSocket upgrade)
    if (hasUid) url.searchParams.delete("uid"); // uid นี้เป็นของบัญชีอื่น: ไม่ใช่ตัวตนของคนที่ไม่ได้ล็อกอิน
    const headers = new Headers(request.headers);
    for (const k of [...headers.keys()]) if (k.toLowerCase().startsWith("x-auth-")) headers.delete(k);
    if (user) {
      headers.set("x-auth-uid", user.uid);
      headers.set("x-auth-name", user.username);
      headers.set("x-auth-role", user.role === "admin" ? "admin" : "user");
      if (user.mu) headers.set("x-auth-mute", String(user.mu));
      if (prof) {
        headers.set("x-auth-nick", encodeURIComponent(prof.nick || ""));
        headers.set("x-auth-emoji", encodeURIComponent(prof.emoji || ""));
        headers.set("x-auth-color", prof.color || "");
        headers.set("x-auth-pic", prof.pic ? "1" : "");
      }
    }
    return new Request(url.toString(), { method: request.method, headers, body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body, redirect: "manual", duplex: "half" });
  } catch {
    return request;
  }
}

// หน้าเกมที่แอดมินล็อกได้ (farm = บ้านสวนสุขใจ รวมออนไลน์/แยกจอ • life = ลิขิตชีวิต)
const GAME_PAGES = { "/game-core/baan-suan-sukjai-core": "farm", "/game-core/split": "farm", "/game-core/likhit-chiwit": "life", "/zombie": "zed", "/zombie/index": "zed" };
const esc = (t) => String(t || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function lockedPage(name, msg) {
  const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)} ปิดชั่วคราว</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#22305a;color:#fff;font:18px/1.6 system-ui,sans-serif;text-align:center;padding:24px}main{max-width:420px}h1{margin:0 0 8px;font-size:1.6rem}p{margin:0 0 18px;opacity:.9}a{display:inline-block;padding:12px 22px;border-radius:12px;background:#e8a317;color:#22305a;font-weight:700;text-decoration:none}</style></head><body><main><h1>🔒 ${esc(name)} ปิดอยู่ชั่วคราว</h1><p>${esc(msg) || "แอดมินล็อกเกมนี้ไว้ก่อน ยังเข้าเล่นไม่ได้ในตอนนี้"}</p><a href="/">กลับหน้าแรก</a></main></body></html>`;
  return new Response(html, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "600" } });
}
function guestEndPage(name) {
  const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>หมดเวลาทดลองเล่น</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#1c2340;color:#f4ead0;font:17px/1.7 Pridi,Tahoma,sans-serif;text-align:center;padding:24px}main{max-width:420px}h1{font-size:26px;margin:0 0 10px}a{display:inline-block;margin-top:14px;background:#e8b84a;color:#2b1d12;padding:10px 22px;border-radius:8px;text-decoration:none;font-weight:700}</style></head><body><main><h1>หมดเวลาทดลองเล่น ${esc(name)}</h1><p>ผู้ที่ยังไม่มีบัญชีเล่นได้ชั่วคราวเท่านั้น สมัครสมาชิกฟรีเพื่อเล่นต่อ และเก็บเซฟไว้ออนไลน์ได้ด้วย (เซฟในเครื่องนี้ไม่หาย)</p><a href="/">ไปสมัครสมาชิก</a></main></body></html>`;
  return new Response(html, { status: 403, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
const GAME_NAME = { farm: "บ้านสวนสุขใจ", life: "ลิขิตชีวิต", zed: "คืนสุดท้ายที่บางสนธยา" };

const ROOM_COUNT = 10; // จำนวนห้องที่เปิดให้เล่น
const ROOM_MAX = 6;
const TUBE_ROOM = "_tube"; // ห้องกลางสำหรับวิดีโอทั่วโลก (mode=tube)
const ROOM_IDS = new Set(Array.from({ length: ROOM_COUNT }, (_, i) => `room-${i + 1}`)); // คนสูงสุดต่อห้อง (แสดงผลก่อน ยังไม่บังคับใช้)

// เวอร์ชันของไฟล์เกม (รวม ETag ของไฟล์หลัก) ให้หน้าเว็บเช็คว่ามีการอัปเดตไหม • แคชในหน่วยความจำสั้นๆ กันยิง assets ถี่
// หมายเหตุ: assets ตัดนามสกุล .html (307 redirect) จึงต้องตามการเปลี่ยนเส้นทางเอง ไม่งั้นได้ค่าคงที่แล้วเวอร์ชันไม่เคยเปลี่ยน
let VER_CACHE = { t: 0, v: "", d: [] };
const VER_FILES = ["/game-core/baan-suan-sukjai-core.html", "/game-core/likhit-chiwit.html", "/game-core/split.html", "/index.html", "/game.js", "/auto-update.js"];
function hash32(str) { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
async function fileVer(env, origin, p) {
  let path = p;
  for (let hop = 0; hop < 3; hop++) {
    const r = await env.ASSETS.fetch(new Request(origin + path, { method: "GET" }));
    if (r.status >= 300 && r.status < 400 && r.headers.get("location")) { path = new URL(r.headers.get("location"), origin).pathname; continue; }
    if (!r.ok) return "s" + r.status;
    const tag = r.headers.get("etag") || r.headers.get("last-modified");
    if (tag) { try { r.body && r.body.cancel(); } catch {} return tag; }
    return "h" + hash32(await r.text()); // ไม่มี ETag → แฮชเนื้อหา
  }
  return "r";
}
async function versionApi(request, env, url) {
  if (request.method !== "GET") return Response.json({ ok: false }, { status: 405 });
  const now = Date.now();
  if (!VER_CACHE.v || now - VER_CACHE.t > 20000) {
    const parts = await Promise.all(VER_FILES.map((p) => fileVer(env, url.origin, p).catch(() => "e")));
    VER_CACHE = { t: now, v: parts.join("|"), d: parts };
  }
  return Response.json(url.searchParams.has("d") ? { ok: true, v: VER_CACHE.v, files: VER_FILES.map((f, i) => [f, VER_CACHE.d[i]]) } : { ok: true, v: VER_CACHE.v }, { headers: { "Cache-Control": "no-store" } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/avatar/")) { // รูปโปรไฟล์สาธารณะของ uid (uid เป็นข้อมูลที่คนในห้องเห็นกันอยู่แล้ว)
      const pf = await profileOf(env, decodeURIComponent(url.pathname.slice(12)));
      const m = pf && /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+\/=]+)$/.exec(pf.pic || "");
      if (!m) return new Response("no avatar", { status: 404, headers: { "Cache-Control": "public, max-age=60" } });
      const bin = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
      return new Response(bin, { headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" } });
    }
    if (url.pathname === "/api/auth/admin-lock" && request.method === "POST") { // ล็อกบ้านสวนสุขใจ = เตะผู้เล่นที่ไม่ใช่แอดมินออกจากทุกห้องทันที
      const body = await request.clone().json().catch(() => ({}));
      const res = await authApi(request, env);
      if (res.ok && body && body.game === "farm" && body.on) {
        await Promise.all([...ROOM_IDS, TUBE_ROOM].map(async (rid) => {
          try { await env.GAME_ROOMS.get(env.GAME_ROOMS.idFromName(rid)).fetch(new Request(`${url.origin}/__kick`, { method: "POST" })); } catch {}
        }));
      }
      return res;
    }
    if (url.pathname === "/api/auth/admin-mute" && request.method === "POST") { // ปิดเสียง: บันทึกที่ AccountHub แล้วส่งต่อให้ห้องออนไลน์ที่เปิดอยู่
      const body = await request.clone().json().catch(() => ({}));
      const res = await authApi(request, env);
      if (res.ok) {
        const j = await res.clone().json().catch(() => ({}));
        const targets = j.uid ? [...ROOM_IDS, TUBE_ROOM] : ROOM_IDS.has(String(body.room || "")) ? [String(body.room)] : [];
        await Promise.all(targets.map(async (rid) => {
          try { await env.GAME_ROOMS.get(env.GAME_ROOMS.idFromName(rid)).fetch(new Request(`${url.origin}/__mute`, { method: "POST", body: JSON.stringify({ uid: j.uid || "", pid: j.pid || "", until: j.until || 0 }) })); } catch {}
        }));
      }
      return res;
    }
    if (url.pathname === "/api/auth/friend-list" && request.method === "POST") { // รายชื่อเพื่อน + ห้องที่เพื่อนออนไลน์อยู่
      const res = await authApi(request, env);
      if (!res.ok) return res;
      const j = await res.json().catch(() => null);
      if (!j || !j.ok) return Response.json(j || { ok: false }, { status: 400 });
      const uids = (j.friends || []).map((f) => f.uid);
      const where = {};
      if (uids.length) {
        await Promise.all([...ROOM_IDS].map(async (rid) => {
          try {
            const r = await env.GAME_ROOMS.get(env.GAME_ROOMS.idFromName(rid)).fetch(new Request(`${url.origin}/__who`, { method: "POST", body: JSON.stringify({ uids }) }));
            const w = await r.json();
            for (const u of w.here || []) if (!where[u]) where[u] = rid;
          } catch {}
        }));
      }
      for (const f of j.friends || []) f.room = where[f.uid] || "";
      return Response.json(j, { headers: { "Cache-Control": "no-store" } });
    }
    if (url.pathname.startsWith("/api/auth/")) return authApi(request, env);
    if (url.pathname === "/api/ver") return versionApi(request, env, url);

    const gp = GAME_PAGES[url.pathname.replace(/\.html$/, "").replace(/\/+$/, "")];
    if (gp && (request.method === "GET" || request.method === "HEAD")) {
      const L = (await getLocks(env))[gp];
      if (L && L.on) {
        const { user } = await whoami(env, request, "");
        if (!user || user.role !== "admin") return lockedPage(GAME_NAME[gp], L.msg);
      }
    }
    if (gp && (request.method === "GET" || request.method === "HEAD")) { // หมดเวลาทดลองเล่นของผู้ที่ไม่ล็อกอิน → ต้องสมัครก่อน
      const { user } = await whoami(env, request, "");
      if (!user && (await guestLeft(env, gidOf(request))) <= 0) return guestEndPage(GAME_NAME[gp]);
    } // สมัคร/ล็อกอิน/ออก/กู้รหัส/เปลี่ยนรหัส

    if (url.pathname === "/api/notice" || url.pathname === "/api/admin") {
      const { user } = await whoami(env, request, "");
      const stub = env.GAME_ROOMS.get(env.GAME_ROOMS.idFromName("__admin__"));
      return stub.fetch(withAuth(request, user, false));
    }

    if (url.pathname.startsWith("/api/likhit/") && request.method !== "GET") {
      const LL = (await getLocks(env)).life;
      if (LL && LL.on) {
        const { user: au } = await whoami(env, request, "");
        if (!au || au.role !== "admin") return Response.json({ ok: false, err: "locked", msg: LL.msg }, { status: 503 });
      }
    }
    if (url.pathname.startsWith("/api/likhit/")) { // ลิขิตชีวิต: ออนไลน์ + สถิติรวม
      const { user } = await whoami(env, request, "");
      const stub = env.GAME_ROOMS.get(env.GAME_ROOMS.idFromName("__likhit__"));
      return stub.fetch(withAuth(request, user, false));
    }

    if (url.pathname === "/api/rooms") {
      const rooms = await Promise.all(
        Array.from({ length: ROOM_COUNT }, async (_, i) => {
          const id = `room-${i + 1}`;
          try {
            const stub = env.GAME_ROOMS.get(env.GAME_ROOMS.idFromName(id));
            const r = await stub.fetch(new Request(`${url.origin}/ws/${id}/status`));
            const j = await r.json();
            return { id, online: (j.seats ?? j.online) | 0, host: !!j.host, hostName: String(j.hostName || "").slice(0, 16) };
          } catch {
            return { id, online: 0, host: false, hostName: "" };
          }
        })
      );
      return Response.json({ rooms, max: ROOM_MAX }, { headers: { "Cache-Control": "no-store" } });
    }

    if (url.pathname.startsWith("/zed/")) { // เกมซอมบี้: ห้องตามรหัสที่ผู้เล่นตั้งเอง
      const code = url.pathname.slice(5);
      if (!/^[A-Z0-9]{4,8}$/.test(code)) return new Response("bad room", { status: 400 });
      const ZL = (await getLocks(env)).zed;
      const { user } = await whoami(env, request, "");
      const admin = !!user && user.role === "admin";
      if (ZL && ZL.on && !admin) return new Response("locked", { status: 503 });
      if (!user && (await guestLeft(env, gidOf(request))) <= 0) return new Response("guest-limit", { status: 403 });
      const headers = new Headers(request.headers);
      headers.delete("x-zed-admin"); // ห้ามผู้เล่นส่งมาเอง
      if (admin) headers.set("x-zed-admin", "1");
      return env.ZED_ROOMS.get(env.ZED_ROOMS.idFromName(code)).fetch(new Request(request, { headers }));
    }

    if (url.pathname.startsWith("/ws/")) {
      const roomId = decodeURIComponent(url.pathname.slice(4)).trim();
      if (!roomId) return new Response("Room ID required", { status: 400 });
      if (!ROOM_IDS.has(roomId) && roomId !== TUBE_ROOM) return new Response("Unknown room", { status: 404 }); // _tube = ห้องกลางของยูแสนสุข (วิดีโอทั่วโลก) ต้องเปิดผ่านเสมอ

      const uidParam = url.searchParams.get("uid") || "";
      const FL = (await getLocks(env)).farm;
      if (FL && FL.on) {
        const { user: au } = await whoami(env, request, "");
        if (!au || au.role !== "admin") return new Response("locked", { status: 503 });
      }
      const guestPane = url.searchParams.get("g") === "1"; // จอที่ 2 ของโหมดแยกจอ: เป็นแขกเสมอ (กันเตะตัวตนบัญชีของจอที่ 1)
      const { user, bound } = guestPane ? { user: null, bound: false } : await whoami(env, request, UID_OK.test(uidParam) ? uidParam : "");
      const member = user || (guestPane ? (await whoami(env, request, "")).user : null);
      if (!member && (await guestLeft(env, gidOf(request))) <= 0) return new Response("guest-limit", { status: 403 });
      // ล็อกอินแล้ว = ใช้ uid ของบัญชีเสมอ • ไม่ได้ล็อกอินแต่อ้าง uid ที่บัญชีจองไว้ = ตัด uid ทิ้ง (เล่นเป็นแขก)
      const id = env.GAME_ROOMS.idFromName(roomId);
      const room = env.GAME_ROOMS.get(id);
      const prof = user ? await profileOf(env, user.uid) : null;
      return room.fetch(withAuth(request, user, !user && bound, prof));
    }

    return env.ASSETS.fetch(request);
  },
};