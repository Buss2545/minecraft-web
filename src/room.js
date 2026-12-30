import { DurableObject } from "cloudflare:workers";
import { maskBad, hasBad } from "./profanity.js";

const DIRS = { u: "u", d: "d", l: "l", r: "r", up: "u", down: "d", left: "l", right: "r" };
const LOOK_KEYS = ["hair", "skin", "shirt", "pants", "g", "hs", "hat", "fit", "face", "acc", "hw"];
// อุปกรณ์ที่ผู้เล่นถืออยู่: จอบ/บัวรดน้ำ/ขวาน/ค้อนทุบหิน/เบ็ด/ดาบ/เมล็ดพืช/เคียว-มือ (hide=true คือมือเปล่า)
const TOOL_IDS = new Set(["hoe", "can", "axe", "pick", "rod", "sword", "seed", "hand"]);
const PERS_IDS = new Set(["cheer", "shy", "dreamer", "serious", "playful", "warm", "earthy", "explorer", "generous", "calm", "bold", "chill", "artsy", "honest", "foodie", "thinker"]);
const EMO_IDS = new Set(["wave", "dance", "cheer", "sit", "i_stretch", "i_yawn", "i_look", "i_drowsy", "i_shiver", "i_sneeze", "i_mosq", "i_fan", "i_scratch", "i_hum", "pee", "poop", "kiss"]); // อีโมตท่าทางในมัลติเพลเยอร์ (ต้องตรงกับ EMOTES ในเกม) + ท่าว่าง/ท่าง่วง (i_*) ที่เพื่อนเห็น (ต้องตรงกับ IDLE_W ในเกม)
// นาฬิกากลางของห้อง (ซิงก์เฉพาะ "เวลาในวัน"): 1 นาทีเกม = 1 วินาทีจริง, วันของห้อง = 06:00 → 26:00 (1200 นาทีเกม) แล้ววนกลับ 06:00
const CLOCK_RATE = 1.0;
const CLOCK_START = 360;
const CLOCK_LEN = 1200;
const UID_RE = /^[A-Za-z0-9_\-]{6,40}$/;
const MARRY_STAGES = new Set(["date", "wed", "party", "kid", "kiss", "sep", "join"]);
// นอนพร้อมกัน: ถามทุกคนในห้อง (รอได้ 20 วิ) → ทุกคนนอนเสร็จ → เลื่อนนาฬิกาห้องไปเช้า 06:00 ของวันถัดไป
const SLEEP_ASK_MS = 20000;
const SLEEP_ACK_MS = 15000;
// 🏪 สหกรณ์ของห้อง: เป้าหมายร่วมที่หมุนเวียนทีละข้อ (key ต้องตรงกับไอเทมในเกม) • ครบโควตาแล้วเปิดให้รับรางวัลคนละครั้ง ก่อนขึ้นเป้าหมายถัดไปหลังผ่านไป COOP_GAP_MS
const COOP_GOALS = [
  { t: "ตลาดผักสุขใจ", need: { "crop:cabbage": 15, "crop:carrot": 15, "crop:tomato": 15, "crop:cucumber": 15 } },
  { t: "โรงสีข้าวหมู่บ้าน", need: { "crop:rice": 30, "crop:corn": 20, "crop:pumpkin": 10 } },
  { t: "ร้านปลาสดของห้อง", need: { "fish:nin": 8, "fish:chon": 8, "fish:tu": 8, "fish:pu": 6 } },
  { t: "ศูนย์หัตถกรรมผ้าทอ", need: { cloth: 6, indigocloth: 3, marigoldcloth: 3 } },
  { t: "ครัวชุมชน", need: { honey: 10, egg: 20, milk: 10 } },
  { t: "ตลาดเหมืองและป่า", need: { "ore:copper": 20, "ore:iron": 10, "for:mushroom": 10, "for:coconut": 10 } },
];
const COOP_GAP_MS = 10 * 60 * 1000; // รอ done ได้นานพอสำหรับเดินกลับบ้าน + แอนิเมชันนอน (~8 วิ)
const GS_GAMES = ["dino", "catch", "memo"]; // มินิเกมที่มีอันดับห้อง
const MARRY_NO = new Set(["busy", "decline", "taken"]);
const HSK_RE = /^i:player:[A-Za-z0-9_\-]{1,31}$/; // คีย์ซีนห้องนอนในบ้าน (ใช้เลือก "นอนบ้านใคร")
const GRACE_MS = 30000; // หัวห้องหลุด/ออก: รอก่อนปิดห้อง เผื่อเน็ตหลุดแป๊บเดียว
const PVP_RANGE = 100; // px: ระยะห่างสูงสุดที่เซิร์ฟเวอร์ยอมให้ตีโดน (ฝั่งผู้ตีตรวจ 44px เองอีกชั้น เผื่อแลคไว้)
const PVP_GAP = 220; // ms: ตีถี่สุดต่อคู่ผู้ตี→เป้าหมาย
const PVP_DMG_MAX = 40; // ดาเมจสูงสุดต่อการตีหนึ่งครั้ง (กัน client โกงส่งเลขใหญ่)
const DUEL_HP = 100; // HP คงที่ของทั้งคู่ในลานประลอง (เซิร์ฟเวอร์นับเอง ไม่เชื่อ client)
const DUEL_INTRO_MS = 2300; // ms: ช่วงคัตซีนต้นดวล ตี/โดนตีไม่ได้
const DUEL_HEAL_BUDGET = 120; // HP ที่ฟื้นได้รวมต่อดวล (สกิลฟื้น/ดูดเลือด)
const DUEL_INV_MS = 700; // ms: อมตะสั้นๆ หลังโดนตี
const DUEL_MAX_MS = 190000; // ms: ดวลนานสุด (เกินนี้ = เสมอ ส่งกลับที่เดิม)
const DUEL_REQ_MS = 30000; // ms: คำท้าค้างได้นานสุด
const CARRY_RANGE = 160; // px: ระยะสูงสุดที่ขออุ้มได้ (เผื่อแลค)
const STALE_MS = 90000; // ms: ซ็อกเก็ตที่เงียบเกินนี้ = ผีค้าง (ไคลเอนต์ส่งสถานะทุก ≤3 วิ)
const HOME_ID_RE = /^b[0-3]\|[a-z]{2,10}@\d{1,2},\d{1,2}$/; // รหัสของประจำบ้านร่วม เช่น b3|sofa@2,8 (ระดับบ้าน|ชนิด@x,y เดิม)
const HOME_MAX = 60; // จำนวนรายการสูงสุดต่อหมวด (pos/sold) เพื่อให้ข้อความไม่เกิน 4000 ตัวอักษร
const HOME_GAP = 300; // ms: ส่งผังบ้านถี่สุดต่อผู้เล่น
const CAMP_ACTS = new Set(["fire", "story", "grill"]); // ลานแคมป์: ก่อไฟ / เล่าเรื่องผี / ปิ้งปลาแบ่งเพื่อน
const ROOM_MAX = 6; // คนสูงสุดต่อห้อง รวมหัวห้อง (คู่แต่งงานที่อยู่ด้วยกันนับเป็น 1 ที่)

// นับที่นั่ง: คู่แต่งงานที่ยืนยันตรงกันทั้งสองฝั่ง (sp ของแต่ละคนชี้หา uid อีกฝ่าย) นับรวมเป็น 1
function roomUnits(list) {
  let n = list.length;
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j];
      if (a.uid && b.uid && a.sp === b.uid && b.sp === a.uid) n--;
    }
  }
  return n;
}

function cleanLook(look) {
  if (!look || typeof look !== "object") return undefined;
  const out = {};
  for (const k of LOOK_KEYS) {
    const v = look[k];
    if ((typeof v === "string" && v.length <= 24) || typeof v === "number") out[k] = v;
  }
  return out;
}

