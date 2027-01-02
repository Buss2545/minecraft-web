// ห้องของเกม "คืนสุดท้ายที่บางสนธยา" (/zombie/): ส่งต่อข้อความระหว่างผู้เล่นเท่านั้น เจ้าของห้อง (เบราว์เซอร์คนแรก) เป็นผู้จำลองเมือง
const MAX = 4;
const HOST_ONLY = new Set(["world", "snap", "got", "used", "killed", "bite", "deal", "felled"]);
const CLIENT = new Set(["me", "door", "take", "put", "corpse", "hit", "noise", "ate", "ev", "drop", "pick", "chop", "build", "unbuild", "draw", "buy", "aid", ...HOST_ONLY]);

export class ZedRoom {
  constructor(state, env) {
    this.env = env;
    this.checked = 0;
    this.peers = new Map(); // ws → {id, n, t}
    this.next = 1;
    this.host = 0;
  }
  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });
    const [client, server] = Object.values(new WebSocketPair());
    server.accept();
    this.join(server, request.headers.get("x-zed-admin") === "1");
    return new Response(null, { status: 101, webSocket: client });
  }
  send(ws, msg) {
    try { ws.send(typeof msg === "string" ? msg : JSON.stringify(msg)); } catch {}
  }
  cast(msg, except) {
    const s = JSON.stringify(msg);
    for (const ws of this.peers.keys()) if (ws !== except) this.send(ws, s);
  }
  // แอดมินล็อกเกมระหว่างมีคนเล่นอยู่ = เตะคนที่ไม่ใช่แอดมินออก (เช็กไม่เกินทุก 10 วินาที)
  async checkLock(now = Date.now()) {
    if (!this.env || now - this.checked < 10000) return;
    this.checked = now;
    let L;
    try {
      const hub = this.env.ACCOUNTS.get(this.env.ACCOUNTS.idFromName("main"));
      L = (await (await hub.fetch(new Request("https://hub/locks", { method: "POST", body: "{}" }))).json()).locks.zed;
    } catch { return; }
    if (!L || !L.on) return;
    for (const [ws, p] of [...this.peers]) if (!p.admin) { try { ws.close(4003, "locked"); } catch {} this.leave(ws); }
  }
  join(ws, admin = false) {
    if (this.peers.size >= MAX) { try { ws.close(4001, "full"); } catch {} return null; }
    const me = { id: this.next++, n: 0, t: 0, admin };
    const others = [...this.peers.values()].map((p) => p.id);
    this.peers.set(ws, me);
    if (!this.host) this.host = me.id;
    this.send(ws, { t: "hi", id: me.id, host: this.host, peers: others });
    this.cast({ t: "join", from: me.id }, ws);
    ws.addEventListener("message", (e) => this.message(ws, e.data));
    const bye = () => this.leave(ws);
    ws.addEventListener("close", bye);
    ws.addEventListener("error", bye);
    return me;
  }
  message(ws, data) {
    const me = this.peers.get(ws);
    if (!me || typeof data !== "string" || data.length > 60000) return;
    const now = Date.now();
    if (now - me.t > 1000) { me.t = now; me.n = 0; }
    if (++me.n > 120) return;
    this.checkLock(now);
    let m;
    try { m = JSON.parse(data); } catch { return; }
    if (!m || !CLIENT.has(m.t) || (HOST_ONLY.has(m.t) && me.id !== this.host)) return;
    m.from = me.id;
    const to = m.to;
    delete m.to;
    if (to === undefined) return this.cast(m, ws);
    for (const [peer, p] of this.peers) if (p.id === to && peer !== ws) this.send(peer, m);
  }
  leave(ws) {
    const me = this.peers.get(ws);
    if (!me) return;
    this.peers.delete(ws);
    this.cast({ t: "leave", from: me.id });
    if (me.id !== this.host) return;
    this.host = this.peers.size ? Math.min(...[...this.peers.values()].map((p) => p.id)) : 0;
    if (this.host) this.cast({ t: "host", id: this.host });
  }
}