// ลูกของผู้เล่น (เจ้าของลูกส่งตำแหน่งมากับสถานะ แล้วกระจายให้คู่และเพื่อนในห้องเห็นตรงกัน) — ไม่เก็บใน attachment เพราะมีขีดจำกัดขนาด
function cleanKc(c) {
  if (!c || typeof c !== "object") return 0;
  const x = Number(c.x), y = Number(c.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 0;
  const n = Array.from(String(c.n || "").replace(/[<>&"]/g, "").trim()).slice(0, 8).join("");
  return {
    x: Math.max(-2000, Math.min(20000, Math.round(x))),
    y: Math.max(-2000, Math.min(20000, Math.round(y))),
    d: DIRS[String(c.d || "").toLowerCase()] || "d",
    m: c.m ? 1 : 0,
    u: Math.max(1, Math.min(2.5, Number(c.u) || 1.6)),
    n,
    l: cleanLook(c.l) || undefined,
  };
}

function publicPlayer(a) {
  return {
    id: a.playerId,
    playerId: a.playerId,
    name: a.name || "ผู้เล่น",
    x: a.x,
    y: a.y,
    dir: a.direction || "d",
    direction: a.direction || "d",
    moving: !!a.moving,
    w: a.w !== false,
    sc: a.sc || "w",
    sit: !!a.sit,
    tool: TOOL_IDS.has(a.tool) ? a.tool : "hand",
    tier: Math.max(0, Math.min(4, a.tier | 0)),
    gm: a.gm === 1 ? 1 : 0, // 1 = อุปกรณ์ที่ถือฝังเพชร (ระดับทอง)
    hide: !!a.hide,
    sw: TOOL_IDS.has(a.sw) ? a.sw : "",
    swn: a.swn | 0,
    fx: a.fx | 0,
    kn: a.kn | 0,
    pe: a.pe === 1 || a.pe === 2 ? a.pe : 0,
    ps: PERS_IDS.has(a.ps) ? a.ps : "",
    wc: a.wc === 1 || a.wc === 2 ? a.wc : 0,
    fd: a.fd === 1 ? 1 : 0,
    zz: a.zz === 1 ? 1 : 0,
    tv: a.tv >= 1 && a.tv <= 4 ? a.tv | 0 : 0,
    um: a.um === 1 ? 1 : 0, // ร่มกางตอนฝนตก
    ho: a.ho === 1 ? 1 : 0, // เปิดให้เพื่อนเข้าชมบ้าน
    jn: a.jn | 0, // ตัวนับการกระโดด (เพื่อนเห็นท่ากระโดด)
    bk: a.bk === 1 || a.bk === 2 || a.bk === 3 ? a.bk : 0, // จักรยาน: 1=ขี่ 2=กำลังขึ้น 3=กำลังลง
    bm: a.bm === 1 ? 1 : 0, // 1 = ขี่มอเตอร์ไซค์ (แทนจักรยาน)
    dl: a.dl >= 1 && a.dl <= 3 ? a.dl | 0 : 0, // ไรเดอร์ส่งสุขกำลังมาส่งของ (เพื่อนในซีนเดียวกันเห็นไรเดอร์วาร์ปมา)
    hsk: typeof a.hsk === "string" ? a.hsk : "",
    va: a.va >= 1 && a.va <= 24 ? a.va | 0 : 0, // ทิศมอง 3D (1-24 = 15° ต่อช่อง) ให้เพื่อนเห็นหัวหันตาม
    vp: Math.max(-8, Math.min(8, a.vp | 0)), // ก้ม/เงย 3D
    pst: a.pst === 1 ? 1 : 0,
    pgx: a.pst === 1 ? a.pgx | 0 : 0,
    pgy: a.pst === 1 ? a.pgy | 0 : 0,
    bf: Math.max(0, Math.min(4, a.bf | 0)),
    kk: Number.isInteger(a.kk) && a.kk >= 1 && a.kk <= 12 ? a.kk : 0,
    eat: typeof a.eat === "string" ? a.eat : "",
    ek: typeof a.ek === "string" ? a.ek : "",
    em: EMO_IDS.has(a.em) ? a.em : "",
    rad: Math.max(0, Math.min(9, Number(a.rad) | 0)),
    fish: !!a.fish,
    dn: a.dn === 1 || a.dn === 2 ? a.dn : 0,
    cb: a.dn === 2 && typeof a.cr === "string" ? a.cr.slice(0, 40) : "",
    look: a.look,
    uid: a.uid || "",
  };
}

const FACT_OPS = new Set(["water", "plant", "fert", "harvest", "dig", "clear"]);
const FACT_WHY = new Set(["gone", "season", "off", "busy", "spot"]);
const TRADE_KEY = /^[A-Za-z0-9_:\-]{1,40}$/; // แลกได้ทุกไอเทม (ฝั่งเกมตรวจชื่อไอเทมจริงอีกชั้นตอน commit)

// แสนสุข (โซเชียลในมือถือ): เก็บโพสต์ล่าสุดของห้อง แล้วส่งให้ทุกคนที่ออนไลน์ + คนที่เพิ่งเข้าห้อง
const SOC_MAX = 40;
const SOC_LEN = 200;
const SOC_GAP = 2000;

function cleanSocText(t) {
  return maskBad(Array.from(String(t || "").replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e]/g, " ").replace(/\s+/g, " ").trim()).slice(0, SOC_LEN).join(""));
}

function publicPost(p, key) {
  const lkb = Array.isArray(p.lkb) ? p.lkb : [];
  return { id: p.id, pid: p.pid, uid: p.uid || "", name: p.name || "ผู้เล่น", text: p.text, t: p.t, lk: lkb.length, me: !!key && lkb.includes(key) };
}

function cleanOffer(d) {
  const money = 0; // เงินไม่แลกผ่านหน้าแลกของแล้ว ใช้ "โอนให้เพื่อน" ในแอปธนาคาร
  const items = {};
  if (d.items && typeof d.items === "object") {
    for (const k of Object.keys(d.items).slice(0, 60)) {
      const n = Math.max(0, Math.min(9999, Math.floor(Number(d.items[k]) || 0)));
      if (n > 0 && TRADE_KEY.test(k)) items[k] = n;
    }
  }
  return { money, items };
}

export class GameRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx = ctx;
    this.env = env;
    this.pvp = false; // โหมด PvP ของห้อง (หัวห้องเปิด/ปิด)
    this.pvpT = new Map();
    this.pvpK = new Map();
    // จุดเริ่มนาฬิกาของห้อง เก็บถาวรครั้งเดียว (ห้องค้างนานก็ไม่เพี้ยน เพราะคำนวณจาก Date.now() เสมอ)
    ctx.blockConcurrencyWhile(async () => {
      let e = await ctx.storage.get("epoch");
      if (typeof e !== "number") {
        e = Date.now();
        await ctx.storage.put("epoch", e);
      }
      this.epoch = e;
      let rid = await ctx.storage.get("rid"); // รหัสประจำห้อง: เปลี่ยนทุกครั้งที่สร้าง/รีเซ็ตห้อง (กันเลขวันห้องซ้ำกับเซฟเก่า)
      if (typeof rid !== "string" || !rid) { rid = crypto.randomUUID().slice(0, 8); await ctx.storage.put("rid", rid); }
      this.rid = rid;
      // วันที่ในเกมของ "หัวห้อง" ตอนสร้างห้อง (เก็บเป็น bd = วันหัวห้อง - เลขวันของห้อง) → วันห้อง = bd + k
      const bd = await ctx.storage.get("bd");
      this.bd = typeof bd === "number" ? bd : null;
      this.coop = (await ctx.storage.get("coop")) || null;
      this.jb = (await ctx.storage.get("jb")) || null; // วิทยุห้อง (MP3 ที่หัวห้อง/แอดมินเปิด)
      this.pvp = false; // PvP กลางเมืองยกเลิกแล้ว: ใช้ระบบท้าดวลที่ลานประลองแทน
    });
  }

  timeMsg(rst) {
    return { type: "time", epoch: this.epoch, now: Date.now(), rate: CLOCK_RATE, start: CLOCK_START, len: CLOCK_LEN, bd: this.bd ?? null, rid: this.rid || "", rst: rst ? 1 : 0 };
  }

  async fetch(request) {
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      const pth = new URL(request.url).pathname;
      if (pth === "/__kick" && request.method === "POST") { // เรียกจาก index.js เมื่อแอดมินล็อกเกม: ตัดคนที่ไม่ใช่แอดมินออก
        for (const w of this.ctx.getWebSockets()) {
          const a = w.deserializeAttachment();
          if (a && a.adm !== 1) { try { w.close(4007, "locked"); } catch {} }
        }
        return new Response("ok");
      }
      if (pth === "/__who" && request.method === "POST") { // index.js ถามว่า uid เหล่านี้อยู่ในห้องนี้ไหม (ใช้โชว์สถานะเพื่อน)
        let d = {}; try { d = await request.json(); } catch {}
        const want = new Set(Array.isArray(d.uids) ? d.uids.slice(0, 60).map(String) : []);
        const here = [];
        for (const w of this.ctx.getWebSockets()) {
          const a = w.deserializeAttachment();
          if (!a || !a.playerId || a.tb) continue;
          const u = a.uid || (a.pf && a.pf.u) || "";
          if (u && want.has(u) && !here.includes(u)) here.push(u);
        }
        return Response.json({ here });
      }
      if (pth === "/__mute" && request.method === "POST") { // เรียกจาก index.js เมื่อแอดมินปิดเสียง: ตั้ง/ยกเลิกเวลาปิดเสียงให้ซ็อกเก็ตของบัญชี (uid) หรือผู้เล่นที่ไม่ล็อกอิน (pid)
        let d = {}; try { d = await request.json(); } catch {}
        const until = Math.max(0, Number(d.until) || 0);
        let n = 0;
        for (const w of this.ctx.getWebSockets()) {
          const a = w.deserializeAttachment();
          if (!a || !a.playerId) continue;
          if ((d.uid && a.pf && a.pf.u === d.uid) || (d.pid && a.playerId === d.pid)) { try { w.serializeAttachment({ ...a, mu: until }); n++; } catch {} if (until) try { w.send(JSON.stringify({ type: "muted", until })); } catch {} }
        }
        return Response.json({ ok: true, n });
      }
      if (pth === "/api/notice" || pth === "/api/admin") return this.noticeApi(request, pth);
      if (pth.startsWith("/api/likhit/")) return this.likhitApi(request, pth);
      if (new URL(request.url).pathname.endsWith("/status")) {
        this.sweepStale();
        const host = await this.getHost();
        // ชื่อหัวห้อง: ใช้ชื่อจากการเชื่อมต่อปัจจุบันก่อน (ล่าสุดสุด) ไม่งั้นใช้ชื่อที่จำไว้ตอนสร้างห้อง
        let hostName = host?.name || "";
        if (host) {
          for (const w of this.ctx.getWebSockets()) {
            const a = w.deserializeAttachment();
            if (a && (a.playerId === host.playerId || (host.uid && a.uid === host.uid)) && a.name) { hostName = a.name; break; }
          }
        }
        const atts = this.ctx.getWebSockets().map((w) => w.deserializeAttachment()).filter((a) => a && a.playerId);
        const seats = roomUnits(atts) + this.botSeats(); // ที่นั่งที่ใช้จริง (คู่แต่งงานนับ 1) ตรงกับที่ตัดคนเข้าห้อง
        return Response.json({ online: atts.length, seats, host: !!host, hostName }, { headers: { "Cache-Control": "no-store" } });
      }
      return new Response("WebSocket endpoint | room.js v10 (stale-sweep + admin-close + room-cap-5 + pet + buff + mask-look + skills + uid-lock + room clock + marriage + sleep-together + sleep-house/slots + saensuk social + shared-farm view + duel-arena + carry)", { status: 426 });
    }

    const url = new URL(request.url);
    // ยูแสนสุขทั่วโลก: ซ็อกเก็ตพิเศษ (mode=tube) ใช้ห้องกลางห้องเดียว ไม่ต้องมีหัวห้อง ไม่นับเป็นผู้เล่น
    if (url.searchParams.get("mode") === "tube") {
      const tp = new WebSocketPair();
      const tid = String(url.searchParams.get("player") || crypto.randomUUID()).slice(0, 40);
      const tuid = UID_RE.test(url.searchParams.get("uid") || "") ? url.searchParams.get("uid") : "";
      this.ctx.acceptWebSocket(tp[1], ["tube"]);
      tp[1].serializeAttachment({ tb: 1, playerId: tid, uid: tuid, name: (url.searchParams.get("name") || "ผู้เล่น").slice(0, 16) });
      const tv = ((await this.ctx.storage.get("tube")) || []).map(({ lkb, ...r }) => r);
      tp[1].send(JSON.stringify({ type: "tube", act: "list", v: tv }));
      tp[1].send(JSON.stringify({ type: "tube", act: "lives", v: this.livesList() }));
      try {
        const sl = await this.ctx.storage.list({ prefix: "tubesubs:", limit: 400 });
        const sv = {};
        for (const [k, v] of sl) sv[k.slice(9)] = Array.isArray(v) ? v.length : 0;
        tp[1].send(JSON.stringify({ type: "tube", act: "subs", v: sv }));
      } catch {}
      return new Response(null, { status: 101, webSocket: tp[0] });
    }
    const playerId = (url.searchParams.get("player") || crypto.randomUUID()).slice(0, 40);
    const name0 = (url.searchParams.get("name") || "ผู้เล่น").slice(0, 16), name = hasBad(name0) ? "ผู้เล่น" : name0;
    const rid = decodeURIComponent(url.pathname.split("/")[2] || "").slice(0, 20);
    const muHdr = Math.max(0, Number(request.headers.get("x-auth-mute")) || 0);

    // uid = ไอดีถาวรในเซฟ: 1 uid เชื่อมต่อได้ครั้งเดียว ใหม่เข้ามา → เตะอันเก่าออก (กันเปิดสองแท็บ/สองเครื่องแล้วแลกของกันเองปั๊มของ)
    const authUid = request.headers.get("x-auth-uid") || ""; // ตัวตนที่ตรวจแล้ว (ล็อกอิน) — ใช้แทน uid จากไคลเอนต์เสมอ
    const isAdm = authUid && request.headers.get("x-auth-role") === "admin" ? 1 : 0;
    const uidRaw = authUid || url.searchParams.get("uid") || "";
    const uid = UID_RE.test(uidRaw) ? uidRaw : "";
    const spRaw = url.searchParams.get("sp") || "";
    const sp = UID_RE.test(spRaw) ? spRaw : "";

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];

    // สร้างห้อง (create) = เป็นหัวห้อง สร้างซ้ำไม่ได้ / เข้าห้อง (join) = ต้องมีหัวห้องอยู่ และห้องไม่เต็ม
    // ตรวจก่อนเตะการเชื่อมต่อเก่า เพื่อไม่ให้คำขอที่ถูกปฏิเสธไปทำลายการเชื่อมต่อเดิมของตัวเอง
    const mode = url.searchParams.get("mode") === "create" ? "create" : "join";
    const host = await this.getHost();
    const isHost = !!host && (host.playerId === playerId || (!!uid && host.uid === uid));
    const reject = (code, reason) => {
      server.accept();
      try { server.close(code, reason); } catch {}
      return new Response(null, { status: 101, webSocket: client });
    };
    if (isHost) {
      if (host.gone) {
        await this.ctx.storage.put("host", { ...host, gone: null });
        await this.ctx.storage.deleteAlarm();
      }
    } else if (mode === "create") {
      if (host) return reject(4002, "room-exists");
      await this.ctx.storage.put("host", { playerId, uid, name, gone: null });
      await this.clearVisited(); // ห้องใหม่ = ทุกคนนับเป็นเข้าห้องครั้งแรกอีกครั้ง
      // ห้องใหม่ = เริ่มนาฬิกาใหม่เสมอ: เวลา 06:00 ของวันห้องที่ 0 (ไม่ใช้เวลาเก่าของห้องก่อนหน้า)
      this.epoch = Date.now();
      await this.ctx.storage.put("epoch", this.epoch);
      this.rid = crypto.randomUUID().slice(0, 8); await this.ctx.storage.put("rid", this.rid);
      this.sl = null; // เคลียร์สถานะนอนค้างจากห้องเก่า
      this.jb = null;
      await this.ctx.storage.delete("jb");
      // จำ "วันที่" ของหัวห้อง เพื่อให้ทุกคนที่เข้าห้องเห็นปฏิทินตรงกับหัวห้อง (k = 0 เพราะเพิ่งเริ่มนาฬิกา)
      const dayRaw = Math.floor(Number(url.searchParams.get("day")));
      if (Number.isFinite(dayRaw) && dayRaw >= 1 && dayRaw <= 99999) {
        this.bd = dayRaw;
        await this.ctx.storage.put("bd", this.bd);
      } else {
        this.bd = null;
        await this.ctx.storage.delete("bd");
      }
    } else {
      if (!host) return reject(4003, "no-host");
      this.sweepStale();
      const others = new Map();
      for (const w of this.ctx.getWebSockets()) {
        const a = w.deserializeAttachment();
        if (!a?.playerId) continue;
        if (a.playerId === playerId || (uid && a.uid === uid)) continue;
        others.set(a.playerId, a);
      }
      if (roomUnits([...others.values(), { playerId, uid, sp }]) + this.botSeats() > ROOM_MAX) return reject(4004, "full");
    }

    for (const old of this.ctx.getWebSockets()) {
      const a = old.deserializeAttachment();
      if (a?.playerId === playerId) {
        try { old.close(4001, "replaced"); } catch {}
      } else if (uid && a?.uid === uid) {
        try { old.close(4001, "uid-in-use"); } catch {}
      }
    }

    this.ctx.acceptWebSocket(server);
    let pfx = null;
    if (authUid) {
      let nk = "", em = "";
      try { nk = decodeURIComponent(request.headers.get("x-auth-nick") || ""); em = decodeURIComponent(request.headers.get("x-auth-emoji") || ""); } catch {}
      const co = request.headers.get("x-auth-color") || "";
      pfx = { u: authUid, n: nk.slice(0, 16), e: Array.from(em).slice(0, 8).join(""), c: /^#[0-9a-f]{6}$/i.test(co) ? co : "", p: request.headers.get("x-auth-pic") ? 1 : 0 };
    }
    server.serializeAttachment({ playerId, name, uid, sp, ls: Date.now(), adm: isAdm, av: authUid ? 1 : 0, pf: pfx, rid, mu: muHdr > Date.now() ? muHdr : 0 });

    const players = this.ctx
      .getWebSockets()
      .filter((ws) => ws !== server)
      .map((ws) => ws.deserializeAttachment())
      .filter((a) => a && !a.tb && a.playerId && a.playerId !== playerId && !(uid && a.uid === uid) && Number.isFinite(a.x) && Number.isFinite(a.y))
      .map((a) => { const o = publicPlayer(a); if (a.pf) o.pf = a.pf; return o; })
      .concat(this.botList());

    // เข้าห้องนี้ครั้งแรกหรือไม่ (ไคลเอนต์ใช้เล่นคัทซีนรถสองแถวมาส่ง) — จำตาม uid ในเซฟ ต่อเน็ตหลุดแล้วกลับมาไม่นับเป็นครั้งแรก
    let first = false;
    if (uid) {
      try {
        const vk = "vis:" + uid;
        if (!(await this.ctx.storage.get(vk))) {
          first = true;
          await this.ctx.storage.put(vk, 1);
        }
      } catch {}
    }
    server.send(JSON.stringify({ type: "welcome", playerId, players, first }));
    server.send(JSON.stringify({ type: "player:list", players }));
    server.send(JSON.stringify(this.timeMsg()));
    if (this.jb) server.send(JSON.stringify(this.jbMsg()));
    try { server.send(JSON.stringify(this.coopMsg(await this.coopState()))); } catch {}
    {
      const h2 = await this.getHost();
      const amHost = !!h2 && (h2.playerId === playerId || (!!uid && h2.uid === uid));
      let hostName = h2?.name || "";
      if (h2) {
        for (const w of this.ctx.getWebSockets()) {
          const at = w.deserializeAttachment();
          if (at && (at.playerId === h2.playerId || (h2.uid && at.uid === h2.uid)) && at.name) { hostName = at.name; break; }
        }
        if (amHost && name) hostName = name;
      }
      server.send(JSON.stringify({ type: "pvp", on: !!this.pvp, host: amHost, hostName: String(hostName || "").slice(0, 24), hostUid: String(h2?.uid || "").slice(0, 40) }));
    }
    try {
      const posts = (await this.ctx.storage.get("posts")) || [];
      server.send(JSON.stringify({ type: "social:list", posts: posts.map((p) => publicPost(p, uid || playerId)) }));
    } catch {}
    if (uid) {
      try {
        const pend = await this.ctx.storage.list({ prefix: "dv:" + uid + ":" });
        for (const [k, v] of pend) {
          server.send(JSON.stringify({ type: "divorce", uid: k.split(":")[2], name: v?.name || "ผู้เล่น" }));
          await this.ctx.storage.delete(k);
        }
      } catch {}
    }
    this.broadcast({ type: "player:join", player: { id: playerId, playerId, name, ...(pfx ? { pf: pfx } : {}) } }, server);

    return new Response(null, { status: 101, webSocket: client });
  }

  // ประกาศหน้าแรก (อัปเดต/ปิดปรับปรุง) — อ่านได้ทุกคน, แก้ได้เฉพาะแอดมิน (ตรวจรหัสที่เซิร์ฟเวอร์ ไม่ได้อยู่ในหน้าเว็บ)
  // สิทธิ์แอดมิน = บัญชีที่ล็อกอินแล้วและมี role admin (ตรวจที่ src/index.js จากคุกกี้ session) — ไม่มีรหัสผ่านในโค้ดอีกต่อไป
  async adminCheck(_pw, isAdm) {
    return isAdm ? { ok: true } : { ok: false, err: "pw" };
  }

  jbMsg() {
    const j = this.jb;
    return { type: "jb", url: j?.url || "", title: j?.title || "", by: j?.by || "", startAt: j?.startAt || 0, now: Date.now() };
  }

  // วิทยุห้อง: เฉพาะหัวห้อง (หรือแอดมินที่ใส่รหัส) ตั้ง/หยุดเพลงได้ ทุกคนในห้องเล่นเพลงเดียวกันที่ตำแหน่งเดียวกัน
  async handleJb(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId) return;
    const err = (e, extra) => { try { ws.send(JSON.stringify({ type: "jb:err", err: e, ...(extra || {}) })); } catch {} };
    const host = await this.getHost();
    let ok = !!host && (host.playerId === me.playerId || (!!host.uid && me.uid === host.uid));
    if (!ok) {
      const r = await this.adminCheck(null, me.adm === 1);
      if (!r.ok) return err("perm");
    }
    const now = Date.now();
    if (this.jbT && now - this.jbT < 1500) return; // กันกดรัว
    this.jbT = now;
    if (d.type === "jb:stop") {
      this.jb = null;
      await this.ctx.storage.delete("jb");
      this.broadcast(this.jbMsg());
      return;
    }
    const url = String(d.url || "").trim();
    let okUrl = false;
    try { okUrl = url.length <= 600 && !/[\s\u0000-\u001f]/.test(url) && new URL(url).protocol === "https:"; } catch {}
    // ไฟล์เพลงที่วางในโฟลเดอร์ music/ ของเว็บเอง (เช่น /music/song1.mp3) ใช้แทนลิงก์ได้
    if (!okUrl) okUrl = /^\/music\/[A-Za-z0-9_.-]{1,80}\.(mp3|ogg|m4a|wav|opus)$/i.test(url);
    if (!okUrl) return err("url");
    const title = maskBad(Array.from(String(d.title || "").replace(/[\u0000-\u001f\u007f]/g, " ").trim()).slice(0, 40).join(""));
    this.jb = { url, title, by: String(me.name || "หัวห้อง").slice(0, 16), startAt: now };
    await this.ctx.storage.put("jb", this.jb);
    this.broadcast(this.jbMsg());
  }

  // 🎲 ลิขิตชีวิต: นับคนออนไลน์ (heartbeat) + สถิติรวมของทุกคน + อันดับ
  // ใช้ DO ตัวเดียว (__likhit__) เก็บสถิติ • ไม่ต้องเพิ่ม binding/migration ใหม่
  async likhitApi(request, pth) {
    const H = { "Cache-Control": "no-store" };
    const now = Date.now();
    const ONLINE_MS = 75000; // ไม่ส่ง ping เกินนี้ = ออฟไลน์
    const day = new Date(now + 7 * 3600000).toISOString().slice(0, 10); // วันตามเวลาไทย
    if (!this.lkP) this.lkP = new Map(); // cid -> {t, age}
    if (!this.lkD) this.lkD = { day, set: new Set() }; // ผู้เล่นไม่ซ้ำวันนี้
    if (this.lkD.day !== day) this.lkD = { day, set: new Set() };
    let st = this.lkS || (this.lkS = (await this.ctx.storage.get("lk")) || {
      lives: 0, ageSum: 0, maxAge: 0, players: 0, peak: 0, peakAt: 0,
      causes: {}, jobs: {}, countries: {}, rich: [], old: [], recent: [], seen: {},
    });
    const DAY = 86400000;
    const fresh = () => ({ lives: 0, ageSum: 0, maxAge: 0, players: 0, peak: 0, peakAt: 0, causes: {}, jobs: {}, countries: {}, rich: [], old: [], recent: [], seen: {} });
    let cfgDirty = false;
    if (typeof st.autoDays !== "number") { st.autoDays = 7; cfgDirty = true; } // ค่าเริ่มต้น: รีเซ็ตทุก 7 วัน (แอดมินตั้งได้ 0 = ปิด)
    if (!st.resetAt) { st.resetAt = now; cfgDirty = true; }
    if (st.autoDays > 0 && now - st.resetAt >= st.autoDays * DAY) {
      const per = st.autoDays * DAY;
      const keep = { autoDays: st.autoDays, resetAt: st.resetAt + Math.floor((now - st.resetAt) / per) * per }; // เลื่อนตามรอบ ไม่เพี้ยนเวลา
      st = this.lkS = { ...fresh(), ...keep }; this.lkE = new Map(); cfgDirty = true;
    }
    if (cfgDirty) await this.ctx.storage.put("lk", st);
    const online = () => { for (const [k, v] of this.lkP) if (now - v.t > ONLINE_MS) this.lkP.delete(k); return this.lkP.size; };
    const save = () => this.ctx.storage.put("lk", st);
    const clip = (v, n) => Array.from(String(v || "").replace(/[\u0000-\u001f\u007f<>&"]/g, " ").trim()).slice(0, n).join("");
    const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
    const cleanName = (v, n, adm) => { let x = clip(v, n) || "ผู้เล่น"; if (hasBad(x)) x = "ผู้เล่น"; if (!adm && /admin|แอดมิน|แอดมิ|ผู้ดูแล|moderator/i.test(x.replace(/[\s._\-*]/g, ""))) x = "ผู้เล่น"; return x; };
    const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, c]) => ({ k, c }));

    // 💬 แชทรวมของลิขิตชีวิต: เก็บ 60 ข้อความล่าสุด
    const chat = this.lkC || (this.lkC = (await this.ctx.storage.get("lkc")) || { seq: 0, msgs: [] });
    { // ลบข้อความเก่าอัตโนมัติตามรอบที่แอดมินตั้ง (chat.ttl = จำนวนวัน, 0 = ปิด)
      const lim = (chat.ttl | 0) > 0 ? Date.now() - chat.ttl * 864e5 : 0;
      if (lim && chat.msgs.some((m) => m.t < lim)) { chat.msgs = chat.msgs.filter((m) => m.t >= lim); await this.ctx.storage.put("lkc", chat); }
    }
    const fnv = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
    if (pth === "/api/likhit/chat" && request.method === "GET") {
      const q = new URL(request.url).searchParams;
      const since = num(q.get("since"), 0, 1e12), me = UID_RE.test(q.get("cid") || "") ? fnv(q.get("cid")) : "";
      return Response.json({ seq: chat.seq, online: online(), msgs: chat.msgs.filter((m) => m.id > since).map((m) => ({ id: m.id, n: m.n, tt: m.tt || "", x: m.x, t: m.t, a: !!m.a, me: !!me && m.u === me })) }, { headers: H });
    }

    // 👥 ทำเนียบผู้เล่น: โปรไฟล์ตัวละครล่าสุดของทุกคน (เห็นได้แม้เจ้าตัวออฟไลน์) + เพื่อน
    // ไม่เปิดเผย cid จริง ใช้ u = แฮชของ cid เป็นรหัสสาธารณะ
    const pf = this.lkF || (this.lkF = new Map(Object.entries((await this.ctx.storage.get("lkpf")) || {})));
    const fr = this.lkR || (this.lkR = (await this.ctx.storage.get("lkfr")) || {});
    const byU = (u) => { for (const [c, v] of pf) if (v.u === u) return c; return ""; };
    const pub = (c, v, me) => ({ u: v.u, name: v.name, tt: v.tt || "", age: v.age, alive: v.alive, g: v.g, job: v.job, country: v.country, ap: v.ap, fame: v.fame, fans: v.fans, worth: v.worth, t: v.t, online: this.lkP.has(c) && now - this.lkP.get(c).t <= ONLINE_MS, friend: !!me && (fr[me] || []).includes(v.u) });
    const cleanAp = (a) => { const o = {}; if (a && typeof a === "object") for (const [k, v] of Object.entries(a).slice(0, 16)) if (/^[a-z]{1,8}$/i.test(k)) { if (typeof v === "string" && /^[#A-Za-z0-9]{1,12}$/.test(v)) o[k] = v; /* กัน XSS: ค่าสี/ทรงผมเท่านั้น */ else if (typeof v === "number" || typeof v === "boolean") o[k] = v; } return o; };
    const savePf = async (force) => { if (!force && now - (this.lkPs || 0) < 60000) return; this.lkPs = now; if (pf.size > 600) { const old = [...pf.entries()].sort((a, b) => a[1].t - b[1].t).slice(0, pf.size - 600); for (const [c] of old) pf.delete(c); } await this.ctx.storage.put("lkpf", Object.fromEntries(pf)); };
    if (pth === "/api/likhit/players" && request.method === "GET") {
      const me = new URL(request.url).searchParams.get("cid") || "";
      const list = [...pf.entries()].filter(([c]) => c !== me).map(([c, v]) => pub(c, v, me));
      list.sort((a, b) => (b.friend - a.friend) || (b.online - a.online) || (b.t - a.t));
      return Response.json({ players: list.slice(0, 60), total: pf.size, online: online() }, { headers: H });
    }
    if (pth === "/api/likhit/friends" && request.method === "GET") {
      const me = new URL(request.url).searchParams.get("cid") || "";
      const list = (fr[me] || []).map((u) => { const c = byU(u); return c ? pub(c, pf.get(c), me) : null; }).filter(Boolean);
      return Response.json({ friends: list }, { headers: H });
    }

    if (pth === "/api/likhit/stats") {
      const on = online();
      const ages = [...this.lkP.values()].map((v) => v.age).filter((a) => a >= 0);
      return Response.json({
        online: on, peak: st.peak, peakAt: st.peakAt, today: this.lkD.set.size, players: st.players,
        lives: st.lives, avgAge: st.lives ? Math.round((st.ageSum / st.lives) * 10) / 10 : 0, maxAge: st.maxAge,
        causes: top(st.causes, 5), jobs: top(st.jobs, 5), countries: top(st.countries, 5),
        rich: st.rich, old: st.old, recent: st.recent,
        seq: chat.seq,
        resetAt: st.resetAt, autoDays: st.autoDays, nextReset: st.autoDays > 0 ? st.resetAt + st.autoDays * DAY : 0,
        playingAvgAge: ages.length ? Math.round(ages.reduce((a, b) => a + b, 0) / ages.length) : 0,
      }, { headers: H });
    }

    if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
    let d;
    try { d = await request.json(); } catch { return Response.json({ ok: false }, { status: 400, headers: H }); }

    if (pth === "/api/likhit/admin") { // แอดมิน: ดู/ตั้งรอบรีเซ็ตอัตโนมัติ/รีเซ็ตทันที (ใช้รหัสเดียวกับประกาศ)
      const a = await this.adminCheck(null, request.headers.get("x-auth-role") === "admin");
      if (!a.ok) return Response.json(a, { status: 401, headers: H });
      if (d.op === "reset") {
        st = this.lkS = { ...fresh(), autoDays: st.autoDays, resetAt: now }; this.lkE = new Map();
        await save();
      } else if (d.op === "chatclear") {
        chat.msgs = []; await this.ctx.storage.put("lkc", chat);
      } else if (d.op === "chatttl") {
        chat.ttl = num(d.days, 0, 365); await this.ctx.storage.put("lkc", chat);
      } else if (d.op === "chatdel") {
        chat.msgs = chat.msgs.filter((m) => m.id !== num(d.id, 0, 1e12)); await this.ctx.storage.put("lkc", chat);
      } else if (d.op === "give") { // ส่งเงินให้ผู้เล่น: to = รหัสสาธารณะ (u) หรือ "all"
        const amt = Math.max(1, Math.min(1e9, Math.round(Number(d.money) || 0)));
        const gf = this.lkG || (this.lkG = (await this.ctx.storage.get("lkgift")) || {});
        const targets = d.to === "all" ? [...pf.keys()] : (byU(String(d.to || "")) ? [byU(String(d.to))] : []);
        if (!targets.length) return Response.json({ ok: false, err: "nf" }, { status: 404, headers: H });
        for (const c of targets) { const g = gf[c] || (gf[c] = { m: 0, n: 0 }); g.m = Math.min(1e10, g.m + amt); g.n++; }
        await this.ctx.storage.put("lkgift", gf);
        return Response.json({ ok: true, sent: targets.length, autoDays: st.autoDays, chatTtl: chat.ttl | 0, resetAt: st.resetAt, lives: st.lives, players: st.players }, { headers: H });
      } else if (d.op === "auto") {
        const days = Math.max(0, Math.min(365, Math.floor(Number(d.days) || 0))); // 0 = ปิดรีเซ็ตอัตโนมัติ
        st.autoDays = days; st.resetAt = now; // นับรอบใหม่ตั้งแต่ตอนตั้งค่า
        await save();
      }
      return Response.json({ ok: true, autoDays: st.autoDays, chatTtl: chat.ttl | 0, resetAt: st.resetAt, lives: st.lives, players: st.players }, { headers: H });
    }
    const cid = String(d.cid || "");
    if (!UID_RE.test(cid)) return Response.json({ ok: false, err: "cid" }, { status: 400, headers: H });

    if (pth === "/api/likhit/ping") {
      const prev = this.lkP.get(cid);
      this.lkP.set(cid, { t: now, age: num(d.age, -1, 130) });
      if (d.p && typeof d.p === "object") { // โปรไฟล์ตัวละครล่าสุด
        const q = d.p;
        pf.set(cid, { u: fnv(cid), name: cleanName(q.name, 24), tt: q.tt ? cleanName(q.tt, 24, false) : "", age: num(q.age, 0, 130), alive: q.alive !== false, g: q.g === "F" ? "F" : "M", job: clip(q.job, 24), country: clip(q.country, 20), ap: cleanAp(q.ap), fame: num(q.fame, 0, 100), fans: num(q.fans, 0, 5e6), worth: num(q.worth, -1e12, 1e13), t: now });
        await savePf(false);
      }
      this.lkD.set.add(cid);
      let dirty = false;
      if (!st.seen[cid]) { // นับผู้เล่นไม่ซ้ำตลอดกาล (เก็บ id สั้นๆ สูงสุด 5000 ราย)
        st.players++;
        if (Object.keys(st.seen).length < 5000) st.seen[cid] = 1;
        dirty = true;
      }
      const on = online();
      if (on > st.peak) { st.peak = on; st.peakAt = now; dirty = true; }
      if (dirty) await save();
      return Response.json({ ok: true, online: on, new: !prev, seq: chat.seq }, { headers: H });
    }

    if (pth === "/api/likhit/claim") { // ผู้เล่นรับของขวัญจากแอดมินที่รอไว้ (รับครั้งเดียวแล้วลบ)
      const gf = this.lkG || (this.lkG = (await this.ctx.storage.get("lkgift")) || {});
      const g = gf[cid];
      if (!g) return Response.json({ ok: true, m: 0, n: 0 }, { headers: H });
      delete gf[cid]; await this.ctx.storage.put("lkgift", gf);
      return Response.json({ ok: true, m: g.m, n: g.n }, { headers: H });
    }

    if (pth === "/api/likhit/chat") {
      const text = maskBad(clip(d.text, 120));
      if (!text) return Response.json({ ok: false, err: "empty" }, { status: 400, headers: H });
      if ((Number(request.headers.get("x-auth-mute")) || 0) > now) return Response.json({ ok: false, err: "muted" }, { status: 403, headers: H });
      if (!this.lkT) this.lkT = new Map();
      const prev = this.lkT.get(cid);
      if (prev && now - prev.t < 1500) return Response.json({ ok: false, err: "slow" }, { status: 429, headers: H });
      if (prev && prev.x === text && now - prev.t < 30000) return Response.json({ ok: false, err: "dup" }, { status: 429, headers: H });
      this.lkT.set(cid, { t: now, x: text });
      if (this.lkT.size > 2000) this.lkT.clear();
      const isAdm = request.headers.get("x-auth-role") === "admin"; // แอดมินจริง = ล็อกอินบัญชีแอดมิน จึงได้ป้าย ADMIN
      const m = { id: ++chat.seq, u: fnv(cid), n: cleanName(d.name, 16, isAdm), x: text, t: now, a: isAdm ? 1 : 0, tt: d.tt ? cleanName(d.tt, 24, false) : "" };
      chat.msgs = [...chat.msgs, m].slice(-60);
      this.lkP.set(cid, { t: now, age: this.lkP.get(cid)?.age ?? -1 }); // คนที่พิมพ์แชทถือว่าออนไลน์
      await this.ctx.storage.put("lkc", chat);
      return Response.json({ ok: true, id: m.id, seq: chat.seq }, { headers: H });
    }

    if (pth === "/api/likhit/friend") {
      const to = byU(String(d.to || "")), meU = fnv(cid);
      if (!to || to === cid || !pf.has(cid)) return Response.json({ ok: false, err: "nf" }, { status: 404, headers: H });
      const toU = pf.get(to).u, a = fr[cid] || (fr[cid] = []), b = fr[to] || (fr[to] = []);
      if (d.op === "del") { fr[cid] = a.filter((x) => x !== toU); fr[to] = b.filter((x) => x !== meU); }
      else { if (a.length >= 100 || b.length >= 100) return Response.json({ ok: false, err: "full" }, { status: 400, headers: H }); if (!a.includes(toU)) a.push(toU); if (!b.includes(meU)) b.push(meU); }
      await this.ctx.storage.put("lkfr", fr);
      return Response.json({ ok: true }, { headers: H });
    }

    if (pth === "/api/likhit/end") {
      // กันยิงรัว: 1 ชีวิตต่อ cid ทุก 20 วินาที
      const last = this.lkE?.get(cid) || 0;
      if (!this.lkE) this.lkE = new Map();
      if (now - last < 20000) return Response.json({ ok: false, err: "slow" }, { status: 429, headers: H });
      this.lkE.set(cid, now);
      if (this.lkE.size > 2000) this.lkE.clear();
      const age = num(d.age, 0, 130);
      const worth = num(d.worth, -1e12, 1e13);
      const name = clip(d.name, 24) || "ไม่ระบุชื่อ";
      const cause = clip(d.cause, 40) || "ไม่ทราบสาเหตุ";
      const job = clip(d.job, 24) || "ไม่มีอาชีพ";
      const country = clip(d.country, 20) || "ไทย";
      const kids = num(d.kids, 0, 50);
      st.lives++; st.ageSum += age; if (age > st.maxAge) st.maxAge = age;
      const bump = (o, k) => { o[k] = (o[k] || 0) + 1; if (Object.keys(o).length > 120) { const keep = top(o, 60); for (const x of Object.keys(o)) delete o[x]; keep.forEach((x) => (o[x.k] = x.c)); } };
      bump(st.causes, cause); bump(st.jobs, job); bump(st.countries, country);
      const row = { name, age, worth, cause, job, country, kids, t: now };
      st.rich = [...st.rich, row].sort((a, b) => b.worth - a.worth).slice(0, 10);
      st.old = [...st.old, row].sort((a, b) => b.age - a.age).slice(0, 10);
      st.recent = [row, ...st.recent].slice(0, 8);
      await save();
      return Response.json({ ok: true, lives: st.lives }, { headers: H });
    }
    return new Response("Not Found", { status: 404 });
  }

  async noticeApi(request, pth) {
    const H = { "Cache-Control": "no-store" };
    const items = (await this.ctx.storage.get("notice")) || [];
    if (pth === "/api/notice") return Response.json({ items }, { headers: H });
    if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
    let d;
    try { d = await request.json(); } catch { return Response.json({ ok: false, err: "bad" }, { status: 400, headers: H }); }
    const now = Date.now();
    if (request.headers.get("x-auth-role") !== "admin") return Response.json({ ok: false, err: "pw" }, { status: 401, headers: H });
    let list = items;
    if (d.op === "add") {
      const text = Array.from(String(d.text || "").replace(/[\u0000-\u001f\u007f]/g, " ").trim()).slice(0, 500).join("");
      const k = d.k === "maint" || d.k === "update" ? d.k : "info";
      // at = เวลาที่แอดมินตั้งเอง (ms) — ไม่ใส่/ผิดรูปแบบ/ห่างเกิน 1 ปี → ใช้เวลาปัจจุบัน
      let at = Number(d.at);
      if (!Number.isFinite(at) || Math.abs(at - now) > 366 * 86400000) at = now;
      if (text) list = [{ id: crypto.randomUUID().slice(0, 8), k, text, t: now, at: Math.round(at) }, ...items].slice(0, 50);
    } else if (d.op === "del") {
      list = items.filter((x) => x.id !== String(d.id || ""));
    } else if (d.op === "clear") {
      list = [];
    }
    if (list !== items) await this.ctx.storage.put("notice", list);
    return Response.json({ ok: true, items: list }, { headers: H });
  }

  async getHost() {
    const h = await this.ctx.storage.get("host");
    if (!h) return null;
    if (h.gone && Date.now() - h.gone > GRACE_MS + 2000) return null; // เลยเวลารอแล้ว (alarm จะปิดห้อง)
    return h;
  }

  // หัวห้องออกจริง (ไม่มีการเชื่อมต่ออื่นของหัวห้องเหลืออยู่) → เริ่มนับถอยหลังปิดห้อง
  async hostLeft(player, leaving) {
    const host = await this.ctx.storage.get("host");
    if (!host || host.gone) return;
    if (!(host.playerId === player.playerId || (host.uid && host.uid === player.uid))) return;
    const still = this.ctx.getWebSockets().some((o) => {
      if (o === leaving) return false;
      const a = o.deserializeAttachment();
      return !!a && (a.playerId === host.playerId || (!!host.uid && a.uid === host.uid));
    });
    if (still) return;
    await this.ctx.storage.put("host", { ...host, gone: Date.now() });
    await this.rearm();
  }

  // alarm เดียวใช้ร่วมกัน: ตั้งปลุกที่เวลาใกล้สุดระหว่าง "ปิดห้องหลังหัวห้องออก" กับ "ดวลหมดเวลา"
  // (เวลาดวลอ่านจาก attachment ของ WebSocket ซึ่งอยู่รอดตอน DO รีสตาร์ท/ไฮเบอร์เนต ต่างจาก setTimeout ที่หายไป)
  async rearm() {
    let next = Infinity;
    const host = await this.ctx.storage.get("host");
    if (host && host.gone) next = host.gone + GRACE_MS;
    for (const ws of this.ctx.getWebSockets()) {
      let a = null;
      try { a = ws.deserializeAttachment(); } catch {}
      if (a && a.du) next = Math.min(next, (a.du.t || 0) + DUEL_MAX_MS);
    }
    if (next !== Infinity) await this.ctx.storage.setAlarm(Math.max(next, Date.now() + 50));
  }

  // ล้างรายชื่อ uid ที่เคยเข้าห้อง (ตอนสร้างห้องใหม่ / ห้องปิด)
  async clearVisited() {
    try {
      const all = await this.ctx.storage.list({ prefix: "vis:" });
      for (const k of all.keys()) await this.ctx.storage.delete(k);
    } catch {}
  }

  async alarm() {
    const now = Date.now();
    // 1) ดวลที่เกินเวลา = เสมอ ส่งกลับที่เดิม
    const ended = new Set();
    for (const ws of this.ctx.getWebSockets()) {
      let a = null;
      try { a = ws.deserializeAttachment(); } catch {}
      if (a && a.du && !ended.has(a.du.k) && now - (a.du.t || 0) >= DUEL_MAX_MS - 500) {
        ended.add(a.du.k);
        this.endDuel(a.du.k, null, "timeout");
      }
    }
    // 2) ครบเวลารอแล้วหัวห้องยังไม่กลับ → ปิดห้อง ลูกห้องเด้งออก (ห้องว่าง สร้างใหม่ได้)
    const host = await this.ctx.storage.get("host");
    if (host && host.gone && host.gone + GRACE_MS - now <= 500) await this.resetRoom(4005, "host-left");
    await this.rearm();
  }

  webSocketMessage(ws, message) {
    if (typeof message !== "string" || message.length > 14000) return; // 14000 เผื่อข้อความ farm เท่านั้น (เช็คต่อด้านล่าง)

    let data;
    try { data = JSON.parse(message); } catch { return; }
    if (!data || typeof data !== "object") return;
    if (message.length > 4000 && data.type !== "farm" && !(data.type === "tube" && data.act === "cv")) return; // ปกคลิปจากกล้อง (รูป ~3-7KB) ผ่านได้เฉพาะ tube/cv

    const player = ws.deserializeAttachment() || {};
    if (player.tb) { if (data.type === "tube") return this.handleTube(ws, data); return; }

    if (data.type === "state" || data.type === "player:state" || data.type === "player:join") {
      const x = Number(data.x);
      const y = Number(data.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;

      const next = {
        ...player,
        ls: Date.now(),
        x,
        y,
        direction: DIRS[String(data.direction || data.dir || "").toLowerCase()] || player.direction || "d",
        moving: !!data.moving,
        w: data.w !== false,
        sc: typeof data.sc === "string" && data.sc ? data.sc.slice(0, 40) : data.w === false ? "x" : "w",
        sit: !!data.sit,
        tool: TOOL_IDS.has(data.tool) ? data.tool : player.tool || "hand",
        tier: Math.max(0, Math.min(4, Number(data.tier) | 0)),
        gm: data.gm === 1 ? 1 : 0,
        hide: !!data.hide,
        sw: TOOL_IDS.has(data.sw) ? data.sw : "",
        swn: Number(data.swn) & 65535,
        fx: Number(data.fx) & 65535,
        kn: Number(data.kn) & 65535,
        pe: data.pe === 1 || data.pe === 2 ? data.pe : 0,
        ps: PERS_IDS.has(data.ps) ? data.ps : "",
        // สัตว์เลี้ยง "นั่งรอ": ส่งพิกัดที่มันนั่งอยู่ให้เพื่อนเห็นตรงกัน
        pst: data.pst === 1 && Number.isFinite(Number(data.pgx)) && Number.isFinite(Number(data.pgy)) ? 1 : 0,
        pgx: Math.max(0, Math.min(20000, Math.round(Number(data.pgx)) || 0)),
        pgy: Math.max(0, Math.min(20000, Math.round(Number(data.pgy)) || 0)),
        bf: Math.max(0, Math.min(4, Number(data.bf) | 0)),
        kk: Number.isInteger(data.kk) && data.kk >= 1 && data.kk <= 12 ? data.kk : 0,
        eat: typeof data.eat === "string" && /^[df]:/.test(data.eat) ? data.eat.slice(0, 14) : "",
        ek: typeof data.ek === "string" && /^(food:|crop:)?[a-z0-9_:]{1,32}$/i.test(data.ek) ? data.ek.slice(0, 32) : "",
        em: EMO_IDS.has(data.em) ? data.em : "",
        rad: Math.max(0, Math.min(9, Number(data.rad) | 0)),
        fish: !!data.fish,
        dn: data.dn === 1 || data.dn === 2 ? data.dn : 0,
        wc: data.wc === 1 || data.wc === 2 ? data.wc : 0,
        fd: data.fd === 1 ? 1 : 0,
        um: data.um === 1 ? 1 : 0,
        ho: data.ho === 1 ? 1 : 0,
        jn: Math.max(0, Math.min(65535, Number(data.jn) | 0)),
        tv: data.tv >= 1 && data.tv <= 4 ? data.tv | 0 : 0, // ช่องทีวีที่กำลังดู 1-4 (เพื่อนในห้องเห็นจอทีวีตรงกัน)
        zz: data.zz === 1 ? 1 : 0, // กำลังนอนบนที่นอน (เพื่อนในซีนเดียวกันจะเห็นท่านอน)
        bk: data.bk === 1 || data.bk === 2 || data.bk === 3 ? data.bk : 0, // จักรยาน: 1=ขี่ 2=กำลังขึ้น 3=กำลังลง
        bm: data.bm === 1 ? 1 : 0,
        dl: data.dl >= 1 && data.dl <= 3 ? data.dl | 0 : 0, // ไรเดอร์ส่งสุขกำลังมาส่งของ
        hsk: typeof data.hsk === "string" && HSK_RE.test(data.hsk) ? data.hsk : "",
        va: data.va >= 1 && data.va <= 24 ? data.va | 0 : 0,
        vp: Math.max(-8, Math.min(8, Number(data.vp) | 0)),
      };

      if (typeof data.sp === "string") next.sp = UID_RE.test(data.sp) ? data.sp : "";
      if (!player.uid && typeof data.uid === "string" && UID_RE.test(data.uid)) next.uid = data.uid; // uid ล็อกตั้งแต่ตอนเชื่อมต่อ แก้ทีหลังไม่ได้
      if (!player.playerId && typeof data.id === "string" && data.id) next.playerId = data.id.slice(0, 40); // playerId ล็อกตั้งแต่ตอนเชื่อมต่อ (กันปลอมตัวเป็นคนอื่น)
      if (typeof data.name === "string" && data.name) next.name = data.name.slice(0, 16);

      const look = cleanLook(data.look);
      if (look) next.look = look;
      // ลุกขึ้น/หายล้ม → ปล่อยลิงก์อุ้มและแจ้งคนอุ้ม
      if (!next.dn && next.cr) {
        const pw = this.findWs(next.cr);
        if (pw) {
          const pc = pw.deserializeAttachment() || {};
          if (pc.cy === next.playerId) {
            this.setAtt(pw, { cy: "" });
            try { pw.send(JSON.stringify({ type: "carry", act: "drop", from: next.playerId })); } catch {}
          }
        }
        next.cr = "";
        next.crFun = 0;
      }
      ws.serializeAttachment(next);

      const pub = publicPlayer(next);
      pub.kv = data.kv === 1 ? 1 : 0;
      pub.kc = cleanKc(data.kc);
      this.broadcast({ type: "player:state", player: pub }, ws);
      return;
    }

    if (data.type === "trade") {
      return this.handleTrade(ws, data);
    }

    if (data.type === "bank") {
      return this.handleBank(ws, data);
    }

    if (data.type === "farm") {
      return this.handleFarm(ws, data);
    }

    if (data.type === "fact") {
      return this.handleFact(ws, data);
    }

    if (data.type === "camp") {
      return this.handleCamp(ws, data);
    }

    if (data.type === "marry") {
      return this.handleMarry(ws, data);
    }

    if (data.type === "kid") {
      return this.handleKid(ws, data);
    }

    if (data.type === "home") {
      return this.handleHome(ws, data);
    }

    if (data.type === "divorce") {
      return this.handleDivorce(ws, data);
    }

    if (data.type === "sleep") {
      return this.handleSleep(ws, data);
    }

    if (data.type === "social") {
      return this.handleSocial(ws, data);
    }

    if (data.type === "social:like") {
      return this.handleSocialLike(ws, data);
    }

    if (data.type === "tube") {
      return this.handleTube(ws, data);
    }

    if (data.type === "pong") {
      return this.handlePong(ws, data);
    }

    if (data.type === "str") {
      return this.handleStr(ws, data);
    }

    if (data.type === "coop") {
      return this.handleCoop(ws, data);
    }

    if (data.type === "gs") {
      return this.handleGs(ws, data);
    }

    if (data.type === "duel") {
      return this.handleDuel(ws, data);
    }

    if (data.type === "carry") {
      return this.handleCarry(ws, data);
    }

    if (data.type === "hv") {
      return this.handleHv(ws, data);
    }

    if (data.type === "pvp") {
      return this.handlePvpToggle(ws, data);
    }

    if (data.type === "admin") {
      return this.handleAdmin(ws, data);
    }

    if (data.type === "jb:set" || data.type === "jb:stop") {
      return this.handleJb(ws, data);
    }

    if (data.type === "pvp:hit") {
      return this.handlePvpHit(ws, data);
    }
    if (data.type === "pvp:heal" || data.type === "pvp:buff") {
      return this.handlePvpSelf(ws, data);
    }


    if (data.type === "time") {
      try { ws.send(JSON.stringify(this.timeMsg())); } catch {}
      return;
    }

    if (data.type === "chat") {
      if ((player.mu || 0) > Date.now()) { try { ws.send(JSON.stringify({ type: "muted", until: player.mu })); } catch {} return; }
      const text = maskBad(String(data.text || "").slice(0, 300));
      (this.recent = this.recent || []).push({ pid: player.playerId, n: player.name || "", x: text, t: Date.now() });
      if (this.recent.length > 40) this.recent.splice(0, this.recent.length - 40);
      this.broadcast({
        type: "chat",
        id: player.playerId,
        playerId: player.playerId,
        name: player.name || "ผู้เล่น",
        text,
      });
      return;
    }

    if (data.type === "report") return this.handleReport(ws, player, data);
  }

  // ล้างผู้เล่นค้าง ("ผี"): ซ็อกเก็ตที่ไม่ส่งสถานะมานานเกิน maxIdle (เน็ตหลุดแบบไม่ส่งสัญญาณปิด) → แจ้งทุกคนว่าออก แล้วตัดทิ้ง
  // เคลียร์ playerId ใน attachment ทันที เพื่อให้หายจากรายชื่อ/จำนวนคน/ที่นั่ง ไม่ต้องรอ event ปิดซ็อกเก็ต
  sweepStale(maxIdle = STALE_MS, except = null) {
    const now = Date.now();
    let n = 0;
    for (const w of this.ctx.getWebSockets()) {
      if (w === except) continue;
      let a = null;
      try { a = w.deserializeAttachment(); } catch {}
      if (!a || a.tb || !a.playerId || !a.ls) continue;
      if (now - a.ls <= maxIdle) continue;
      n++;
      try { this.handleLeave(w); } catch {}
      try { w.serializeAttachment({ ...a, playerId: "", uid: "", sp: "", du: null, tr: null, dq: null, rq: null, mr: null, cy: "", cr: "" }); } catch {}
      try { w.close(4008, "stale"); } catch {}
    }
    return n;
  }

  // ปิดห้องทั้งห้อง (รีห้อง): ใช้ทั้งตอนหัวห้องหลุดเกินเวลา (4005) และตอนแอดมินสั่ง (4006)
  // ลบ host ก่อนปิดซ็อกเก็ตเสมอ กัน hostLeft ตั้งนาฬิกาปิดห้องซ้ำไปทับห้องใหม่
  async resetRoom(code, reason) {
    await this.ctx.storage.delete("host");
    await this.ctx.storage.deleteAlarm();
    for (const ws of this.ctx.getWebSockets()) {
      try { ws.close(code, reason); } catch {}
    }
    await this.ctx.storage.delete("bd");
    this.bd = null;
    this.epoch = Date.now(); // ปิดห้อง = ทิ้งเวลาเก่า ห้องถัดไปเริ่ม 06:00 ใหม่
    await this.ctx.storage.put("epoch", this.epoch);
      this.rid = crypto.randomUUID().slice(0, 8); await this.ctx.storage.put("rid", this.rid);
    this.sl = null;
    this.jb = null;
    await this.ctx.storage.delete("jb");
    await this.ctx.storage.delete("gsb");
    await this.ctx.storage.delete("gsp");
    await this.ctx.storage.delete("coop");
    this.coop = null;
    this.pvp = false;
    await this.ctx.storage.delete("pvp");
    await this.clearVisited();
  }

  // คำสั่งแอดมินในห้อง (ตรวจรหัสที่เซิร์ฟเวอร์ ผิด 5 ครั้งล็อก 5 นาทีเหมือนวิทยุห้อง)
  // close = ปิดห้อง/รีห้อง • sweep = ล้างผู้เล่นค้าง (เงียบเกิน 15 วิ)
  // ===== 🤖 ผู้เล่นปลอม (บอทในห้อง) ไว้ให้แอดมินทดสอบระบบออนไลน์ • อยู่ในหน่วยความจำเท่านั้น (ห้องรีเซ็ต/ว่างคน/เกิน 30 นาที = หายเอง) =====
  botSeats() { let n = 0; if (this.bots) for (const b of this.bots.values()) if (b.fill) n++; return n; } // บอท "เต็มห้อง" นับเป็นที่นั่ง
  // 🤖 เสกบอทให้เต็มห้อง (ROOM_MAX): ยืน AFK นิ่งๆ เรียงแถวหน้าแอดมิน • ลบได้ด้วย botdel • อยู่ได้ 2 ชั่วโมง
  botFill(me) {
    const atts = this.ctx.getWebSockets().map((w) => w.deserializeAttachment()).filter((a) => a && a.playerId);
    const free = Math.max(0, ROOM_MAX - roomUnits(atts) - this.botSeats());
    if (!free) return 0;
    const n0 = this.botSeats(), cx = Number.isFinite(me.x) ? me.x : 500, cy = Number.isFinite(me.y) ? me.y : 500;
    const added = this.botAdd(free, me, { fill: 1, ox: cx, oy: cy + 36, idx: n0 });
    if (added) this.botBorn = Date.now() + 90 * 60000; // อยู่ได้ ~2 ชม. (ตัวจับเวลาเดิม 30 นาที)
    return added;
  }
  botList() { return this.bots ? [...this.bots.values()].map((b) => publicPlayer(b)) : []; }
  botAdd(n, me, fx) {
    if (!this.bots) this.bots = new Map();
    const NAMES = ["น้องฟ้า", "พี่เก่ง", "ป้าสมศรี", "ลุงบุญ", "น้องมะลิ", "ไอซ์", "ข้าวปั้น", "โอ๊ต"];
    const HEX = ["#2b1d12", "#4b2d73", "#b5651d", "#1c1c1c", "#c0392b", "#d9b46a"], SK = ["#f5d5b0", "#e8bd92", "#e0ac7a", "#b97c50"], SH = ["#e56aa8", "#3b6fb6", "#f4e27a", "#1f8a8a", "#f0f0f0", "#8bc34a"], PA = ["#3d4a7a", "#2f3b52", "#4a3a2a", "#2f6f73"];
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    let added = 0;
    for (let i = 0; i < n && this.bots.size < (fx ? ROOM_MAX : 8); i++) {
      const id = "bot-" + Math.random().toString(36).slice(2, 8);
      let bx = (Number.isFinite(me.x) ? me.x : 500) + (Math.random() - 0.5) * 80, by = (Number.isFinite(me.y) ? me.y : 500) + (Math.random() - 0.5) * 80;
      if (fx) { const k = fx.idx + i; bx = fx.ox + (k - (ROOM_MAX - 1) / 2) * 30; by = fx.oy; }
      const bot = { playerId: id, name: "🤖" + pick(NAMES), x: bx, y: by, ox: bx, oy: by, tx: bx, ty: by, direction: "d", moving: false, w: true, sc: me.sc || "w", look: { hair: pick(HEX), skin: pick(SK), shirt: pick(SH), pants: pick(PA), long: Math.random() < 0.4 ? 1 : 0 }, bot: 1, wait: 0, ...(fx ? { fill: 1, afk: 1, direction: "d" } : {}) };
      this.bots.set(id, bot);
      this.broadcast({ type: "player:join", player: { id, playerId: id, name: bot.name } });
      this.broadcast({ type: "player:state", player: publicPlayer(bot) });
      added++;
    }
    if (added && !this.botT) { this.botBorn = Date.now(); this.botT = setInterval(() => this.botTick(), 600); }
    return added;
  }
  botDel() {
    if (!this.bots) return 0;
    let n = 0;
    for (const id of this.bots.keys()) { this.broadcast({ type: "player:leave", id, playerId: id, player: { id, playerId: id } }); n++; }
    this.bots.clear();
    if (this.botT) { clearInterval(this.botT); this.botT = 0; }
    return n;
  }
  botTick() {
    if (!this.bots || !this.bots.size) { if (this.botT) { clearInterval(this.botT); this.botT = 0; } return; }
    if (!this.ctx.getWebSockets().length || Date.now() - this.botBorn > 30 * 60000) { this.botDel(); return; }
    const dt = 0.6;
    for (const b of this.bots.values()) {
      if (b.afk) { b.moving = false; continue; } // ยืน AFK ไม่ขยับ ไม่ต้องส่งสถานะซ้ำ
      if (b.wait > 0) { b.wait -= dt; b.moving = false; }
      else {
        const dx = b.tx - b.x, dy = b.ty - b.y, dist = Math.hypot(dx, dy);
        if (dist < 4) { b.wait = 1 + Math.random() * 4; b.tx = b.ox + (Math.random() - 0.5) * 140; b.ty = b.oy + (Math.random() - 0.5) * 100; b.moving = false; }
        else { const sp = 44 * dt; b.x += (dx / dist) * Math.min(sp, dist); b.y += (dy / dist) * Math.min(sp, dist); b.moving = true; b.direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : (dy > 0 ? "d" : "u"); }
      }
      this.broadcast({ type: "player:state", player: publicPlayer(b) });
    }
  }

  async handleAdmin(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId || me.tb) return;
    const act = String(d.act || "");
    const reply = (o) => { try { ws.send(JSON.stringify({ type: "adm", act, ...o })); } catch {} };
    const r = await this.adminCheck(null, me.adm === 1);
    if (!r.ok) return reply({ ok: 0, err: r.err, wait: 0 });
    if (act === "close") return this.resetRoom(4006, "admin-closed");
    if (act === "sweep") return reply({ ok: 1, n: this.sweepStale(15000, ws) });
    if (act === "botadd") return reply({ ok: 1, n: this.botAdd(Math.max(1, Math.min(5, d.n | 0 || 1)), me), total: (this.bots || new Map()).size });
    if (act === "botfill") return reply({ ok: 1, n: this.botFill(me), total: (this.bots || new Map()).size });
    if (act === "botdel") return reply({ ok: 1, n: this.botDel(), total: 0 });
    if (act === "clock") { // แอดมินตั้ง "เวลาโลก" ของห้อง: วันที่ 1–2000 / นาทีในวัน 360–1559 (06:00–25:59)
      const day = Math.floor(Number(d.day)), min = Math.floor(Number(d.min));
      if (!Number.isFinite(day) || !Number.isFinite(min) || day < 1 || day > 2000 || min < CLOCK_START || min >= CLOCK_START + CLOCK_LEN) return reply({ ok: 0, err: "arg" });
      const el = ((Date.now() - this.epoch) / 1000) * CLOCK_RATE;
      const k = Math.max(0, Math.floor(el / CLOCK_LEN)); // วันห้องปัจจุบัน (คงเลขเดิม ปรับ bd ให้วันที่ตรงเป้า)
      this.epoch = Date.now() - (((k * CLOCK_LEN) + (min - CLOCK_START)) / CLOCK_RATE) * 1000;
      this.bd = day - k;
      await this.ctx.storage.put("epoch", this.epoch);
      await this.ctx.storage.put("bd", this.bd);
      this.broadcast(this.timeMsg(true));
      return reply({ ok: 1, day, min });
    }
    if (act === "tubeclear") return reply({ ok: 1, n: await this.tubeClearAll() });
    reply({ ok: 0, err: "act" });
  }

  webSocketClose(ws) { this.tubeDrop(ws); this.handleLeave(ws); }
  webSocketError(ws) { this.tubeDrop(ws); this.handleLeave(ws); }

  // โพสต์แสนสุข: ชื่อมาจากชื่อผู้เล่นที่เชื่อมต่ออยู่ (เซิร์ฟเวอร์ใส่เอง ไม่เชื่อชื่อที่ client ส่งมา)
  async handleSocial(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId) return;
    const text = cleanSocText(d.text);
    if (!text) return;
    const now = Date.now();
    if (now - (me.lastSoc || 0) < SOC_GAP) return;
    this.setAtt(ws, { lastSoc: now });
    const post = {
      id: now.toString(36) + Math.random().toString(36).slice(2, 6),
      pid: me.playerId,
      uid: me.uid || "",
      name: me.name || "ผู้เล่น",
      text,
      t: now,
      lkb: [],
    };
    const posts = (await this.ctx.storage.get("posts")) || [];
    posts.unshift(post);
    if (posts.length > SOC_MAX) posts.length = SOC_MAX;
    await this.ctx.storage.put("posts", posts);
    this.broadcast({ type: "social", post: publicPost(post) });
  }

  // ===== ร้านเกมในคอม (ออนไลน์) =====
  // lib = ส่งรายชื่อเกมที่ติดตั้งไว้ (เพื่อนเห็นว่าใครมีเกมอะไร / ไลฟ์ร่วมกันได้โบนัส)
  // get = ขอสถานะทั้งหมด (ลีดเดอร์บอร์ดมินิเกม + ยอดจอง + คลังเกมของคนในห้อง)
  // score = ส่งสถิติมินิเกม (เซิร์ฟเวอร์เก็บคะแนนสูงสุดต่อคน Top 10 ของห้อง)
  // pre/unpre = จอง/ยกเลิกจองเกมที่ยังไม่วางขาย (นับยอดจองรวมของห้อง)
  // gift → giftok/giftno = ส่งเกมเป็นของขวัญให้เพื่อน (ผู้ส่งจ่ายเงินเมื่อปลายทางตอบรับเท่านั้น)
  gsLibs() {
    const libs = [];
    for (const w of this.ctx.getWebSockets()) {
      let a = null;
      try { a = w.deserializeAttachment(); } catch {}
      if (a && a.playerId) libs.push({ id: a.playerId, name: a.name || "ผู้เล่น", g: Array.isArray(a.gl) ? a.gl : [] });
    }
    return libs;
  }
  async gsState() {
    const all = (await this.ctx.storage.get("gsb")) || {};
    const hype = (await this.ctx.storage.get("gsp")) || {};
    const tops = {};
    for (const g of GS_GAMES) {
      tops[g] = Object.values(all[g] || {}).sort((x, y) => y.s - x.s).slice(0, 10).map((e) => ({ k: e.k, n: e.n, s: e.s }));
    }
    const pre = {};
    for (const g of Object.keys(hype)) pre[g] = hype[g].length;
    return { tops, pre, mine: hype };
  }
  async handleGs(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId) return;
    const act = String(d.act || "");
    const key = me.uid || me.playerId;
    const send = (w, o) => { try { w.send(JSON.stringify({ type: "gs", ...o })); } catch {} };
    const GID = /^[a-z0-9]{2,16}$/;
    const now = Date.now();
    if (act === "lib") {
      const g = (Array.isArray(d.g) ? d.g : []).map((x) => String(x)).filter((x) => GID.test(x)).slice(0, 24);
      this.setAtt(ws, { gl: g });
      this.broadcast({ type: "gs", act: "libs", libs: this.gsLibs() });
      return;
    }
    if (act === "get") {
      const st = await this.gsState();
      send(ws, { act: "state", tops: st.tops, pre: st.pre, mine: Object.keys(st.mine).filter((g) => st.mine[g].includes(key)), libs: this.gsLibs() });
      return;
    }
    if (act === "live") { // คะแนนสดตอนเล่นมินิเกม: ส่งต่อให้เพื่อนในห้อง ไม่เก็บลงฐานข้อมูล
      if (now - (me.lastLive || 0) < 200) return;
      this.setAtt(ws, { lastLive: now });
      const g = String(d.g || "dino");
      if (!GS_GAMES.includes(g) && g !== "rally") return;
      const sc = Math.max(0, Math.min(99999, Math.floor(Number(d.s)) || 0));
      const o = { type: "gs", act: "live", id: me.playerId, name: me.name || "ผู้เล่น", g, s: sc, dead: d.dead ? 1 : 0 };
      if (g === "rally") { o.x = Math.max(-50, Math.min(400, Math.round(Number(d.x)) || 0)); o.y = Math.max(-50, Math.min(300, Math.round(Number(d.y)) || 0)); o.a = Math.max(-700, Math.min(700, Math.round(Number(d.a)) || 0)); }
      this.broadcast(o, ws);
      return;
    }
    if (now - (me.lastGsw || 0) < 400) return; // กันสแปมคำสั่งที่เขียนข้อมูล
    this.setAtt(ws, { lastGsw: now });
    if (act === "score") {
      const g = String(d.g || "dino");
      if (!GS_GAMES.includes(g)) return;
      const sc = Math.floor(Number(d.s));
      if (!Number.isFinite(sc) || sc < 1 || sc > 99999) return;
      const all = (await this.ctx.storage.get("gsb")) || {};
      const board = all[g] || {};
      const cur = board[key];
      if (cur && cur.s >= sc) { cur.n = me.name || cur.n; }
      else board[key] = { k: key, n: me.name || "ผู้เล่น", s: sc, t: now };
      const keep = Object.values(board).sort((x, y) => y.s - x.s).slice(0, 20);
      const nb = {};
      for (const e of keep) nb[e.k] = e;
      all[g] = nb;
      await this.ctx.storage.put("gsb", all);
      const st = await this.gsState();
      this.broadcast({ type: "gs", act: "board", g, top: st.tops[g] });
      return;
    }
    if (act === "pre" || act === "unpre") {
      const gid = String(d.id || "");
      if (!GID.test(gid)) return;
      const hype = (await this.ctx.storage.get("gsp")) || {};
      let list = hype[gid] || [];
      if (act === "pre" && !list.includes(key) && list.length < 300) list.push(key);
      if (act === "unpre") list = list.filter((x) => x !== key);
      if (Object.keys(hype).length >= 40 && !hype[gid]) return;
      hype[gid] = list;
      await this.ctx.storage.put("gsp", hype);
      const pre = {};
      for (const g of Object.keys(hype)) pre[g] = hype[g].length;
      this.broadcast({ type: "gs", act: "pre", pre });
      return;
    }
    if (act === "gift" || act === "giftok" || act === "giftno") {
      const to = String(d.to || "").slice(0, 40), gid = String(d.id || "");
      if (!to || to === me.playerId || !GID.test(gid)) return;
      const peer = this.findWs(to);
      if (!peer) { if (act === "gift") send(ws, { act: "giftno", from: to, id: gid, why: "gone" }); return; }
      const pa = peer.deserializeAttachment() || {};
      if (me.uid && pa.uid === me.uid) return;
      send(peer, { act, from: me.playerId, name: me.name || "ผู้เล่น", id: gid, why: act === "giftno" ? String(d.why || "").slice(0, 12) : "" });
    }
  }

  // ===== Pong ออนไลน์ 1v1 (เกมในคอม): เซิร์ฟเวอร์เป็นแค่ตัวส่งต่อ ฝั่งผู้ท้า (host) คำนวณลูกบอลเอง =====
  handlePong(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId || me.tb) return;
    const act = String(d.act || "");
    if (!["inv", "acc", "no", "st", "py", "end"].includes(act)) return;
    const to = String(d.to || "").slice(0, 40);
    if (!to || to === me.playerId) return;
    const peer = this.findWs(to);
    if (!peer) {
      if (act === "inv") { try { ws.send(JSON.stringify({ type: "pong", act: "no", from: to, why: "gone" })); } catch {} }
      return;
    }
    if ((peer.deserializeAttachment() || {}).uid === me.uid) return;
    const now = Date.now();
    if (act === "st" || act === "py") {
      if (now - (me.lastPg || 0) < 20) return;
      this.setAtt(ws, { lastPg: now });
    }
    const n = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v)) || 0));
    const out = { type: "pong", act, from: me.playerId, name: me.name || "ผู้เล่น" };
    if (act === "st") { out.a = n(d.a, -50, 400); out.b = n(d.b, -50, 300); out.c = n(d.c, 0, 200); out.d = n(d.d, 0, 9); out.e = n(d.e, 0, 9); out.f = d.f ? 1 : 0; }
    if (act === "py") out.y = n(d.y, 0, 200);
    try { peer.send(JSON.stringify(out)); } catch {}
  }

  // ===== สตรีมเมอร์ออนไลน์: เพื่อนช่วยซ่อมคอม (rq/fx/pay/no) + ไลฟ์ร่วมกัน (ci/ca/cn/cr) =====
  // เซิร์ฟเวอร์เป็นแค่ตัวส่งต่อ (ตรวจรูปแบบ/จำกัดตัวเลข/จำกัดความถี่) ผลลัพธ์คิดฝั่งผู้เล่นเอง
  handleStr(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId || me.tb) return;
    const act = String(d.act || "");
    if (!["rq", "fx", "pay", "no", "ci", "ca", "cn", "cr"].includes(act)) return;
    const now = Date.now();
    if (now - (me.lastStr || 0) < 400) return;
    this.setAtt(ws, { lastStr: now });
    const n = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v)) || 0));
    const ids = (a, max) =>
      (Array.isArray(a) ? a : [])
        .map((x) => String(x))
        .filter((x) => /^[a-z0-9]{2,16}$/.test(x))
        .slice(0, max);
    const out = { type: "str", act, from: me.playerId, name: me.name || "ผู้เล่น" };
    if (act === "rq") out.parts = ids(d.parts, 10), (out.fee = n(d.fee, 0, 5000)), (out.rid = n(d.rid, 0, 1e9));
    if (act === "fx") out.rid = n(d.rid, 0, 1e9);
    if (act === "pay") (out.amt = n(d.amt, 0, 5000)), (out.fr = d.fr ? 1 : 0), (out.rid = n(d.rid, 0, 1e9));
    if (act === "no") out.why = String(d.why || "").slice(0, 12);
    if (act === "ca") out.games = ids(d.games, 30);
    if (act === "ci") out.games = ids(d.games, 30);
    if (act === "cr") (out.g = ids([d.g], 1)[0] || "dino"), (out.v = n(d.v, 0, 100000)), (out.earn = n(d.earn, 0, 20000)), (out.ns = n(d.ns, 0, 2000));
    if (act === "rq") {
      this.broadcast(out, ws);
      return;
    }
    const to = String(d.to || "").slice(0, 40);
    if (!to || to === me.playerId) return;
    const peer = this.findWs(to);
    if (!peer) {
      if (act === "ci" || act === "fx") {
        try { ws.send(JSON.stringify({ type: "str", act: "no", from: to, why: "gone" })); } catch {}
      }
      return;
    }
    if ((peer.deserializeAttachment() || {}).uid === me.uid) return;
    try { peer.send(JSON.stringify(out)); } catch {}
  }

  // ===== ยูแสนสุข: วิดีโอที่ผู้เล่นอัปโหลด เก็บล่าสุด 100 คลิป (ทั่วโลก ห้องกลาง) (เซิร์ฟเวอร์ใส่ชื่อ/uid เอง) =====
  async handleTube(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId) return;
    const act = String(d.act || "");
    if (act === "up") return this.handleTubeUp(ws, d);
    if (act === "cv") return this.handleTubeCover(ws, me, d);
    if (act === "cvget") return this.handleTubeCvGet(ws, me, d);
    if (act === "view" || act === "like" || act === "cm") return this.tubeReact(ws, me, act, d);
    if (act === "live" || act === "lw" || act === "lc" || act === "lcs" || act === "sc") return this.tubeLive(ws, me, act, d);
    if (act === "sub") return this.tubeSub(ws, me, d);
    if (act === "purge") return this.tubePurge(ws, me);
  }

  // ===== ผู้เล่นถูกลบเซฟ/ตายจริง: ลบคลิป ปก ผู้ติดตาม ไลฟ์ของคนนั้นออกจากยูแสนสุขทันที (ลบได้เฉพาะของตัวเอง) =====
  async tubePurge(ws, me) {
    const key = me.uid || me.playerId;
    if (!key) return;
    const list = (await this.ctx.storage.get("tube")) || [];
    const gone = list.filter((x) => x.k === key);
    if (gone.length) {
      for (const x of gone) { try { await this.ctx.storage.delete("tubecv:" + x.id); } catch {} }
      await this.ctx.storage.put("tube", list.filter((x) => x.k !== key));
    }
    try { await this.ctx.storage.delete("tubesubs:" + key); } catch {}
    try {
      const sl = await this.ctx.storage.list({ prefix: "tubesubs:", limit: 400 });
      for (const [k, v] of sl) {
        if (Array.isArray(v) && v.includes(key)) {
          const a = v.filter((x) => x !== key);
          if (a.length) await this.ctx.storage.put(k, a); else await this.ctx.storage.delete(k);
          this.tubeBroadcast({ act: "subs1", k: k.slice(9), n: a.length });
        }
      }
    } catch {}
    this.lives = this.lives || new Map();
    this.liveViewers = this.liveViewers || new Map();
    this.lives.delete(key); this.liveViewers.delete(key);
    this.tubeBroadcast({ act: "purge", k: key, ids: gone.map((x) => x.id) });
    this.tubeBroadcast({ act: "lives", v: this.livesList() });
  }

  // แอดมิน: ล้างวิดีโอ ปก ผู้ติดตาม ไลฟ์ ทั้งหมดของยูแสนสุข (ใช้เก็บกวาดคลิปเก่าของผู้เล่นที่ถูกลบเซฟไปก่อนมีระบบ purge)
  async tubeClearAll() {
    const list = (await this.ctx.storage.get("tube")) || [];
    for (const x of list) { try { await this.ctx.storage.delete("tubecv:" + x.id); } catch {} }
    await this.ctx.storage.put("tube", []);
    try {
      const sl = await this.ctx.storage.list({ prefix: "tubesubs:", limit: 1000 });
      for (const [k] of sl) { try { await this.ctx.storage.delete(k); } catch {} }
    } catch {}
    this.lives = this.lives || new Map();
    this.liveViewers = this.liveViewers || new Map();
    this.lives.clear(); this.liveViewers.clear();
    this.tubeBroadcast({ act: "purge", all: 1, k: "", ids: list.map((x) => x.id) });
    this.tubeBroadcast({ act: "lives", v: [] });
    return list.length;
  }

  // ===== ยูแสนสุข: ยอดวิว/ไลก์/คอมเมนต์จริงของผู้เล่น + ไลฟ์สด =====
  tubeBroadcast(obj) {
    const pl = JSON.stringify({ type: "tube", ...obj });
    for (const w of this.ctx.getWebSockets("tube")) { try { w.send(pl); } catch {} }
  }
  livesList() {
    const now = Date.now();
    this.lives = this.lives || new Map();
    this.liveViewers = this.liveViewers || new Map();
    const out = [];
    for (const [k, l] of this.lives) {
      if (now - l.at > 240000) { this.lives.delete(k); this.liveViewers.delete(k); continue; }
      // n = ผู้ชมที่แสดง (ผู้ชมในไลฟ์ของสตรีมเมอร์ + ผู้เล่นจริงที่กำลังดู) • r = ผู้เล่นจริงที่กำลังดู
      const rn = (this.liveViewers.get(k) || new Set()).size;
      out.push({ id: k, name: l.name, t: l.t, g: l.g, n: rn + Math.max(0, Math.min(99999, l.v | 0)), r: rn, co: l.co || "" });
    }
    return out.slice(0, 30);
  }
  tubeDrop(ws) {
    const me = ws.deserializeAttachment() || {};
    if (!me.tb || !me.playerId) return;
    this.lives = this.lives || new Map();
    this.liveViewers = this.liveViewers || new Map();
    let ch = false;
    const key = me.uid || me.playerId;
    if (this.lives.delete(key)) { this.liveViewers.delete(key); ch = true; }
    for (const s of this.liveViewers.values()) if (s.delete(me.playerId)) ch = true;
    if (ch) this.tubeBroadcast({ act: "lives", v: this.livesList() });
  }
  async tubeReact(ws, me, act, d) {
    const now = Date.now();
    if (now - (me.lastReact || 0) < 700) return;
    this.setAtt(ws, { lastReact: now });
    const key = me.uid || me.playerId;
    const id = String(d.id || "").slice(0, 24);
    const list = (await this.ctx.storage.get("tube")) || [];
    const v = list.find((x) => x.id === id);
    if (!v) return;
    if (act === "view") {
      if (v.k === key) return;
      v.seen = v.seen || {};
      if (now - (v.seen[key] || 0) < 600000) return;
      v.seen[key] = now;
      const ks = Object.keys(v.seen);
      if (ks.length > 60) for (const x of ks.slice(0, ks.length - 60)) delete v.seen[x];
      v.vw = Math.min(99999999, (v.vw | 0) + 1);
    } else if (act === "like") {
      v.lkb = Array.isArray(v.lkb) ? v.lkb : [];
      if (v.lkb.includes(key) || v.lkb.length >= 500) return;
      v.lkb.push(key);
      v.lk = v.lkb.length;
    } else {
      const m = maskBad(Array.from(String(d.m || "").replace(/[\u0000-\u001f\u007f<>]/g, " ").trim()).slice(0, 60).join(""));
      if (!m) return;
      if ((me.mu || 0) > now) return;
      v.cms = Array.isArray(v.cms) ? v.cms : [];
      v.cms.push({ w: me.name || "ผู้เล่น", m, at: now });
      if (v.cms.length > 30) v.cms.splice(0, v.cms.length - 30);
    }
    await this.ctx.storage.put("tube", list);
    this.tubeBroadcast({ act: "upd", id, vw: v.vw | 0, lk: v.lk | 0, cms: (v.cms || []).slice(-30) });
  }
  // ส่งข้อความถึงผู้เล่นคนเดียวบนซ็อกเก็ตยูแสนสุข (key = uid หรือ playerId)
  tubeSendTo(key, obj) {
    const pl = JSON.stringify({ type: "tube", ...obj });
    for (const w of this.ctx.getWebSockets("tube")) {
      const a = w.deserializeAttachment() || {};
      if ((a.uid || a.playerId) === key) { try { w.send(pl); } catch {} }
    }
  }
  // ติดตามช่อง: เก็บต่อช่อง (กันค่าใหญ่เกินขีดจำกัดของ storage) • ผู้ติดตามจริงแสดงรวมในสตูดิโอ/ช่อง
  async tubeSub(ws, me, d) {
    const now = Date.now();
    if (now - (me.lastSub || 0) < 700) return;
    this.setAtt(ws, { lastSub: now });
    const key = me.uid || me.playerId;
    const to = String(d.to || "").slice(0, 40);
    if (!to || to === key) return;
    const sk = "tubesubs:" + to;
    let a = (await this.ctx.storage.get(sk)) || [];
    if (!Array.isArray(a)) a = [];
    const has = a.includes(key);
    if (d.on) {
      if (has || a.length >= 2000) return;
      a.push(key);
    } else {
      if (!has) return;
      a = a.filter((x) => x !== key);
    }
    if (a.length) await this.ctx.storage.put(sk, a);
    else await this.ctx.storage.delete(sk);
    this.tubeBroadcast({ act: "subs1", k: to, n: a.length });
  }
  tubeLive(ws, me, act, d) {
    const now = Date.now();
    this.lives = this.lives || new Map();
    this.liveViewers = this.liveViewers || new Map();
    const key = me.uid || me.playerId;
    if (act === "live") {
      if (now - (me.lastLive || 0) < 800) return;
      this.setAtt(ws, { lastLive: now });
      if (d.on) {
        const t = Array.from(String(d.t || "").replace(/[\u0000-\u001f\u007f<>]/g, " ").trim()).slice(0, 40).join("") || "ไลฟ์สด";
        const g = /^[a-z0-9]{2,16}$/.test(String(d.g || "")) ? String(d.g) : "dino";
        const v = Math.max(0, Math.min(99999, Math.floor(Number(d.v)) || 0));
        const co = Array.from(String(d.co || "").replace(/[\u0000-\u001f\u007f<>]/g, " ").trim()).slice(0, 16).join("");
        const had = this.lives.get(key);
        const bc = had ? had.bc | 0 : 0;
        this.lives.set(key, { name: me.name || "ผู้เล่น", t, g, at: now, v, co, bc: had ? bc : now });
        // ส่งรายชื่อไลฟ์ใหม่เมื่อเริ่มไลฟ์ หรือยอดผู้ชม/คู่ไลฟ์ร่วมเปลี่ยน (ไม่ถี่เกิน 2.5 วิ/ไลฟ์)
        if (!had || ((v !== (had.v | 0) || co !== (had.co || "")) && now - bc > 2500)) {
          this.lives.get(key).bc = now;
          this.tubeBroadcast({ act: "lives", v: this.livesList() });
        }
      } else if (this.lives.has(key)) {
        // จบไลฟ์: ผู้ชมจริงที่ดูอยู่จะถูกพาไปเยี่ยมไลฟ์อื่น (เรด) • ฝั่งเกมมีตัวรับ raid/raidin อยู่แล้ว
        const cnt = (this.liveViewers.get(key) || new Set()).size;
        this.lives.delete(key);
        this.liveViewers.delete(key);
        this.tubeBroadcast({ act: "lives", v: this.livesList() });
        if (cnt > 0) {
          const cand = [...this.lives.entries()].filter(([k, l]) => k !== key && now - l.at <= 240000);
          if (cand.length) {
            const [tk, tl] = cand[Math.floor(Math.random() * cand.length)];
            this.tubeBroadcast({ act: "raid", from: key, fromName: me.name || "ผู้เล่น", to: tk, toName: tl.name });
            this.tubeSendTo(tk, { act: "raidin", fromName: me.name || "ผู้เล่น", n: cnt });
          }
        }
      }
      return;
    }
    // แชทของผู้ชมจำลอง (จากไลฟ์ในคอมของสตรีมเมอร์) ส่งให้ผู้ชมจริงบนยูแสนสุขเห็นแชทชุดเดียวกัน
    if (act === "lcs") {
      if (!this.lives.has(key)) return;
      if (now - (me.lastLcs || 0) < 450) return;
      this.setAtt(ws, { lastLcs: now });
      const clean = (x, n) => Array.from(String(x || "").replace(/[\u0000-\u001f\u007f<>]/g, " ").trim()).slice(0, n).join("");
      const w = clean(d.w, 16) || "ผู้ชม";
      const m = clean(d.m, 60);
      if (!m) return;
      this.tubeBroadcast({ act: "lc", id: key, w, m, s: 1 });
      return;
    }
    const id = String(d.id || "").slice(0, 60);
    if (!this.lives.has(id)) return;
    // ซูเปอร์แชท: ผู้ชมจ่ายเงิน → แชทไฮไลต์ในห้องไลฟ์ + สตรีมเมอร์ได้รับ 70% (ฝั่งเกมคำนวณตอนรับ scin)
    if (act === "sc") {
      const amt = Math.floor(Number(d.amt)) || 0;
      if (![20, 50, 100, 500].includes(amt) || id === key) return;
      if (now - (me.lastSc || 0) < 1500) return;
      this.setAtt(ws, { lastSc: now });
      const m = Array.from(String(d.m || "").replace(/[\u0000-\u001f\u007f<>]/g, " ").trim()).slice(0, 60).join("") || "ซูเปอร์แชท";
      this.tubeBroadcast({ act: "lc", id, w: me.name || "ผู้เล่น", m, amt });
      this.tubeSendTo(id, { act: "scin", from: me.name || "ผู้เล่น", amt });
      return;
    }
    if (act === "lw") {
      const s = this.liveViewers.get(id) || new Set();
      if (s.has(me.playerId)) return;
      for (const o of this.liveViewers.values()) o.delete(me.playerId);
      s.add(me.playerId);
      this.liveViewers.set(id, s);
      this.tubeBroadcast({ act: "lives", v: this.livesList() });
      return;
    }
    if (now - (me.lastLc || 0) < 1200) return;
    this.setAtt(ws, { lastLc: now });
    const m = Array.from(String(d.m || "").replace(/[\u0000-\u001f\u007f<>]/g, " ").trim()).slice(0, 60).join("");
    if (!m) return;
    this.tubeBroadcast({ act: "lc", id, w: me.name || "ผู้เล่น", m });
  }

  async handleTubeUp(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId) return;
    const now = Date.now();
    if (now - (me.lastTube || 0) < 1500) return;
    this.setAtt(ws, { lastTube: now });
    const t = Array.from(String(d.t || "").replace(/[\u0000-\u001f\u007f]/g, " ").trim()).slice(0, 40).join("");
    if (!t) return;
    const g = /^[a-z0-9]{2,16}$/.test(String(d.g || "")) ? String(d.g) : "dino";
    const cid = String(d.cid || "").replace(/[^A-Za-z0-9_\-]/g, "").slice(0, 16);
    const key = me.uid || me.playerId;
    const list = (await this.ctx.storage.get("tube")) || [];
    if (cid && list.some((x) => x.k === key && x.cid === cid)) return;
    const v = {
      id: now.toString(36) + Math.random().toString(36).slice(2, 6),
      k: key, cid, uid: me.uid || "", name: me.name || "ผู้เล่น", t, g,
      m: Math.max(0, Math.min(999, Math.floor(Number(d.m)) || 0)),
      v: Math.max(0, Math.min(99999, Math.floor(Number(d.v)) || 0)),
      lag: d.lag ? 1 : 0, at: now,
    };
    list.unshift(v);
    if (list.length > 100) {
      const dropped = list.splice(100);
      for (const x of dropped) { try { await this.ctx.storage.delete("tubecv:" + x.id); } catch {} }
    }
    await this.ctx.storage.put("tube", list);
    const pl = JSON.stringify({ type: "tube", act: "add", v });
    for (const w of this.ctx.getWebSockets("tube")) { try { w.send(pl); } catch {} }
  }

  // ===== ปกคลิปจากกล้อง: เก็บเป็นคีย์แยก tubecv:<id> (ไม่ยัดในรายการ tube เพราะค่าเดียวจำกัด 128KB) =====
  async handleTubeCover(ws, me, d) {
    if (!me.playerId) return;
    const now = Date.now();
    if (now - (me.lastCv || 0) < 1000) return;
    this.setAtt(ws, { lastCv: now });
    const img = String(d.img || "");
    if (img.length < 100 || img.length > 7000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(img)) return;
    const cid = String(d.cid || "").replace(/[^A-Za-z0-9_\-]/g, "").slice(0, 16);
    if (!cid) return;
    const key = me.uid || me.playerId;
    const list = (await this.ctx.storage.get("tube")) || [];
    const v = list.find((x) => x.k === key && x.cid === cid);
    if (!v) return; // ต้องเป็นเจ้าของคลิปเท่านั้น
    await this.ctx.storage.put("tubecv:" + v.id, img);
    if (!v.cv) { v.cv = 1; await this.ctx.storage.put("tube", list); }
    this.tubeBroadcast({ act: "cvs", v: { [v.id]: img } });
  }

  async handleTubeCvGet(ws, me, d) {
    if (!me.playerId || !Array.isArray(d.ids)) return;
    const now = Date.now();
    if (now - (me.lastCvGet || 0) < 300) return;
    this.setAtt(ws, { lastCvGet: now });
    const out = {};
    for (const raw of d.ids.slice(0, 8)) {
      const id = String(raw || "").replace(/[^A-Za-z0-9_\-]/g, "").slice(0, 24);
      if (!id) continue;
      const img = await this.ctx.storage.get("tubecv:" + id);
      if (typeof img === "string") out[id] = img;
    }
    if (Object.keys(out).length) { try { ws.send(JSON.stringify({ type: "tube", act: "cvs", v: out })); } catch {} }
  }

  async handleSocialLike(ws, d) {
    const me = ws.deserializeAttachment() || {};
    const key = me.uid || me.playerId;
    if (!key) return;
    const id = String(d.id || "").slice(0, 24);
    const posts = (await this.ctx.storage.get("posts")) || [];
    const p = posts.find((x) => x.id === id);
    if (!p) return;
    p.lkb = Array.isArray(p.lkb) ? p.lkb : [];
    if (p.lkb.includes(key) || p.lkb.length >= 200) return;
    p.lkb.push(key);
    await this.ctx.storage.put("posts", posts);
    this.broadcast({ type: "social:like", id, n: p.lkb.length });
  }

  // ===== PvP = ระบบท้าดวล =====
  // ตีกันในเมืองไม่ได้อีกแล้ว: แตะผู้เล่น → ท้าดวล → อีกฝ่ายรับ → ทั้งคู่วาปไปลานประลอง (ฉาก i:arena:<รหัสคู่>)
  // เซิร์ฟเวอร์ยอมให้ตีเฉพาะ "คู่ที่กำลังดวลกัน" ในลานประลองของคู่นั้นเท่านั้น
  async handlePvpToggle(ws) {
    try { ws.send(JSON.stringify({ type: "pvp", on: false, host: false })); } catch {}
  }


  duelSend(ws, obj) {
    try { ws.send(JSON.stringify({ type: "duel", ...obj })); } catch {}
  }

  handleDuel(ws, d) {
    const me = ws.deserializeAttachment() || {};
    const from = me.playerId;
    if (!from) return;
    const act = String(d.act || "");
    const now = Date.now();

    // ยอมแพ้ → อีกฝ่ายชนะ (เลือดหมดเซิร์ฟเวอร์ตัดสินเองใน handlePvpHit ไม่รับ "ko" จาก client แล้ว)
    if (act === "quit") {
      if (!me.du) return;
      return this.endDuel(me.du.k, me.du.w, "quit");
    }

    const to = String(d.to || "").slice(0, 40);
    if (!to || to === from) return;
    const peer = this.findWs(to);
    if (me.uid && peer?.deserializeAttachment()?.uid === me.uid) return;

    if (act === "req") {
      if (!peer) return this.duelSend(ws, { act: "no", from: to, reason: "gone" });
      const pa = peer.deserializeAttachment() || {};
      const okSc = (s) => s === "w" || (typeof s === "string" && s.startsWith("i:") && !s.startsWith("i:arena"));
      const pending = pa.dq && now - pa.dq.t < DUEL_REQ_MS && pa.dq.f !== from;
      if (me.du || pa.du || me.tr || pa.tr || pending || !okSc(me.sc) || me.sc !== pa.sc || me.sit || pa.sit) {
        return this.duelSend(ws, { act: "no", from: to, reason: "busy" });
      }
      this.setAtt(peer, { dq: { f: from, t: now } });
      return this.duelSend(peer, { act: "req", from, name: me.name || "ผู้เล่น" });
    }

    if (act === "no") {
      if (me.dq?.f === to) this.setAtt(ws, { dq: null });
      if (peer) this.duelSend(peer, { act: "no", from, reason: d.reason === "busy" ? "busy" : "decline" });
      return;
    }

    if (act === "cancel") {
      if (peer && peer.deserializeAttachment()?.dq?.f === from) {
        this.setAtt(peer, { dq: null });
        this.duelSend(peer, { act: "cancel", from });
      }
      return;
    }

    if (act === "yes") {
      const pa = peer?.deserializeAttachment() || {};
      if (!peer || !me.dq || me.dq.f !== to || now - me.dq.t > DUEL_REQ_MS || me.du || pa.du) {
        this.setAtt(ws, { dq: null });
        return this.duelSend(ws, { act: "cancel", from: to });
      }
      const k = now.toString(36).slice(-4) + Math.random().toString(36).slice(2, 6);
      this.setAtt(ws, { dq: null, du: { k, w: to, t: now, hp: DUEL_HP, iv: 0 } });
      this.setAtt(peer, { dq: null, du: { k, w: from, t: now, hp: DUEL_HP, iv: 0 } });
      this.duelSend(peer, { act: "start", from, name: me.name || "ผู้เล่น", k, side: 0 });
      this.duelSend(ws, { act: "start", from: to, name: pa.name || "ผู้เล่น", k, side: 1 });
      this.rearm().catch(() => {}); // ตั้ง alarm จับเวลาดวล (ทนรีสตาร์ท)
    }
  }

  // จบดวล: ล้างสถานะของทั้งคู่ + ส่ง end ให้ทั้งสองคน + ประกาศผลทั้งห้อง
  endDuel(k, winner, why) {
    const pair = [];
    for (const w of this.ctx.getWebSockets()) {
      const a = w.deserializeAttachment();
      if (a?.du?.k === k) pair.push([w, a]);
    }
    if (!pair.length) return;
    for (const [w, a] of pair) {
      try { this.setAtt(w, { du: null }); } catch {}
      this.pvpT.delete(a.playerId + ">" + a.du.w);
    }
    for (const [w] of pair) this.duelSend(w, { act: "end", k, w: winner || "", why });
    if (winner) {
      const win = pair.find(([, a]) => a.playerId === winner)?.[1] || pair.find(([, a]) => a.du.w === winner)?.[1];
      const lose = pair.find(([, a]) => a.playerId !== winner)?.[1];
      const wn = pair.find(([, a]) => a.playerId === winner)?.[1]?.name || this.findWs(winner)?.deserializeAttachment()?.name || win?.name || "ผู้เล่น";
      this.broadcast({ type: "duel", act: "result", win: wn, lose: lose?.name || "ผู้เล่น", why });
    }
  }

  // ผู้ตีส่งมา → เซิร์ฟเวอร์ตรวจ (ต้องเป็นคู่ดวลเดียวกัน/อยู่ลานประลองเดียวกัน/ระยะ/ความถี่/เพดานดาเมจ) แล้วส่งต่อให้เป้าหมายคนเดียว
  /* สกิลช่วยในดวล: pvp:heal = ฟื้น HP (ดูดเลือด/ออร่า/ฟื้นฟู) • pvp:buff = เปิดโล่ 6 วิ
     เซิร์ฟเวอร์จำกัดงบฟื้นรวม DUEL_HEAL_BUDGET ต่อดวล, ต่อครั้งไม่เกิน 30, ห่างกันอย่างน้อย 200ms, โล่ใช้ซ้ำได้ทุก 30 วิ */
  handlePvpSelf(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId || !me.du) return;
    const now = Date.now();
    if (now - (me.du.t || 0) < DUEL_INTRO_MS) return;
    if (d.type === "pvp:buff") {
      if (now - (me.du.shAt || 0) < 30000) return;
      this.setAtt(ws, { du: { ...me.du, sh: now + 6000, shAt: now } });
      return;
    }
    if (now - (me.du.hAt || 0) < 200) return;
    const left = DUEL_HEAL_BUDGET - (me.du.hb || 0);
    const cur = Number.isFinite(me.du.hp) ? me.du.hp : DUEL_HP;
    const amt = Math.min(30, left, DUEL_HP - cur, Math.max(0, Math.floor(Number(d.amt) || 0)));
    if (amt <= 0 || cur <= 0) return;
    this.setAtt(ws, { du: { ...me.du, hp: cur + amt, hb: (me.du.hb || 0) + amt, hAt: now } });
    try { ws.send(JSON.stringify({ type: "pvp:hp", hp: cur + amt, max: DUEL_HP })); } catch {}
  }

  handlePvpHit(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId || !me.du || me.sit) return;
    const to = String(d.to || "").slice(0, 40);
    if (!to || to !== me.du.w) return;
    const now = Date.now();
    const key = me.playerId + ">" + to;
    if (now - (this.pvpT.get(key) || 0) < PVP_GAP) return;
    const tw = this.findWs(to);
    const tg = tw && tw.deserializeAttachment();
    if (!tg || !tg.du || tg.du.k !== me.du.k || tg.du.w !== me.playerId) return;
    if (typeof me.sc !== "string" || !me.sc.startsWith("i:arena:") || me.sc !== tg.sc) return;
    if (![me.x, me.y, tg.x, tg.y].every(Number.isFinite)) return;
    if (Math.hypot(me.x - tg.x, me.y - tg.y) > PVP_RANGE) return;
    if (now - (me.du.t || 0) < DUEL_INTRO_MS) return; // ยังอยู่ในคัตซีนต้นดวล
    if (now - (tg.du.iv || 0) < DUEL_INV_MS) return; // เป้าหมายอมตะสั้นๆ หลังโดนตี
    this.pvpT.set(key, now);
    if (this.pvpT.size > 200) this.pvpT.clear();
    let dmg = Math.max(1, Math.min(PVP_DMG_MAX, Math.floor(Number(d.dmg) || 0)));
    if ((tg.du.sh || 0) > now) dmg = Math.max(1, Math.round(dmg * 0.35)); // 🛡️ โล่ป้องกัน: ลดดาเมจ 65% (เซิร์ฟเวอร์นับเวลาโล่เอง)
    // เซิร์ฟเวอร์เป็นคนนับ HP: ทั้งคู่เริ่ม DUEL_HP เท่ากัน หมด = แพ้ทันที (ไม่ต้องรอผู้แพ้แจ้ง จึงโกงให้เสมอไม่ได้)
    const hp = Math.max(0, (Number.isFinite(tg.du.hp) ? tg.du.hp : DUEL_HP) - dmg);
    this.setAtt(tw, { du: { ...tg.du, hp, iv: now } });
    try {
      tw.send(JSON.stringify({ type: "pvp:hit", from: me.playerId, name: me.name || "ผู้เล่น", dmg, cr: d.cr ? 1 : 0, hp, max: DUEL_HP }));
    } catch {}
    if (hp <= 0) this.endDuel(me.du.k, me.playerId, "ko");
  }

  // ===== ระบบอุ้มคนล้ม =====
  // คนล้ม (dn=1) ต้องกดยอมก่อน → เซิร์ฟเวอร์จับคู่ cy(คนอุ้ม→คนล้ม) / cr(คนล้ม→คนอุ้ม)
  // ส่งถึงคลินิก/โรงพยาบาล (sc = i:clinic / i:hospital) แล้วคนอุ้มส่ง deliver → คนล้มได้รับ heal
  handleCarry(ws, d) {
    const me = ws.deserializeAttachment() || {};
    const from = me.playerId;
    const to = String(d.to || "").slice(0, 40);
    const act = String(d.act || "");
    if (!from || !to || to === from) return;
    const peer = this.findWs(to);
    const pa = peer ? peer.deserializeAttachment() || {} : null;
    const out = (w, o) => { try { w.send(JSON.stringify({ type: "carry", ...o })); } catch {} };
    if (!peer) { if (act === "req") out(ws, { act: "no", from: to, reason: "gone" }); return; }
    if (me.uid && pa.uid === me.uid) return;

    if (act === "req") {
      const near = [me.x, me.y, pa.x, pa.y].every(Number.isFinite) && Math.hypot(me.x - pa.x, me.y - pa.y) <= CARRY_RANGE;
      const fun = d.fun === 1; // อุ้มเล่นๆ: เป้าหมายไม่ต้องล้ม แต่ต้องว่างทั้งคู่
      const bad = fun
        ? me.dn || me.cy || me.cr || pa.dn || pa.cy || pa.cr || me.sc !== "w" || pa.sc !== "w" || !near
        : me.dn || me.cy || pa.dn !== 1 || pa.cr || me.sc !== "w" || pa.sc !== "w" || !near;
      if (bad) return out(ws, { act: "no", from: to, reason: "busy" });
      return out(peer, { act: "req", from, name: me.name || "ผู้เล่น", fun: fun ? 1 : 0 });
    }
    if (act === "ok" && d.fun === 1) { // คนถูกอุ้มเล่นๆ (ยังไม่ล้ม) → คนอุ้ม
      if (me.dn || me.cr || me.cy || pa.dn || pa.cy || pa.cr) return out(peer, { act: "no", from, reason: "busy" });
      this.setAtt(ws, { cr: to, crFun: 1 });
      this.setAtt(peer, { cy: from });
      return out(peer, { act: "ok", from, fun: 1 });
    }
    if (act === "ok") { // คนล้ม → คนอุ้ม
      if (me.dn !== 1 || me.cr || (pa.cy && pa.cy !== from)) return out(peer, { act: "no", from, reason: "busy" });
      this.setAtt(ws, { cr: to });
      this.setAtt(peer, { cy: from });
      return out(peer, { act: "ok", from });
    }
    if (act === "revive") { // คนมียา → คนล้ม: ชุบให้ฟื้นทันที (ฝั่งคนใช้หักยาเมื่อได้ "revived")
      const near = [me.x, me.y, pa.x, pa.y].every(Number.isFinite) && Math.hypot(me.x - pa.x, me.y - pa.y) <= CARRY_RANGE;
      if (me.dn || !pa.dn || pa.crFun || !near) return out(ws, { act: "no", from: to, reason: "busy" });
      const cw = pa.cr ? this.findWs(pa.cr) : null;
      this.setAtt(peer, { dn: 0, cr: "", cy: "" });
      if (cw && (cw.deserializeAttachment() || {}).cy === to) { this.setAtt(cw, { cy: "" }); out(cw, { act: "drop", from: to }); }
      out(ws, { act: "revived", from: to });
      return out(peer, { act: "revive", from, name: me.name || "ผู้เล่น" });
    }
    if (act === "no") {
      return out(peer, { act: "no", from, reason: d.reason === "busy" ? "busy" : "decline" });
    }
    if (act === "drop") {
      if (me.cy !== to && me.cr !== to) return;
      this.setAtt(ws, { cy: "", cr: "", crFun: 0 });
      if (pa.cy === from || pa.cr === from) this.setAtt(peer, { cy: "", cr: "", crFun: 0 });
      return out(peer, { act: "drop", from });
    }
    if (act === "deliver") { // คนอุ้ม → คนล้ม
      if (me.cy !== to || pa.cr !== from || pa.crFun) return;
      if (me.sc !== "i:clinic" && me.sc !== "i:hospital") return;
      this.setAtt(ws, { cy: "" });
      this.setAtt(peer, { cr: "" });
      return out(peer, { act: "heal", from });
    }
  }

  // ลานแคมป์ร่วมกัน: เซิร์ฟเวอร์ไม่เก็บสถานะ แค่กรองค่าแล้วกระจายให้คนอื่นในห้อง (ฝั่งรับเช็คเองว่าอยู่ใกล้แคมป์ไหม)
  handleCamp(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId) return;
    const act = String(d.act || "");
    if (!CAMP_ACTS.has(act)) return;
    const now = Date.now();
    if (now - (me.lastCamp || 0) < 250) return;
    this.setAtt(ws, { lastCamp: now });
    const out = { type: "camp", from: me.playerId, name: me.name || "ผู้เล่น", act };
    if (act === "fire") out.rem = Math.max(0, Math.min(600000, Number(d.rem) | 0));
    if (act === "story") out.i = Math.max(0, Math.min(9, Number(d.i) | 0));
    if (act === "grill") out.f = /^[A-Za-z0-9_]{1,16}$/.test(String(d.f || "")) ? String(d.f) : "";
    this.broadcast(out, ws);
  }

  findWs(id) {
    return this.ctx.getWebSockets().find((w) => w.deserializeAttachment()?.playerId === id);
  }

  // ผู้เล่นรายงานผู้เล่นอื่น: ส่งเข้า AccountHub (พร้อมข้อความล่าสุดของคนนั้นเป็นหลักฐาน) • จำกัดความถี่กันสแปม
  async handleReport(ws, me, d) {
    const now = Date.now();
    const tid = String(d.target || "").slice(0, 40);
    if (!me.playerId || !tid || tid === me.playerId) return;
    if (now - (me.lastRep || 0) < 20000) { try { ws.send(JSON.stringify({ type: "report:ok", slow: 1 })); } catch {} return; }
    let tgt = null;
    for (const w of this.ctx.getWebSockets()) { let a = null; try { a = w.deserializeAttachment(); } catch {} if (a && a.playerId === tid) { tgt = a; break; } }
    if (!tgt) return;
    const key = me.playerId + ">" + tid;
    this.repSeen = this.repSeen || new Map();
    if (now - (this.repSeen.get(key) || 0) < 600000) { try { ws.send(JSON.stringify({ type: "report:ok", dup: 1 })); } catch {} return; }
    this.repSeen.set(key, now);
    if (this.repSeen.size > 500) this.repSeen.clear();
    this.setAtt(ws, { lastRep: now });
    const clean = (x, n) => Array.from(String(x || "").replace(/[\u0000-\u001f\u007f<>]/g, " ").trim()).slice(0, n).join("");
    const rep = {
      room: me.rid || "", reason: clean(d.reason, 30) || "อื่น ๆ",
      by: { n: clean(me.name, 16), u: (me.pf && me.pf.u) || "", p: me.playerId },
      to: { n: clean(tgt.name, 16), u: (tgt.pf && tgt.pf.u) || "", p: tid },
      lines: (this.recent || []).filter((m) => m.pid === tid).slice(-5).map((m) => ({ x: clean(m.x, 120), t: m.t })),
    };
    try { await this.env.ACCOUNTS.get(this.env.ACCOUNTS.idFromName("main")).fetch(new Request("https://hub/report-add", { method: "POST", body: JSON.stringify(rep) })); } catch {}
    try { ws.send(JSON.stringify({ type: "report:ok" })); } catch {}
  }

  setAtt(ws, patch) {
    const cur = ws.deserializeAttachment() || {};
    ws.serializeAttachment({ ...cur, ...patch });
  }

  tradeSend(ws, obj) {
    try { ws.send(JSON.stringify({ type: "trade", ...obj })); } catch {}
  }

  marrySend(ws, obj) {
    try { ws.send(JSON.stringify({ type: "marry", ...obj })); } catch {}
  }

  // ไร่ร่วมของคู่แต่งงาน: ส่งภาพสรุปไร่ (พิกัด/น้ำ/ปุ๋ย/พืช) ให้ผู้เล่นเป้าหมายเท่านั้น ไม่เก็บอะไรไว้ฝั่งเซิร์ฟเวอร์
  // เซิร์ฟเวอร์ใส่ uid ของผู้ส่งเอง ฝั่งรับจะรับเฉพาะ uid ที่ตรงกับคู่ในเซฟตัวเอง
  handleFarm(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId || !me.uid) return; // ไร่ร่วมใช้ได้เฉพาะผู้ที่ล็อกอิน
    const to = String(d.to || "").slice(0, 40);
    if (!to || to === me.playerId) return;
    const peer = this.findWs(to);
    if (!peer) return;
    if ((peer.deserializeAttachment() || {}).uid === me.uid) return;
    const send = (obj) => { try { peer.send(JSON.stringify({ type: "farm", from: me.playerId, uid: me.uid, ...obj })); } catch {} };
    if (d.off) return send({ off: 1 });
    if (!Array.isArray(d.s)) return;
    const now = Date.now();
    // กันส่งรัว: จำกัดต่อผู้รับ (เจ้าของห้องส่งให้สมาชิกหลายคนได้)
    const lf = me.lastFarmTo || {};
    if (now - (lf[to] || 0) < 400) return;
    const nlf = { ...lf, [to]: now };
    for (const k of Object.keys(nlf)) if (now - nlf[k] > 60000) delete nlf[k];
    this.setAtt(ws, { lastFarmTo: nlf });
    const s = [];
    for (const e of d.s.slice(0, 350)) {
      if (!Array.isArray(e)) continue;
      const crop = typeof e[3] === "string" && /^[A-Za-z0-9_]{1,16}$/.test(e[3]) ? e[3] : 0;
      s.push([e[0] | 0, e[1] | 0, e[2] & 7, crop, Math.max(0, Math.min(99, Number(e[4]) || 0)), Math.max(0, Math.min(9, e[5] | 0))]);
    }
    send({ s });
  }

  // ช่วยงานในไร่ของคู่: ส่งคำขอ (รดน้ำ/ปลูก/ใส่ปุ๋ย/เก็บเกี่ยว/ขุด/ถอนต้นเหี่ยว) ไปให้เจ้าของไร่ตัดสิน แล้วส่งคำตอบ ok/no กลับ
  // เซิร์ฟเวอร์ใส่ from/uid ของผู้ส่งเอง และกรองค่าทุกช่องก่อนส่งต่อ (ฝั่งรับเช็คเองอีกชั้นว่า uid ตรงกับคู่ในเซฟ)
  handleFact(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId || !me.uid) return;
    const to = String(d.to || "").slice(0, 40);
    if (!to || to === me.playerId) return;
    const peer = this.findWs(to);
    if (!peer) return;
    if ((peer.deserializeAttachment() || {}).uid === me.uid) return;
    const op = String(d.op || "");
    const reply = op === "ok" || op === "no";
    if (!reply && !FACT_OPS.has(op)) return;
    if (!reply) {
      const now = Date.now();
      if (now - (me.lastFact || 0) < 80) return;
      this.setAtt(ws, { lastFact: now });
    }
    const out = { type: "fact", from: me.playerId, uid: me.uid, op, x: Number(d.x) | 0, y: Number(d.y) | 0 };
    if (reply) {
      const k = String(d.k || "");
      if (!FACT_OPS.has(k)) return;
      out.k = k;
      if (op === "no") out.why = FACT_WHY.has(String(d.why || "")) ? String(d.why) : "busy";
    }
    const t = String(d.t || "");
    if (/^[A-Za-z0-9_]{1,16}$/.test(t)) out.t = t;
    try { peer.send(JSON.stringify(out)); } catch {}
  }

  // ขอเป็นแฟน (stage=date) / ขอแต่งงาน (stage=wed) ระหว่างผู้เล่น: เซิร์ฟเวอร์เก็บคำขอที่ค้างอยู่ฝั่งผู้รับ
  // แล้วส่ง "ok" ให้ทั้งคู่พร้อมกันพร้อม uid/ชื่อของอีกฝ่าย (uid คือไอดีถาวรที่เก็บในเซฟ ใช้จำคู่ข้ามเซสชัน)
  handleMarry(ws, d) {
    const me = ws.deserializeAttachment() || {};
    const from = me.playerId;
    const to = String(d.to || "").slice(0, 40);
    const act = String(d.act || "");
    if (!from || !to || to === from) return;
    const peer = this.findWs(to);
    if (me.uid && peer?.deserializeAttachment()?.uid === me.uid) return;

    if (act === "req") {
      const stage = String(d.stage || "");
      if (!MARRY_STAGES.has(stage)) return;
      if (!me.uid) return this.marrySend(ws, { act: "no", from: to, reason: "taken" });
      if (!peer) return this.marrySend(ws, { act: "no", from: to, reason: "gone" });
      const pa = peer.deserializeAttachment() || {};
      const pending = pa.mr && Date.now() - pa.mr.t < 30000 && pa.mr.f !== from;
      if (pending || me.du || pa.du) return this.marrySend(ws, { act: "no", from: to, reason: "busy" });
      this.setAtt(peer, { mr: { f: from, s: stage, t: Date.now() } });
      return this.marrySend(peer, { act: "req", from, name: me.name || "ผู้เล่น", uid: me.uid, stage });
    }

    if (act === "no") {
      if (me.mr?.f === to) this.setAtt(ws, { mr: null });
      if (peer) this.marrySend(peer, { act: "no", from, reason: MARRY_NO.has(d.reason) ? d.reason : "decline" });
      return;
    }

    if (act === "yes") {
      const mr = me.mr;
      const pa = peer?.deserializeAttachment() || {};
      if (!peer || !mr || mr.f !== to || Date.now() - mr.t > 30000 || !me.uid || !pa.uid) {
        this.setAtt(ws, { mr: null });
        return this.marrySend(ws, { act: "cancel", from: to });
      }
      this.setAtt(ws, { mr: null });
      this.marrySend(ws, { act: "ok", from: to, uid: pa.uid, name: pa.name || "ผู้เล่น", stage: mr.s });
      this.marrySend(peer, { act: "ok", from, uid: me.uid, name: me.name || "ผู้เล่น", stage: mr.s });
      return;
    }

    if (act === "cancel") {
      const pa = peer?.deserializeAttachment() || {};
      if (peer && pa.mr?.f === from) {
        this.setAtt(peer, { mr: null });
        this.marrySend(peer, { act: "cancel", from });
      }
    }
  }

  // ชื่อลูกของคู่ผู้เล่น: เก็บตามคู่ uid (เรียงแล้ว) ใครส่ง set ก่อนคือชื่อที่ใช้ร่วมกัน อีกฝั่งส่ง get/รับ push แล้วใช้ชื่อเดียวกัน
  // since = เวลาที่ฝั่งผู้ส่งเริ่มตกลงมีลูก (ชื่อที่เก่ากว่านั้นถือเป็นลูกคนก่อน ไม่นำมาใช้)
  async handleKid(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId || !me.uid) return;
    const other = String(d.uid || "").slice(0, 40);
    if (!UID_RE.test(other) || other === me.uid) return;
    const act = String(d.act || "");
    const since = Math.max(0, Number(d.since) || 0);
    const key = "kid:" + [me.uid, other].sort().join(":");
    const send = (w, obj) => { try { w.send(JSON.stringify({ type: "kid", ...obj })); } catch {} };
    let rec = await this.ctx.storage.get(key);
    if (rec && rec.t < since) rec = null;
    if (act === "get") return send(ws, { act: "child", uid: other, rec: rec || null });
    if (act === "set") {
      if (!rec) {
        const n = Array.from(String(d.n || "").replace(/[<>&"]/g, "").trim()).slice(0, 8).join("") || "น้องใหม่";
        const col = (v) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : "");
        const hs = typeof d.hs === "string" && /^[a-z]{1,10}$/.test(d.hs) ? d.hs : "";
        rec = { n, g: d.g === "m" ? "m" : "f", hr: col(d.hr), sk: col(d.sk), hs, by: me.uid, byName: me.name || "ผู้เล่น", t: Date.now() };
        await this.ctx.storage.put(key, rec);
        for (const w of this.ctx.getWebSockets()) {
          if ((w.deserializeAttachment() || {}).uid === other) send(w, { act: "child", uid: me.uid, rec });
        }
      }
      return send(ws, { act: "child", uid: other, rec });
    }
  }

  // ผังของประจำบ้านร่วม (คู่แต่งงาน/ปาร์ตี้): เก็บตามคู่ uid (เรียงแล้ว) ฝั่งไหนจัดบ้านก็ส่ง set มา เซิร์ฟเวอร์เก็บ + ดันให้อีกฝั่งทันที
  // get = ขอผังล่าสุดตอนเข้าบ้าน • pos = ตำแหน่งใหม่ของของประจำบ้านแต่ละชิ้น • sold = ชิ้นที่ขายไปแล้ว (รวมแบบ union ไม่หายย้อนหลัง) • t = เวลาที่ฝั่งผู้ส่งแก้ (ไว้เทียบว่าใครใหม่กว่า)
  async handleHome(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId || !me.uid) return;
    const other = String(d.uid || "").slice(0, 40);
    if (!UID_RE.test(other) || other === me.uid) return;
    const act = String(d.act || "");
    const key = "home:" + [me.uid, other].sort().join(":");
    const send = (w, obj) => { try { w.send(JSON.stringify({ type: "home", ...obj })); } catch {} };
    const rec = await this.ctx.storage.get(key);
    if (act === "get") return send(ws, { act: "layout", uid: other, rec: rec || null });
    if (act !== "set") return;
    const now = Date.now();
    this.homeAt = this.homeAt || new Map();
    if (now - (this.homeAt.get(me.uid) || 0) < HOME_GAP) return;
    this.homeAt.set(me.uid, now);
    if (this.homeAt.size > 500) this.homeAt.clear();
    const pos = {};
    if (d.pos && typeof d.pos === "object" && !Array.isArray(d.pos)) {
      let n = 0;
      for (const k of Object.keys(d.pos)) {
        if (n >= HOME_MAX) break;
        if (!HOME_ID_RE.test(k)) continue;
        const p = d.pos[k];
        if (!Array.isArray(p) || p.length !== 2) continue;
        const x = p[0], y = p[1];
        if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x > 40 || y < 0 || y > 20) continue;
        pos[k] = [x, y];
        n++;
      }
    }
    const sold = {};
    for (const k of Object.keys((rec && rec.sold) || {})) if (HOME_ID_RE.test(k)) sold[k] = 1;
    if (d.sold && typeof d.sold === "object" && !Array.isArray(d.sold)) {
      for (const k of Object.keys(d.sold)) {
        if (Object.keys(sold).length >= HOME_MAX) break;
        if (HOME_ID_RE.test(k) && d.sold[k]) sold[k] = 1;
      }
    }
    const t = Math.min(now + 86400000, Math.max(0, Math.floor(Number(d.t) || now)));
    const next = { pos, sold, by: me.uid, t };
    await this.ctx.storage.put(key, next);
    for (const w of this.ctx.getWebSockets()) {
      if ((w.deserializeAttachment() || {}).uid === other) send(w, { act: "layout", uid: me.uid, rec: next });
    }
  }

  // เข้าชมบ้านเพื่อน (อ่านอย่างเดียว): ask (ผู้ชม→เจ้าของ) / snap (เจ้าของ→ผู้ชม ผังย่อ) / deny
  // เซิร์ฟเวอร์ตรวจว่าเจ้าของเปิดให้ชม (ho) จริง และกรองผังให้เหลือเฉพาะรูปแบบที่ถูกต้อง
  handleHv(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId) return;
    const act = String(d.act || "");
    const to = String(d.to || "").slice(0, 40);
    if (!to || to === me.playerId) return;
    const now = Date.now();
    this.hvAt = this.hvAt || new Map();
    if (now - (this.hvAt.get(me.playerId) || 0) < 1000) return;
    this.hvAt.set(me.playerId, now);
    if (this.hvAt.size > 500) this.hvAt.clear();
    const target = this.ctx.getWebSockets().find((w) => (w.deserializeAttachment() || {}).playerId === to);
    const send = (w, o) => { try { w.send(JSON.stringify({ type: "hv", ...o })); } catch {} };
    const name = String(me.name || "ผู้เล่น").slice(0, 16);
    if (act === "ask") {
      if (!target || (target.deserializeAttachment() || {}).ho !== 1) return send(ws, { act: "deny" });
      return send(target, { act: "ask", from: me.playerId, name });
    }
    if (!target) return;
    if (act === "deny") return send(target, { act: "deny" });
    if (act !== "snap" || me.ho !== 1) return;
    const hl = Math.max(0, Math.min(3, Number(d.hl) | 0));
    const furn = {};
    let n = 0;
    if (d.furn && typeof d.furn === "object" && !Array.isArray(d.furn)) {
      for (const k of Object.keys(d.furn)) {
        if (n >= 30) break;
        const c = Number(d.furn[k]);
        if (/^[a-z0-9_]{1,16}$/.test(k) && c >= 1 && c <= 6) { furn[k] = Math.floor(c); n++; }
      }
    }
    const fp = {};
    n = 0;
    if (d.fp && typeof d.fp === "object" && !Array.isArray(d.fp)) {
      for (const k of Object.keys(d.fp)) {
        if (n >= HOME_MAX) break;
        const p = d.fp[k];
        if (!/^[A-Za-z0-9_|@,#\-]{1,30}$/.test(k) || !Array.isArray(p) || p.length !== 2) continue;
        if (!Number.isInteger(p[0]) || !Number.isInteger(p[1]) || p[0] < 0 || p[0] > 40 || p[1] < 0 || p[1] > 20) continue;
        fp[k] = [p[0], p[1]];
        n++;
      }
    }
    const sold = {};
    n = 0;
    if (d.sold && typeof d.sold === "object" && !Array.isArray(d.sold)) {
      for (const k of Object.keys(d.sold)) {
        if (n >= HOME_MAX) break;
        if (d.sold[k] && /^b[0-3]\|[a-z]{2,10}@\d{1,2},\d{1,2}$/.test(k)) { sold[k] = 1; n++; }
      }
    }
    send(target, { act: "snap", from: me.playerId, name, hl, furn, fp, sold });
  }

  // หย่า (ผู้เล่นไปขอที่ลุงชัยในเกมแล้ว): แจ้งอีกฝ่ายตาม uid ถ้าออนไลน์ส่งทันที ถ้าไม่อยู่เก็บไว้ส่งตอนเข้าห้อง
  // uid ผู้ส่งมาจากเซิร์ฟเวอร์เอง (ปลอมไม่ได้) ฝั่งเกมจะทำงานต่อเมื่อ uid ตรงกับคู่ที่บันทึกไว้เท่านั้น
  async handleDivorce(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.uid) return;
    const target = String(d.uid || "").slice(0, 40);
    if (!UID_RE.test(target) || target === me.uid) return;
    const msg = JSON.stringify({ type: "divorce", uid: me.uid, name: me.name || "ผู้เล่น" });
    let sent = false;
    for (const w of this.ctx.getWebSockets()) {
      if (w.deserializeAttachment()?.uid === target) { try { w.send(msg); sent = true; } catch {} }
    }
    if (!sent) await this.ctx.storage.put("dv:" + target + ":" + me.uid, { name: me.name || "ผู้เล่น", t: Date.now() });
  }

  // เซิร์ฟเวอร์เป็นผู้ตัดสิน: เก็บข้อเสนอ/การล็อกของแต่ละฝั่ง แล้วส่ง commit ให้ทั้งคู่พร้อมกันครั้งเดียว
  // โอนเงินธนาคารระหว่างผู้เล่น: ส่งต่อถึงปลายทาง ถ้าไม่อยู่/บัญชีเดียวกัน ตอบ fail ให้คนโอนคืนเงินเอง
  handleBank(ws, d) {
    const me = ws.deserializeAttachment() || {};
    const from = me.playerId;
    const to = String(d.to || "").slice(0, 40);
    const act = String(d.act || "");
    const tx = String(d.tx || "").slice(0, 40);
    if (!from || !to || to === from || !tx || (act !== "send" && act !== "ok")) return;
    const peer = this.findWs(to);
    const pa = peer?.deserializeAttachment();
    const fail = () => { try { ws.send(JSON.stringify({ type: "bank", act: "fail", from: to, tx })); } catch {} };
    if (!peer || (me.uid && pa?.uid === me.uid)) { if (act === "send") fail(); return; }
    const out = { type: "bank", act, from, tx };
    if (act === "send") {
      const amt = Math.floor(Number(d.amt) || 0);
      if (amt < 1 || amt > 9999999) return fail();
      out.amt = amt;
    }
    try { peer.send(JSON.stringify(out)); } catch { if (act === "send") fail(); }
  }

  async handleTrade(ws, d) {
    const me = ws.deserializeAttachment() || {};
    const from = me.playerId;
    const to = String(d.to || "").slice(0, 40);
    const act = String(d.act || "");
    if (!from || !to || to === from) return;
    const peer = this.findWs(to);
    if (me.uid && peer?.deserializeAttachment()?.uid === me.uid) return;
    const inTrade = (a, other) => a?.tr && a.tr.w === other;

    if (act === "req") {
      if (!peer) return this.tradeSend(ws, { act: "no", from: to, reason: "gone" });
      const pa = peer.deserializeAttachment() || {};
      const pending = pa.rq && Date.now() - pa.rq.t < 30000 && pa.rq.f !== from;
      if (me.tr || pa.tr || pending || me.du || pa.du) return this.tradeSend(ws, { act: "no", from: to, reason: "busy" });
      this.setAtt(peer, { rq: { f: from, t: Date.now() } });
      return this.tradeSend(peer, { act: "req", from, name: me.name || "ผู้เล่น" });
    }

    if (act === "no") {
      if (me.rq?.f === to) this.setAtt(ws, { rq: null });
      if (peer) this.tradeSend(peer, { act: "no", from, reason: d.reason === "busy" ? "busy" : "decline" });
      return;
    }

    if (act === "yes") {
      const pa = peer?.deserializeAttachment();
      if (!peer || me.rq?.f !== to || me.tr || pa?.tr) {
        this.setAtt(ws, { rq: null });
        return this.tradeSend(ws, { act: "cancel", from: to });
      }
      this.setAtt(ws, { rq: null, tr: { w: to, lk: 0 } });
      this.setAtt(peer, { rq: null, tr: { w: from, lk: 0 } });
      await this.ctx.storage.put("o:" + from, { m: 0, i: {}, v: 0 });
      await this.ctx.storage.put("o:" + to, { m: 0, i: {}, v: 0 });
      this.tradeSend(ws, { act: "start", from: to });
      this.tradeSend(peer, { act: "start", from });
      return;
    }

    if (act === "cancel") {
      if (inTrade(me, to)) {
        await this.endTrade(from, to, "cancel");
      } else {
        const pa = peer?.deserializeAttachment();
        if (peer && pa?.rq?.f === from) {
          this.setAtt(peer, { rq: null });
          this.tradeSend(peer, { act: "cancel", from });
        }
      }
      return;
    }

    // offer / lock ใช้ได้เฉพาะตอนอยู่ในเซสชันเดียวกัน
    if (!peer || !inTrade(me, to) || !inTrade(peer.deserializeAttachment(), from)) return;

    if (act === "offer") {
      const o = cleanOffer(d);
      const prev = (await this.ctx.storage.get("o:" + from)) || { v: 0 };
      const v = (prev.v || 0) + 1;
      await this.ctx.storage.put("o:" + from, { m: o.money, i: o.items, v });
      this.setAtt(ws, { tr: { w: to, lk: 0 } });
      this.setAtt(peer, { tr: { w: from, lk: 0 } }); // มีใครแก้ข้อเสนอ = ล็อกของทั้งสองฝั่งหลุด
      this.tradeSend(peer, { act: "offer", from, money: o.money, items: o.items, v });
      return;
    }

    if (act === "lock") {
      const theirs = await this.ctx.storage.get("o:" + to);
      if (!theirs || theirs.v !== (Number(d.sv) | 0)) {
        return this.tradeSend(ws, { act: "stale", from: to }); // ยังไม่เห็นข้อเสนอล่าสุดของอีกฝ่าย
      }
      this.setAtt(ws, { tr: { w: to, lk: 1 } });
      if (peer.deserializeAttachment()?.tr?.lk) {
        const mine = await this.ctx.storage.get("o:" + from);
        const pack = (o) => ({ money: o?.m || 0, items: o?.i || {} });
        await this.endTrade(from, to, null);
        this.tradeSend(ws, { act: "commit", from: to, mine: pack(mine), theirs: pack(theirs) });
        this.tradeSend(peer, { act: "commit", from, mine: pack(theirs), theirs: pack(mine) });
      } else {
        this.tradeSend(peer, { act: "lock", from });
      }
    }
  }


  // ---------- นอนพร้อมกัน ----------
  // สถานะอยู่ในหน่วยความจำ (this.sl) ถ้า DO ถูกรีสตาร์ทกลางคัน ฝั่งเกมจะหมดเวลาเองและไม่มีใครค้าง
  sleepSend(id, obj) {
    const w = this.findWs(id);
    if (w) { try { w.send(JSON.stringify({ type: "sleep", ...obj })); } catch {} }
  }

  sleepName(id) {
    return this.findWs(id)?.deserializeAttachment()?.name || "ผู้เล่น";
  }

  handleSleep(ws, d) {
    const me = ws.deserializeAttachment() || {};
    const from = me.playerId;
    if (!from) return;
    const act = String(d.act || "");
    if (this.sl && Date.now() - this.sl.t > SLEEP_ASK_MS + SLEEP_ACK_MS + 5000) this.sl = null; // ค้างนานผิดปกติ ล้างทิ้ง
    const sl = this.sl;

    if (act === "req") {
      if (sl) return this.sleepSend(from, { act: "busy" });
      let at = "", atn = "";
      const atRaw = String(d.at || "");
      if (HSK_RE.test(atRaw)) {
        for (const w of this.ctx.getWebSockets()) {
          const a = w.deserializeAttachment();
          if (a?.playerId && a.hsk === atRaw) { at = atRaw; atn = String(a.name || "ผู้เล่น").slice(0, 16); break; }
        }
      }
      const ask = new Set();
      for (const w of this.ctx.getWebSockets()) {
        const a = w.deserializeAttachment();
        if (!a?.playerId || a.playerId === from) continue;
        if (me.uid && a.uid === me.uid) continue;
        ask.add(a.playerId);
      }
      this.sl = { init: from, t: Date.now(), phase: "ask", ask, yes: new Set(), go: new Set(), done: new Set(), at, atn };
      if (ask.size === 0) return this.sleepGo();
      this.sleepSend(from, { act: "wait", n: ask.size });
      for (const id of ask) this.sleepSend(id, { act: "ask", from, name: me.name || "ผู้เล่น", at, atn });
      return;
    }

    if (!sl) return;

    if (act === "yes") {
      if (sl.phase !== "ask" || !sl.ask.has(from)) return;
      sl.yes.add(from);
      return this.sleepCheck();
    }

    if (act === "no") {
      if (sl.phase !== "ask" || !sl.ask.has(from)) return;
      const reason = d.reason === "busy" ? "busy" : "decline";
      for (const id of [sl.init, ...sl.ask]) {
        if (id !== from) this.sleepSend(id, { act: "denied", from, name: me.name || "ผู้เล่น", reason });
      }
      this.sl = null;
      return;
    }

    if (act === "cancel") {
      if (sl.phase !== "ask" || sl.init !== from) return;
      for (const id of sl.ask) this.sleepSend(id, { act: "cancel", from, name: me.name || "ผู้เล่น" });
      this.sl = null;
      return;
    }

    if (act === "tmo") {
      // ผู้ขอส่งมาเมื่อครบเวลา: คนที่ไม่ตอบจะถูกพาเข้านอนไปด้วย
      if (sl.phase !== "ask" || sl.init !== from) return;
      if (Date.now() - sl.t < SLEEP_ASK_MS - 2000) return;
      return this.sleepGo();
    }

    if (act === "done") {
      if (sl.phase !== "go" || !sl.go.has(from)) return;
      sl.done.add(from);
      return this.sleepCheck();
    }
  }

  sleepCheck() {
    const sl = this.sl;
    if (!sl) return;
    if (sl.phase === "ask") {
      if ([...sl.ask].every((i) => sl.yes.has(i))) this.sleepGo();
    } else if ([...sl.go].every((i) => sl.done.has(i))) {
      this.sleepJump();
    }
  }

  sleepGo() {
    const sl = this.sl;
    if (!sl) return;
    sl.phase = "go";
    sl.t = Date.now();
    const everyone = [sl.init, ...sl.ask].filter((id) => this.findWs(id));
    sl.go = new Set(everyone);
    for (const id of everyone) {
      const willing = id === sl.init || sl.yes.has(id);
      this.sleepSend(id, { act: "go", forced: !willing, at: sl.at || "", atn: sl.atn || "" });
    }
    setTimeout(() => { if (this.sl === sl) this.sleepJump(); }, SLEEP_ACK_MS); // กันค้างถ้ามีใครไม่ส่ง done
    if (everyone.length === 0) this.sleepJump();
  }

  // เลื่อน epoch ให้นาฬิกาห้องกระโดดไปต้นวันห้องถัดไป (06:00) แล้วส่งเวลาใหม่ให้ทุกคน
  sleepJump() {
    if (!this.sl) return;
    this.sl = null;
    const el = ((Date.now() - this.epoch) / 1000) * CLOCK_RATE;
    const k = Math.floor(el / CLOCK_LEN);
    const delta = (((k + 1) * CLOCK_LEN - el) / CLOCK_RATE) * 1000 + 50;
    this.epoch -= delta;
    this.ctx.storage.put("epoch", this.epoch).catch(() => {});
    this.broadcast(this.timeMsg());
  }

  sleepLeave(id) {
    const sl = this.sl;
    if (!sl) return;
    if (sl.init === id && sl.phase === "ask") {
      for (const o of sl.ask) this.sleepSend(o, { act: "cancel", from: id, name: "ผู้ขอนอน" });
      this.sl = null;
      return;
    }
    sl.ask.delete(id); sl.yes.delete(id); sl.go.delete(id); sl.done.delete(id);
    this.sleepCheck();
  }

  async endTrade(a, b, notify) {
    for (const id of [a, b]) {
      const w = this.findWs(id);
      if (w) {
        this.setAtt(w, { tr: null, rq: null });
        if (notify) this.tradeSend(w, { act: notify, from: id === a ? b : a });
      }
    }
    await this.ctx.storage.delete(["o:" + a, "o:" + b]);
  }

  handleLeave(ws) {
    const player = ws.deserializeAttachment();
    if (!player?.playerId || player.tb) return;

    if (player.tr?.w) {
      const other = this.findWs(player.tr.w);
      if (other && other !== ws && other.deserializeAttachment()?.tr?.w === player.playerId) {
        this.setAtt(other, { tr: null });
        this.tradeSend(other, { act: "cancel", from: player.playerId, reason: "left" });
      }
      this.ctx.storage.delete(["o:" + player.playerId, "o:" + player.tr.w]).catch(() => {});
    }

    const stillHere = this.ctx.getWebSockets().some((o) => {
      if (o === ws) return false;
      const a = o.deserializeAttachment();
      return a?.playerId === player.playerId;
    });

    if (!stillHere) {
      if (player.cy || player.cr) {
        const pw = this.findWs(player.cy || player.cr);
        if (pw) {
          const pc = pw.deserializeAttachment() || {};
          if (pc.cy === player.playerId || pc.cr === player.playerId) {
            this.setAtt(pw, { cy: "", cr: "", crFun: 0 });
            try { pw.send(JSON.stringify({ type: "carry", act: "drop", from: player.playerId })); } catch {}
          }
        }
      }
      if (player.du) this.endDuel(player.du.k, player.du.w, "left"); // คู่ต่อสู้หลุด/ออก = อีกฝ่ายชนะ
      for (const w of this.ctx.getWebSockets()) {
        const a = w.deserializeAttachment();
        if (a?.dq?.f === player.playerId) {
          this.setAtt(w, { dq: null });
          this.duelSend(w, { act: "cancel", from: player.playerId });
        }
      }
      this.ctx.storage.delete("av:" + player.playerId).catch(() => {});
      this.hostLeft(player, ws).catch(() => {});
      this.sleepLeave(player.playerId);
      this.broadcast({
        type: "player:leave",
        id: player.playerId,
        playerId: player.playerId,
        player: { id: player.playerId, playerId: player.playerId },
      }, ws);
    }
  }

  // ===== 🏪 สหกรณ์ของห้อง: ทุกคนส่งผลผลิตเข้าโควตาร่วมกัน (เก็บถาวรใน storage "coop") =====
  async coopState() {
    let c = this.coop;
    if (!c) c = this.coop = (await this.ctx.storage.get("coop")) || { id: 0, have: {}, who: {}, claimed: {}, fin: 0 };
    if (c.fin && Date.now() - c.fin > COOP_GAP_MS) {
      c = this.coop = { id: c.id + 1, have: {}, who: {}, claimed: {}, fin: 0 };
      await this.ctx.storage.put("coop", c);
    }
    return c;
  }

  coopMsg(c) {
    const gi = c.id % COOP_GOALS.length, g = COOP_GOALS[gi];
    const top = Object.values(c.who).sort((a, b) => b.c - a.c).slice(0, 8).map((w) => [w.n, w.c]);
    return { type: "coop", act: "st", id: c.id, g: gi, t: g.t, need: g.need, have: c.have, top, done: c.fin ? 1 : 0, left: c.fin ? Math.max(0, COOP_GAP_MS - (Date.now() - c.fin)) : 0 };
  }

  async handleCoop(ws, d) {
    const me = ws.deserializeAttachment() || {};
    if (!me.playerId || !me.uid) return;
    const now = Date.now();
    if (now - (me.lastCoop || 0) < 150) return;
    this.setAtt(ws, { lastCoop: now });
    const c = await this.coopState();
    const gi = c.id % COOP_GOALS.length, g = COOP_GOALS[gi];
    const act = String(d.act || "");
    if (act === "give") {
      const k = String(d.k || ""), req = Math.max(0, Math.min(99, Number(d.n) | 0));
      let n = 0;
      if (!c.fin && req > 0 && Object.prototype.hasOwnProperty.call(g.need, k)) {
        n = Math.max(0, Math.min(req, g.need[k] - (c.have[k] || 0)));
        if (n > 0) {
          c.have[k] = (c.have[k] || 0) + n;
          const w = c.who[me.uid] || (c.who[me.uid] = { n: "", c: 0 });
          w.n = String(me.name || "ผู้เล่น").slice(0, 16);
          w.c += n;
          if (Object.keys(g.need).every((x) => (c.have[x] || 0) >= g.need[x])) c.fin = Date.now();
          await this.ctx.storage.put("coop", c);
        }
      }
      try { ws.send(JSON.stringify({ type: "coop", act: "ack", k, req, n, id: c.id })); } catch {}
      if (n > 0) this.broadcast(this.coopMsg(c));
      return;
    }
    if (act === "claim") {
      let ok = 0;
      if (c.fin && !c.claimed[me.uid]) {
        c.claimed[me.uid] = 1;
        ok = 1;
        await this.ctx.storage.put("coop", c);
      }
      try { ws.send(JSON.stringify({ type: "coop", act: "rw", ok, id: c.id, g: gi })); } catch {}
      return;
    }
    try { ws.send(JSON.stringify(this.coopMsg(c))); } catch {}
  }

  broadcast(data, except = null) {
    const payload = JSON.stringify(data);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except) continue;
      try { ws.send(payload); } catch {}
    }
  }
}
