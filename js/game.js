
const GAME = { W: 360, H: 600, TPS: 30, MAXTICKS: 10800, PR: 9, MAXLV: [8, 8, 4, 4, 5, 5, 4, 4, 5, 4, 4] };
const PTS = [10, 15, 40, 30, 500];
const XPV = [1, 1, 5, 3, 40];
const HP0 = [20, 12, 130, 34, 0];
const RAD = [8, 6, 13, 9, 26];
const CONTACT = [8, 6, 16, 8, 22];
const SPD = [0.95, 1.9, 0.6, 0.8, 0.5];
const CDTAB = [12, 11, 10, 9, 8, 7, 6, 5, 4];
const WCD = [0, 3, 2];
const WSPD = [0, 11, 10];
const WDM = [0, 0.9, 0.5];
const WSPR = [0, 0.05, 0.12];
const WPI = [0, 1, 0];
const WLF = [0, 26, 22];
const WDUR = 210;

function mk(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function xpNeed(l) {
  return 4 + 3 * l + Math.floor(l * l / 2);
}

function createDirector(seed) {
  const r = mk((seed ^ 0x5bd1e995) >>> 0);
  const out = [];
  let nb = 20;
  let nr = 1300;
  let nt = 2700;
  let ns = 4500;
  function edge() {
    const e = Math.floor(r() * 4);
    const p = r();
    if (e === 0) return [p * GAME.W, -14];
    if (e === 1) return [GAME.W + 14, p * GAME.H];
    if (e === 2) return [p * GAME.W, GAME.H + 14];
    return [-14, p * GAME.H];
  }
  function add(k, x, y, t) {
    const m = 1 + 0.5 * t / 1800;
    const hp = k === 4 ? 700 + 650 * (Math.floor(t / 1800) - 1) : Math.round(HP0[k] * m);
    out.push({ k: k, x: x, y: y, hp: hp, ph: Math.floor(r() * 60) });
  }
  function group(k, n, t) {
    const c = edge();
    for (let i = 0; i < n; i++) add(k, c[0] + (r() - 0.5) * 50, c[1] + (r() - 0.5) * 50, t);
  }
  return {
    step: function (t) {
      out.length = 0;
      if (t >= nb) {
        const n = 1 + Math.floor(t / 3000);
        for (let i = 0; i < n; i++) {
          const p = edge();
          add(0, p[0], p[1], t);
        }
        nb = t + Math.max(14, 42 - Math.floor(t / 90));
      }
      if (t >= nr) {
        group(1, 3 + Math.floor(t / 1800), t);
        nr = t + 300;
      }
      if (t >= nt) {
        group(2, 1 + Math.floor((t - 2700) / 3600), t);
        nt = t + 420;
      }
      if (t >= ns) {
        group(3, 2 + Math.floor((t - 4500) / 3000), t);
        ns = t + 330;
      }
      if (t === 5400 || t === 8100) {
        for (let i = 0; i < 24; i++) {
          const p = edge();
          add(0, p[0], p[1], t);
        }
      }
      if (t > 0 && t % 1800 === 0 && t < GAME.MAXTICKS) {
        add(4, GAME.W / 2, -40, t);
      }
      return out;
    }
  };
}

function scheduleBound(ticks, seed) {
  const d = createDirector(seed);
  let pts = 0;
  let xp = 0;
  for (let t = 1; t <= ticks; t++) {
    const l = d.step(t);
    for (let i = 0; i < l.length; i++) {
      pts += PTS[l[i].k];
      xp += XPV[l[i].k];
    }
  }
  const score = pts + 5 * Math.floor(ticks / GAME.TPS) + (ticks >= GAME.MAXTICKS ? 1000 : 0);
  let lv = 1;
  let rest = xp;
  while (rest >= xpNeed(lv)) { rest -= xpNeed(lv); lv++; }
  return { score: score, levels: lv - 1 };
}

function createGame(seed) {
  const rnd = mk(seed);
  const dir = createDirector(seed);
  const CS = 32;
  const GX = 14;
  const GY = 22;
  const head = new Int16Array(GX * GY);
  const g = {
    tick: 0, x: GAME.W / 2, y: GAME.H / 2, px: GAME.W / 2, py: GAME.H / 2,
    hp: 100, maxhp: 100, score: 0, kills: 0, level: 1, xp: 0, need: xpNeed(1),
    over: false, victory: false, opts: null, queue: 0, up: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    inv: 0, dashT: 0, dashCd: 0, dashMax: 90, fdx: 0, fdy: -1, fcd: 0,
    dmg: 12, cd: 12, multi: 1, pierce: 0, speed: 2.7, regen: 0, magnet: 45,
    blades: 0, bx: 1, by: 0, novaT: 0, novaN: 0, bossNo: 0, wpn: 0, wt: 0, wcd: 0, ax: 0, ay: -1,
    en: [], bl: [], eb: [], gm: [], events: [], nid: 1, boss: null
  };
  function derive() {
    const u = g.up;
    g.dmg = 12 * (1 + 0.25 * u[0]);
    g.cd = CDTAB[u[1]];
    g.multi = 1 + u[2];
    g.pierce = u[3];
    g.speed = 2.7 * (1 + 0.08 * u[4]);
    g.maxhp = 100 + 20 * u[5];
    g.regen = 0.02 * u[6];
    g.magnet = 45 * (1 + 0.4 * u[7]);
    g.blades = u[8];
    g.novaN = u[9];
    g.dashMax = Math.round(90 * (1 - 0.2 * u[10]));
  }
  function openChoice() {
    const pool = [];
    for (let i = 0; i < 11; i++) if (g.up[i] < GAME.MAXLV[i]) pool.push(i);
    if (pool.length === 0) {
      g.hp = g.maxhp;
      g.queue--;
      if (g.queue > 0) openChoice();
      return;
    }
    const n = Math.min(3, pool.length);
    const o = [];
    for (let i = 0; i < n; i++) {
      const j = i + Math.floor(rnd() * (pool.length - i));
      const t = pool[i];
      pool[i] = pool[j];
      pool[j] = t;
      o.push(pool[i]);
    }
    g.opts = o;
    g.events.push({ k: 'lvl' });
  }
  g.pick = function (i) {
    if (!g.opts || !Number.isInteger(i) || i < 0 || i >= g.opts.length) return false;
    const id = g.opts[i];
    g.up[id]++;
    if (id === 5) g.hp = Math.min(g.hp + 20, 100 + 20 * g.up[5]);
    if (id === 9 && g.up[9] === 1) g.novaT = 60;
    g.opts = null;
    derive();
    g.queue--;
    if (g.queue > 0) openChoice();
    return true;
  };
  function addXp(v) {
    g.xp += v;
    while (g.xp >= g.need) {
      g.xp -= g.need;
      g.level++;
      g.need = xpNeed(g.level);
      g.queue++;
    }
    if (g.queue > 0 && !g.opts) openChoice();
  }
  function kill(e) {
    g.score += PTS[e.k];
    g.kills++;
    g.events.push({ k: e.k === 4 ? 'boss' : 'kill', x: e.x, y: e.y, t: e.k });
    if (g.gm.length >= 150) {
      const o = g.gm.shift();
      if (o.h === 0) addXp(o.v);
    }
    g.gm.push({ x: e.x, y: e.y, v: XPV[e.k], h: 0 });
    if (e.k === 4) {
      g.gm.push({ x: e.x + 14, y: e.y, v: 0, h: 40 });
      g.gm.push({ x: e.x - 16, y: e.y, v: 0, h: 0, w: rnd() < 0.5 ? 1 : 2, l: 420 });
      g.boss = null;
    } else {
      if (rnd() < 0.035) g.gm.push({ x: e.x + 6, y: e.y + 6, v: 0, h: 18 });
      if (rnd() < 0.012) g.gm.push({ x: e.x - 6, y: e.y - 6, v: 0, h: 0, w: rnd() < 0.5 ? 1 : 2, l: 360 });
    }
  }
  function hurt(d, src) {
    if (g.inv > 0 || g.dashT > 0 || g.over) return;
    g.hp -= d;
    g.inv = 20;
    g.events.push({ k: 'hurt', s: src || 0 });
    if (g.hp <= 0) {
      g.hp = 0;
      g.over = true;
    }
  }
  g.step = function (inp) {
    if (g.over || g.opts) return;
    g.events.length = 0;
    g.tick++;
    const t = g.tick;
    const di = inp % 17;
    const wantDash = inp >= 17;
    g.px = g.x;
    g.py = g.y;
    if (di > 0) { g.fdx = DIRS[di][0]; g.fdy = DIRS[di][1]; }
    if (wantDash && g.dashCd === 0 && g.dashT === 0) {
      g.dashT = 6;
      g.dashCd = g.dashMax;
      g.events.push({ k: 'dash' });
    }
    let mx = 0;
    let my = 0;
    if (g.dashT > 0) {
      mx = g.fdx * 10;
      my = g.fdy * 10;
      g.dashT--;
    } else if (di > 0) {
      mx = DIRS[di][0] * g.speed;
      my = DIRS[di][1] * g.speed;
    }
    g.x += mx;
    g.y += my;
    if (g.x < GAME.PR) g.x = GAME.PR;
    if (g.x > GAME.W - GAME.PR) g.x = GAME.W - GAME.PR;
    if (g.y < GAME.PR) g.y = GAME.PR;
    if (g.y > GAME.H - GAME.PR) g.y = GAME.H - GAME.PR;
    if (g.inv > 0) g.inv--;
    if (g.dashCd > 0) g.dashCd--;
    if (g.hp < g.maxhp) g.hp = Math.min(g.maxhp, g.hp + g.regen);

    const sp = dir.step(t);
    for (let i = 0; i < sp.length; i++) {
      const s = sp[i];
      if (g.en.length >= 160 && s.k !== 4) continue;
      const e = { id: g.nid++, k: s.k, x: s.x, y: s.y, px: s.x, py: s.y, hp: s.hp, mhp: s.hp, r: RAD[s.k], cd: s.ph + 40, bc: 0, fl: 0 };
      g.en.push(e);
      if (s.k === 4) { g.boss = e; g.bossNo++; g.events.push({ k: 'bossin' }); }
    }

    const en = g.en;
    head.fill(-1);
    const nxt = g.nxt || (g.nxt = new Int16Array(256));
    for (let i = 0; i < en.length; i++) {
      const e = en[i];
      let cx = Math.floor((e.x + 40) / CS);
      let cy = Math.floor((e.y + 40) / CS);
      if (cx < 0) cx = 0; else if (cx >= GX) cx = GX - 1;
      if (cy < 0) cy = 0; else if (cy >= GY) cy = GY - 1;
      const c = cy * GX + cx;
      nxt[i] = head[c];
      head[c] = i;
    }

    if (g.fcd > 0) g.fcd--;
    if (g.fcd === 0 && en.length > 0) {
      let bi = -1;
      let bd = 260 * 260;
      for (let i = 0; i < en.length; i++) {
        const dx = en[i].x - g.x;
        const dy = en[i].y - g.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bd) { bd = d2; bi = i; }
      }
      if (bi >= 0) {
        const dl = Math.sqrt(bd) || 1;
        const ax = (en[bi].x - g.x) / dl;
        const ay = (en[bi].y - g.y) / dl;
        const m = g.multi;
        for (let j = 0; j < m; j++) {
          const f = FAN[Math.round((j - (m - 1) / 2) * 2) + 4];
          const vx = (ax * f[0] - ay * f[1]) * 7;
          const vy = (ax * f[1] + ay * f[0]) * 7;
          g.bl.push({ x: g.x, y: g.y, px: g.x, py: g.y, vx: vx, vy: vy, d: g.dmg, p: g.pierce, l: 40, h: [] });
        }
        g.fcd = g.cd;
        g.events.push({ k: 'shot' });
      }
    }

    if (g.wt > 0) {
      g.wt--;
      if (g.wcd > 0) g.wcd--;
      if (g.wcd === 0 && en.length > 0) {
        let wi = -1;
        let wd = 300 * 300;
        for (let i = 0; i < en.length; i++) {
          const dx = en[i].x - g.x;
          const dy = en[i].y - g.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < wd) { wd = d2; wi = i; }
        }
        if (wi >= 0) {
          const dl = Math.sqrt(wd) || 1;
          const ux = (en[wi].x - g.x) / dl;
          const uy = (en[wi].y - g.y) / dl;
          const w = g.wpn;
          const sp = (rnd() - 0.5) * WSPR[w];
          const vx = (ux - uy * sp) * WSPD[w];
          const vy = (uy + ux * sp) * WSPD[w];
          g.ax = ux;
          g.ay = uy;
          g.bl.push({ x: g.x + ux * 14, y: g.y + uy * 14, px: g.x, py: g.y, vx: vx, vy: vy, d: g.dmg * WDM[w], p: WPI[w], l: WLF[w], h: [], w: w });
          g.wcd = WCD[w];
          g.events.push({ k: 'wshot', w: w });
        }
      }
      if (g.wt === 0) g.wpn = 0;
    }

    const bl = g.bl;
    let bw = 0;
    for (let i = 0; i < bl.length; i++) {
      const b = bl[i];
      b.px = b.x;
      b.py = b.y;
      b.x += b.vx;
      b.y += b.vy;
      b.l--;
      let alive = b.l > 0 && b.x > -10 && b.x < GAME.W + 10 && b.y > -10 && b.y < GAME.H + 10;
      if (alive) {
        let cx = Math.floor((b.x + 40) / CS);
        let cy = Math.floor((b.y + 40) / CS);
        if (cx < 0) cx = 0; else if (cx >= GX) cx = GX - 1;
        if (cy < 0) cy = 0; else if (cy >= GY) cy = GY - 1;
        for (let oy = -1; oy <= 1 && alive; oy++) {
          const yy = cy + oy;
          if (yy < 0 || yy >= GY) continue;
          for (let ox = -1; ox <= 1 && alive; ox++) {
            const xx = cx + ox;
            if (xx < 0 || xx >= GX) continue;
            for (let k = head[yy * GX + xx]; k !== -1 && alive; k = nxt[k]) {
              const e = en[k];
              if (e.hp <= 0 || b.h.indexOf(e.id) !== -1) continue;
              const dx = e.x - b.x;
              const dy = e.y - b.y;
              const rr = e.r + 3;
              const mx = dx + b.vx * 0.5;
              const my = dy + b.vy * 0.5;
              if (dx * dx + dy * dy < rr * rr || mx * mx + my * my < rr * rr) {
                e.hp -= b.d;
                e.fl = 3;
                b.h.push(e.id);
                g.events.push({ k: 'hit', x: b.x, y: b.y });
                if (b.p <= 0) alive = false;
                else b.p--;
              }
            }
          }
        }
      }
      if (alive) bl[bw++] = b;
    }
    bl.length = bw;

    if (g.blades > 0) {
      const nx = g.bx * ROT[0] - g.by * ROT[1];
      const ny = g.bx * ROT[1] + g.by * ROT[0];
      g.bx = nx;
      g.by = ny;
      const set = BLADE[g.blades];
      const bd = g.dmg * 0.6;
      for (let j = 0; j < set.length; j++) {
        const f = set[j];
        const ux = g.bx * f[0] - g.by * f[1];
        const uy = g.bx * f[1] + g.by * f[0];
        const bxp = g.x + ux * 42;
        const byp = g.y + uy * 42;
        for (let i = 0; i < en.length; i++) {
          const e = en[i];
          if (e.hp <= 0 || e.bc > 0) continue;
          const dx = e.x - bxp;
          const dy = e.y - byp;
          const rr = e.r + 7;
          if (dx * dx + dy * dy < rr * rr) {
            e.hp -= bd;
            e.bc = 8;
            e.fl = 3;
          }
        }
      }
    }

    if (g.novaN > 0) {
      g.novaT--;
      if (g.novaT <= 0) {
        g.novaT = 170 - 20 * g.novaN;
        const nd = 20 + 14 * g.novaN + g.dmg;
        for (let i = 0; i < en.length; i++) {
          const e = en[i];
          const dx = e.x - g.x;
          const dy = e.y - g.y;
          const rr = 100 + e.r;
          if (dx * dx + dy * dy < rr * rr) { e.hp -= nd; e.fl = 4; }
        }
        for (let i = 0; i < g.eb.length; i++) {
          const b = g.eb[i];
          const dx = b.x - g.x;
          const dy = b.y - g.y;
          if (dx * dx + dy * dy < 10000) b.l = 0;
        }
        g.events.push({ k: 'nova' });
      }
    }

    for (let i = 0; i < en.length; i++) {
      const e = en[i];
      if (e.hp <= 0) continue;
      e.px = e.x;
      e.py = e.y;
      if (e.bc > 0) e.bc--;
      if (e.fl > 0) e.fl--;
      const dx = g.x - e.x;
      const dy = g.y - e.y;
      const dl = Math.sqrt(dx * dx + dy * dy) || 1;
      const ux = dx / dl;
      const uy = dy / dl;
      const k = e.k;
      if (k === 3) {
        if (dl > 170) { e.x += ux * SPD[3]; e.y += uy * SPD[3]; }
        else if (dl < 110) { e.x -= ux * SPD[3]; e.y -= uy * SPD[3]; }
        e.cd--;
        if (e.cd <= 0) {
          e.cd = 80;
          g.eb.push({ x: e.x, y: e.y, px: e.x, py: e.y, vx: ux * 3.2, vy: uy * 3.2, l: 130, d: 10 });
        }
      } else {
        e.x += ux * SPD[k];
        e.y += uy * SPD[k];
        if (k === 4) {
          e.cd--;
          if (e.cd <= 0) {
            e.cd = 85;
            g.events.push({ k: 'bossfire' });
            for (let j = 1; j <= 16; j++) {
              const f = DIRS[j];
              g.eb.push({ x: e.x, y: e.y, px: e.x, py: e.y, vx: f[0] * 2.4, vy: f[1] * 2.4, l: 160, d: 12, bs: 1 });
            }
            for (let j = -1; j <= 1; j++) {
              const f = FAN[4 + j * 2];
              g.eb.push({ x: e.x, y: e.y, px: e.x, py: e.y, vx: (ux * f[0] - uy * f[1]) * 3.4, vy: (ux * f[1] + uy * f[0]) * 3.4, l: 140, d: 12, bs: 1 });
            }
          }
        }
      }
      const rr = e.r + GAME.PR - 2;
      const ddx = g.x - e.x;
      const ddy = g.y - e.y;
      if (ddx * ddx + ddy * ddy < rr * rr) hurt(CONTACT[k], k === 4 ? 1 : 0);
    }

    let ew = 0;
    for (let i = 0; i < g.eb.length; i++) {
      const b = g.eb[i];
      b.px = b.x;
      b.py = b.y;
      b.x += b.vx;
      b.y += b.vy;
      b.l--;
      if (b.l <= 0 || b.x < -10 || b.x > GAME.W + 10 || b.y < -10 || b.y > GAME.H + 10) continue;
      const dx = b.x - g.x;
      const dy = b.y - g.y;
      const rr = 4 + GAME.PR - 2;
      if (dx * dx + dy * dy < rr * rr) {
        hurt(b.d, b.bs);
        continue;
      }
      g.eb[ew++] = b;
    }
    g.eb.length = ew;

    let w = 0;
    for (let i = 0; i < en.length; i++) {
      const e = en[i];
      if (e.hp <= 0) kill(e);
      else en[w++] = e;
    }
    en.length = w;

    const gm = g.gm;
    let gw = 0;
    const mg2 = g.magnet * g.magnet;
    for (let i = 0; i < gm.length; i++) {
      const o = gm[i];
      const dx = g.x - o.x;
      const dy = g.y - o.y;
      const d2 = dx * dx + dy * dy;
      if (o.l !== undefined) {
        o.l--;
        if (o.l <= 0) continue;
      }
      if (d2 < mg2) {
        const dl = Math.sqrt(d2) || 1;
        const sv = 4.5;
        o.x += dx / dl * sv;
        o.y += dy / dl * sv;
      }
      if (d2 < 144) {
        if (o.w) {
          g.wpn = o.w;
          g.wt = WDUR;
          g.wcd = 0;
          g.events.push({ k: 'wpick', w: o.w });
          continue;
        }
        if (o.h > 0) g.hp = Math.min(g.maxhp, g.hp + o.h);
        else addXp(o.v);
        g.events.push({ k: 'gem', h: o.h });
        continue;
      }
      gm[gw++] = o;
    }
    gm.length = gw;

    if (t % GAME.TPS === 0) g.score += 5;
    if (t >= GAME.MAXTICKS && !g.over) {
      g.over = true;
      g.victory = true;
      g.score += 1000;
    }
  };
  return g;
}
const DIRS = [[0,0],[1.0,0.0],[0.92388,0.382683],[0.707107,0.707107],[0.382683,0.92388],[0.0,1.0],[-0.382683,0.92388],[-0.707107,0.707107],[-0.92388,0.382683],[-1.0,0.0],[-0.92388,-0.382683],[-0.707107,-0.707107],[-0.382683,-0.92388],[-0.0,-1.0],[0.382683,-0.92388],[0.707107,-0.707107],[0.92388,-0.382683]];
const FAN = [[0.949235,-0.314567],[0.971338,-0.237703],[0.987227,-0.159318],[0.996802,-0.079915],[1.0,0.0],[0.996802,0.079915],[0.987227,0.159318],[0.971338,0.237703],[0.949235,0.314567]];
const BLADE = [null,[[1.0,0.0]],[[1.0,0.0],[-1.0,0.0]],[[1.0,0.0],[-0.5,0.866025],[-0.5,-0.866025]],[[1.0,0.0],[0.0,1.0],[-1.0,0.0],[-0.0,-1.0]],[[1.0,0.0],[0.309017,0.951057],[-0.809017,0.587785],[-0.809017,-0.587785],[0.309017,-0.951057]]];
const ROT = [0.992809,0.119712];


    (function () {
      const API = 'https://skrt7-game-api.xdbronah.workers.dev';
      const LS_TOKEN = 'skrt7_game_token';
      const LS_MUTE = 'skrt7_game_mute';

      try {
        if (localStorage.getItem('theme') === 'light') document.body.classList.add('light-theme');
      } catch (e) {}

      const $ = id => document.getElementById(id);
      const cv = $('cv');
      const ctx = cv.getContext('2d');
      const stage = $('stage');
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let token = null;
      let user = null;
      try { token = localStorage.getItem(LS_TOKEN); } catch (e) {}

      let toastTimer = 0;
      function toast(msg) {
        const t = $('toast');
        t.textContent = msg;
        t.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
      }

      async function api(path, method, body) {
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers.Authorization = 'Bearer ' + token;
        const res = await fetch(API + path, { method: method || 'GET', headers: headers, body: body ? JSON.stringify(body) : undefined });
        let data = null;
        try { data = await res.json(); } catch (e) {}
        if (!data) data = { ok: false, error: 'تعذر الاتصال' };
        data.status = res.status;
        return data;
      }

      const CDN = 'https://cdn.discordapp.com';
      function avatarUrl(id, hash) {
        if (hash) return CDN + '/avatars/' + encodeURIComponent(id) + '/' + encodeURIComponent(hash) + '.' + (hash.indexOf('a_') === 0 && !reduced ? 'gif' : 'png') + '?size=128';
        let idx = 0;
        try { idx = Number((BigInt(id) >> 22n) % 6n); } catch (e) {}
        return CDN + '/embed/avatars/' + idx + '.png';
      }
      function makeAvatar(id, hash, deco) {
        const wrap = document.createElement('span');
        wrap.className = 'av';
        const img = document.createElement('img');
        img.className = 'base';
        img.alt = '';
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.src = avatarUrl(id, hash);
        img.onerror = () => { img.onerror = null; img.src = CDN + '/embed/avatars/0.png'; };
        wrap.appendChild(img);
        if (deco) {
          const d = document.createElement('img');
          d.className = 'deco';
          d.alt = '';
          d.loading = 'lazy';
          d.referrerPolicy = 'no-referrer';
          d.src = CDN + '/avatar-decoration-presets/' + encodeURIComponent(deco) + '.png?size=128' + (reduced ? '' : '&passthrough=true');
          d.onerror = () => d.remove();
          wrap.appendChild(d);
        }
        return wrap;
      }
      function accentColor(n) {
        if (!Number.isInteger(n) || n <= 0) return null;
        return '#' + ('000000' + n.toString(16)).slice(-6);
      }

      function setAuth(t, u) {
        token = t;
        user = u;
        try {
          if (t) localStorage.setItem(LS_TOKEN, t);
          else localStorage.removeItem(LS_TOKEN);
        } catch (e) {}
        renderAuth();
      }

      function renderAuth() {
        const btn = $('accBtn');
        const icon = $('accIcon');
        icon.textContent = '';
        if (user) {
          icon.appendChild(makeAvatar(user.id, user.avatar, user.decoration));
          $('accText').textContent = user.username;
          btn.classList.add('me');
          $('menuMsg').textContent = 'أهلاً ' + user.username + '، أفضل نتيجة لك: ' + user.best;
          $('playText').textContent = 'ابدأ جولة رسمية';
          $('playIcon').className = 'mi mi-play';
          $('playBtn').classList.remove('discord');
        } else {
          const i = document.createElement('i');
          i.className = 'mi mi-discord';
          icon.appendChild(i);
          $('accText').textContent = 'دخول بديسكورد';
          btn.classList.remove('me');
          $('menuMsg').textContent = 'ادخل بحساب ديسكورد لتظهر بصورتك وإطارك في لوحة المتصدرين، أو العب تجريبياً.';
          $('playText').textContent = 'دخول بديسكورد';
          $('playIcon').className = 'mi mi-discord';
          $('playBtn').classList.add('discord');
        }
        renderChamp();
        loadBoard(currentRange);
      }

      const LS_NOTICE = 'skrt7_game_notice_seen';
      function goDiscord() {
        window.location.href = API + '/api/auth/discord';
      }
      function openModal(id) {
        const m = $(id);
        m.classList.add('open');
        const b = m.querySelector('.btn');
        if (b) setTimeout(() => b.focus(), 120);
      }
      // warns = null: plain notice. Otherwise shows "warning N of LIMIT" (banned: all dots filled).
      function showDev(title, msg, warns, limit, banned) {
        $('devTitle').textContent = title;
        $('devMsg').textContent = msg;
        const dots = $('devDots');
        const dotsOn = warns !== null && limit === 3;
        dots.style.display = dotsOn ? '' : 'none';
        if (dotsOn) Array.prototype.forEach.call(dots.children, (d, i) => d.classList.toggle('on', i < warns));
        $('devSub').textContent = warns === null ? '' : banned ? '' : 'تحذير ' + warns + ' من ' + limit + '. عند التحذير الأخير يُوقف حسابك من اللعبة.';
        $('devSub').style.display = $('devSub').textContent ? '' : 'none';
        $('devOk').textContent = banned ? 'حسناً' : 'فهمت';
        openModal('devModal');
      }
      $('devOk').addEventListener('click', () => closeModal('devModal'));
      // ban / developer-tools badge: one big shape that morphs into the next while the box is open
      (function () {
        const front = document.getElementById('mFront'), modal = document.getElementById('devModal'); if (!front || !modal) return;
        const SH = ["M18.66366 27.24157C19.36237 26.2758 19.72933 25.07002 19.63259 23.80665C19.40337 20.81327 19.17414 17.81988 18.94492 14.82649C18.65075 10.98501 22.50072 8.176 26.06915 9.6285C28.86567 10.76681 31.66218 11.90511 34.45869 13.04341C36.80583 13.9988 39.49967 13.11752 40.82831 10.95962C42.40234 8.40318 43.97636 5.84675 45.55038 3.29031C47.57036 0.00959 52.33615 0 54.36931 3.27258C55.96266 5.83723 57.55601 8.40188 59.14935 10.96654C60.48667 13.11908 63.18403 13.98951 65.52731 13.02469C68.30335 11.88167 71.0794 10.73866 73.85545 9.59565C77.41801 8.1288 81.27925 10.9223 81.00054 14.76494C80.78212 17.77633 80.5637 20.78773 80.34528 23.79912C80.16195 26.32661 81.83254 28.61628 84.2954 29.21307C87.21311 29.92007 90.13083 30.62707 93.04854 31.33407C96.79291 32.24139 98.27474 36.77096 95.79061 39.71589C93.84385 42.02378 91.89709 44.33166 89.95033 46.63955C88.3164 48.57658 88.3221 51.4109 89.96382 53.34135C91.90873 55.62831 93.85364 57.91528 95.79856 60.20225C98.29451 63.13716 96.83092 67.67266 93.09023 68.59503C90.15873 69.31787 87.22723 70.04071 84.29572 70.76356C81.83528 71.37024 80.17392 73.66661 80.36741 76.19335C80.59663 79.18673 80.82586 82.18012 81.05508 85.17351C81.34925 89.01499 77.49928 91.824 73.93085 90.3715C71.13433 89.23319 68.33782 88.09489 65.54131 86.95659C63.19417 86.0012 60.50033 86.88248 59.17169 89.04038C57.59766 91.59682 56.02364 94.15325 54.44962 96.70969C52.42964 99.99041 47.66385 100 45.63069 96.72742C44.03734 94.16277 42.44399 91.59812 40.85065 89.03346C39.51333 86.88092 36.81597 86.01049 34.47269 86.97531C31.69665 88.11833 28.9206 89.26134 26.14455 90.40435C22.58199 91.8712 18.72075 89.0777 18.99946 85.23506C19.21788 82.22367 19.4363 79.21227 19.65472 76.20088C19.83805 73.67339 18.16746 71.38372 15.7046 70.78693C12.78689 70.07993 9.86917 69.37293 6.95146 68.66593C3.20709 67.75861 1.72526 63.22904 4.20939 60.28411C6.15615 57.97622 8.10291 55.66834 10.04967 53.36045C11.6836 51.42342 11.6779 48.5891 10.03618 46.65865C8.09127 44.37169 6.14636 42.08472 4.20144 39.79775C1.70549 36.86284 3.16908 32.32734 6.90977 31.40497C9.84127 30.68213 12.77277 29.95929 15.70428 29.23644C16.9345 28.9331 17.96495 28.20734 18.66366 27.24157Z", "M50 9.81295C50.48267 9.44183 50.96535 9.07071 51.44802 8.69958C62.76251 0 78.77426 1.04157 88.86635 11.13365C98.95843 21.22574 100 37.23749 91.30042 48.55198C90.92929 49.03465 90.55817 49.51733 90.18705 50C90.55817 50.48267 90.92929 50.96535 91.30042 51.44802C100 62.76251 98.95843 78.77426 88.86635 88.86635C78.77426 98.95843 62.76251 100 51.44802 91.30042C50.96535 90.92929 50.48267 90.55817 50 90.18705C49.51733 90.55817 49.03465 90.92929 48.55198 91.30042C37.23749 100 21.22574 98.95843 11.13365 88.86635C1.04157 78.77426 0 62.76251 8.69958 51.44802C9.07071 50.96535 9.44183 50.48267 9.81295 50C9.44183 49.51733 9.07071 49.03465 8.69958 48.55198C0 37.23749 1.04157 21.22574 11.13365 11.13365C21.22574 1.04157 37.23749 0 48.55198 8.69958C49.03465 9.07071 49.51733 9.44183 50 9.81295Z", "M36.97482 18.63939C37.85384 16.00233 38.73286 13.36527 39.61188 10.72822C40.89663 6.87398 43.31206 3.49584 46.54368 1.03365C47.42094 0.36526 48.49308 0.00279 49.59596 0.00174C49.83341 0.00151 50.07087 0.00128 50.30833 0.00106C51.4112 0 52.48403 0.36042 53.36257 1.02713C56.5989 3.48312 59.02079 6.85663 60.31292 10.7084C61.19698 13.34377 62.08105 15.97914 62.96511 18.61451C65.45135 17.37139 67.9376 16.12827 70.42384 14.88515C74.05765 13.06824 78.15432 12.38751 82.18045 12.93158C83.27339 13.07927 84.28781 13.58108 85.06841 14.36019C85.23648 14.52793 85.40454 14.69568 85.57261 14.86343C86.35321 15.64253 86.85696 16.65599 87.00675 17.74864C87.55853 21.77372 86.88564 25.87169 85.07569 29.50898C83.83733 31.99759 82.59897 34.48621 81.36061 36.97482C83.99767 37.85384 86.63473 38.73286 89.27178 39.61188C93.12602 40.89663 96.50416 43.31206 98.96635 46.54368C99.63474 47.42094 99.99721 48.49308 99.99826 49.59596C99.99849 49.83341 99.99872 50.07087 99.99894 50.30833C100 51.4112 99.63958 52.48403 98.97287 53.36257C96.51688 56.5989 93.14337 59.02079 89.2916 60.31292C86.65623 61.19698 84.02086 62.08105 81.38549 62.96511C82.62861 65.45135 83.87173 67.9376 85.11485 70.42384C86.93176 74.05765 87.61249 78.15432 87.06842 82.18045C86.92073 83.27339 86.41892 84.28781 85.63981 85.06841C85.47207 85.23648 85.30432 85.40454 85.13657 85.57261C84.35747 86.35321 83.34401 86.85696 82.25136 87.00675C78.22628 87.55853 74.12831 86.88564 70.49102 85.07569C68.00241 83.83733 65.51379 82.59897 63.02518 81.36061C62.14616 83.99767 61.26714 86.63473 60.38812 89.27178C59.10337 93.12602 56.68794 96.50416 53.45632 98.96635C52.57906 99.63474 51.50692 99.99721 50.40404 99.99826C50.16659 99.99849 49.92913 99.99872 49.69167 99.99894C48.5888 100 47.51597 99.63958 46.63743 98.97287C43.4011 96.51688 40.97921 93.14337 39.68708 89.2916C38.80302 86.65623 37.91895 84.02086 37.03489 81.38549C34.54865 82.62861 32.0624 83.87173 29.57616 85.11485C25.94235 86.93176 21.84568 87.61249 17.81955 87.06842C16.72661 86.92073 15.71219 86.41892 14.93159 85.63981C14.76352 85.47207 14.59546 85.30432 14.42739 85.13657C13.64679 84.35747 13.14304 83.34401 12.99325 82.25136C12.44147 78.22628 13.11436 74.12831 14.92431 70.49102C16.16267 68.00241 17.40103 65.51379 18.63939 63.02518C16.00233 62.14616 13.36527 61.26714 10.72822 60.38812C6.87398 59.10337 3.49584 56.68794 1.03365 53.45632C0.36526 52.57906 0.00279 51.50692 0.00174 50.40404C0.00151 50.16659 0.00128 49.92913 0.00106 49.69167C0 48.5888 0.36042 47.51597 1.02713 46.63743C3.48312 43.4011 6.85663 40.97921 10.7084 39.68708C13.34377 38.80302 15.97914 37.91895 18.61451 37.03489C17.37139 34.54865 16.12827 32.0624 14.88515 29.57616C13.06824 25.94235 12.38751 21.84568 12.93158 17.81955C13.07927 16.72661 13.58108 15.71219 14.36019 14.93159C14.52793 14.76352 14.69568 14.59546 14.86343 14.42739C15.64253 13.64679 16.65599 13.14304 17.74864 12.99325C21.77372 12.44147 25.87169 13.11436 29.50898 14.92431C31.99759 16.16267 34.48621 17.40103 36.97482 18.63939Z", "M87.13652 87.07754C81.04821 93.17583 71.59356 95.91329 62.19771 91.85918C60.83771 91.27237 59.47771 90.68556 58.11771 90.09875C52.94811 87.86818 47.08656 87.87298 41.92062 90.11202C40.57553 90.69501 39.23045 91.278 37.88537 91.86099C19.10697 100 0.04889 80.97312 8.15711 62.18141C8.74393 60.82141 9.33074 59.46141 9.91755 58.10142C12.14812 52.93182 12.14332 47.07026 9.90428 41.90432C9.32129 40.55924 8.73829 39.21416 8.1553 37.86907C0.0163 19.09067 19.04318 0.03259 37.83489 8.14082C39.19488 8.72763 40.55488 9.31444 41.91488 9.90125C47.08448 12.13182 52.94604 12.12702 58.11197 9.88798C59.45706 9.30499 60.80214 8.722 62.14722 8.13901C80.92562 0 99.9837 19.02688 91.87548 37.81859C91.28867 39.17859 90.70186 40.53859 90.11505 41.89858C87.88447 47.06818 87.88927 52.92974 90.12832 58.09568C90.71131 59.44076 91.2943 60.78584 91.87729 62.13093C95.94679 71.52013 93.22482 80.97925 87.13652 87.07754Z", "M50 17.03042C50.57874 16.14294 51.15748 15.25546 51.73622 14.36798C53.39833 11.81919 56.93888 10.24416 60.75185 10.35733C64.52641 10.46935 67.90025 12.13688 69.49402 14.67816C69.7441 15.07694 69.99419 15.47571 70.24428 15.87448C71.12148 17.27317 71.65614 18.77654 71.82327 20.31427C71.90471 21.06359 71.98615 21.81291 72.06759 22.56223C74.65048 18.17169 82.45031 17.18233 86.85214 20.6869C86.95358 20.76765 87.05501 20.84841 87.15644 20.92917C89.74592 22.9908 91.32934 25.63698 91.6537 28.44486C91.67894 28.66334 91.70418 28.88182 91.72942 29.10031C92.12547 32.52882 90.74641 35.94051 87.87276 38.64135C88.07654 38.63623 88.28032 38.6311 88.48409 38.62598C91.75362 38.54374 94.85091 39.71331 96.68567 41.72299C98.84553 44.08876 100 46.88063 100 49.73812C100 49.91271 100 50.08729 100 50.26188C100 53.11937 98.84553 55.91124 96.68567 58.27701C94.85091 60.28669 91.75362 61.45626 88.48409 61.37402C88.28032 61.3689 88.07654 61.36377 87.87276 61.35865C90.74641 64.05949 92.12547 67.47118 91.72942 70.89969C91.70418 71.11818 91.67894 71.33666 91.6537 71.55514C91.32934 74.36302 89.74592 77.0092 87.15644 79.07083C87.05501 79.15159 86.95358 79.23235 86.85214 79.3131C82.45031 82.81767 74.65048 81.82831 72.06759 77.43777C71.98615 78.18709 71.90471 78.93641 71.82327 79.68573C71.65614 81.22346 71.12148 82.72683 70.24428 84.12552C69.99419 84.52429 69.7441 84.92306 69.49402 85.32184C67.90025 87.86312 64.52641 89.53065 60.75185 89.64267C56.93888 89.75584 53.39833 88.18081 51.73622 85.63202C51.15748 84.74454 50.57874 83.85706 50 82.96958C49.42126 83.85706 48.84252 84.74454 48.26378 85.63202C46.60167 88.18081 43.06112 89.75584 39.24815 89.64267C35.47359 89.53065 32.09975 87.86312 30.50598 85.32184C30.2559 84.92306 30.00581 84.52429 29.75572 84.12552C28.87852 82.72683 28.34386 81.22346 28.17673 79.68573C28.09529 78.93641 28.01385 78.18709 27.93241 77.43777C25.34952 81.82831 17.54969 82.81767 13.14786 79.3131C13.04642 79.23235 12.94499 79.15159 12.84356 79.07083C10.25408 77.0092 8.67066 74.36302 8.3463 71.55514C8.32106 71.33666 8.29582 71.11818 8.27058 70.89969C7.87453 67.47118 9.25359 64.05949 12.12724 61.35865C11.92346 61.36377 11.71968 61.3689 11.51591 61.37402C8.24638 61.45626 5.14909 60.28669 3.31433 58.27701C1.15447 55.91124 0 53.11937 0 50.26188C0 50.08729 0 49.91271 0 49.73812C0 46.88063 1.15447 44.08876 3.31433 41.72299C5.14909 39.71331 8.24638 38.54374 11.51591 38.62598C11.71968 38.6311 11.92346 38.63623 12.12724 38.64135C9.25359 35.94051 7.87453 32.52882 8.27058 29.10031C8.29582 28.88182 8.32106 28.66334 8.3463 28.44486C8.67066 25.63698 10.25408 22.9908 12.84356 20.92917C12.94499 20.84841 13.04642 20.76765 13.14786 20.6869C17.54969 17.18233 25.34952 18.17169 27.93241 22.56223C28.01385 21.81291 28.09529 21.06359 28.17673 20.31427C28.34386 18.77654 28.87852 17.27317 29.75572 15.87448C30.00581 15.47571 30.2559 15.07694 30.50598 14.67816C32.09975 12.13688 35.47359 10.46935 39.24815 10.35733C43.06112 10.24416 46.60167 11.81919 48.26378 14.36798C48.84252 15.25546 49.42126 16.14294 50 17.03042Z", "M50 0.5154C52.56129 0.5154 55.12257 1.54619 57.00088 3.60779C59.49293 6.343 63.34969 7.37642 66.87547 6.25367C72.19039 4.5612 77.80961 7.80546 79.00135 13.25456C79.79192 16.86934 82.61526 19.69269 86.23005 20.48325C91.67914 21.67499 94.9234 27.29422 93.23093 32.60914C92.10819 36.13492 93.1416 39.99168 95.87682 42.48372C100 46.24034 100 52.72886 95.87682 56.48548C93.1416 58.97753 92.10819 62.83429 93.23093 66.36007C94.9234 71.67499 91.67914 77.29422 86.23005 78.48595C82.61526 79.27652 79.79192 82.09986 79.00135 85.71465C77.80961 91.16374 72.19039 94.408 66.87547 92.71553C63.34969 91.59279 59.49293 92.6262 57.00088 95.36142C53.24426 99.4846 46.75574 99.4846 42.99912 95.36142C40.50707 92.6262 36.65031 91.59279 33.12453 92.71553C27.80961 94.408 22.19039 91.16374 20.99865 85.71465C20.20808 82.09986 17.38474 79.27652 13.76995 78.48595C8.32086 77.29422 5.0766 71.67499 6.76907 66.36007C7.89181 62.83429 6.8584 58.97753 4.12318 56.48548C0 52.72886 0 46.24034 4.12318 42.48372C6.8584 39.99168 7.89181 36.13492 6.76907 32.60914C5.0766 27.29422 8.32086 21.67499 13.76995 20.48325C17.38474 19.69269 20.20808 16.86934 20.99865 13.25456C22.19039 7.80546 27.80961 4.5612 33.12453 6.25367C36.65031 7.37642 40.50707 6.343 42.99912 3.60779C44.87743 1.54619 47.43871 0.5154 50 0.5154Z"], N = 160, NS = 'http://www.w3.org/2000/svg';
        const probe = document.createElementNS(NS, 'path'); document.createElementNS(NS, 'svg').appendChild(probe);
        const sample = d => { probe.setAttribute('d', d); const L = probe.getTotalLength(), pts = []; for (let i = 0; i < N; i++) { const p = probe.getPointAtLength(L * i / N); pts.push([p.x, p.y]); } let a = 0; for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 1) % N]; a += p[0] * q[1] - q[0] * p[1]; } return a < 0 ? pts.reverse() : pts; };
        const shapes = SH.map(sample), draw = pts => front.setAttribute('d', 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z');
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        let cur = shapes[0], i = 0, busy = false; draw(cur);
        const align = (from, to) => { let best = 0, bd = Infinity; for (let s = 0; s < N; s += 2) { let d = 0; for (let k = 0; k < N; k += 5) { const a = from[k], b = to[(k + s) % N]; d += (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; } if (d < bd) { bd = d; best = s; } } return to.map((_, k) => to[(k + best) % N]); };
        function go() {
          if (busy) return; busy = true; const from = cur; i = (i + 1) % shapes.length; const to = align(from, shapes[i]), t0 = performance.now(), D = 1500;
          (function step(now) { const k = Math.min(1, (now - t0) / D), e = ease(k), th = Math.PI * 2 * e, cs = Math.cos(th), sn = Math.sin(th);
            draw(from.map((p, j) => { const x = p[0] + (to[j][0] - p[0]) * e - 50, y = p[1] + (to[j][1] - p[1]) * e - 50; return [50 + x * cs - y * sn, 50 + x * sn + y * cs]; }));
            if (k < 1) requestAnimationFrame(step); else { cur = to; busy = false; } })(t0);
        }
        if (!reduce) setInterval(() => { if (modal.classList.contains('open') && !document.hidden) go(); }, 3000);
      })();

      function closeModal(id) {
        $(id).classList.remove('open');
      }
      function openNotice(forLogin) {
        $('noticeGo').style.display = forLogin ? '' : 'none';
        $('noticeOnce').style.display = forLogin ? '' : 'none';
        $('noticeClose').textContent = forLogin ? 'إلغاء' : 'حسناً';
        openModal('noticeModal');
      }
      function loginDiscord() {
        let seen = false;
        try { seen = localStorage.getItem(LS_NOTICE) === '1'; } catch (e) {}
        if (seen) goDiscord();
        else openNotice(true);
      }
      $('noticeGo').addEventListener('click', () => {
        try { localStorage.setItem(LS_NOTICE, '1'); } catch (e) {}
        closeModal('noticeModal');
        goDiscord();
      });
      $('noticeClose').addEventListener('click', () => closeModal('noticeModal'));
      $('privacyLink').addEventListener('click', () => openNotice(false));
      $('logoutNo').addEventListener('click', () => closeModal('logoutModal'));
      $('logoutYes').addEventListener('click', () => {
        closeModal('logoutModal');
        setAuth(null, null);
        toast('تم تسجيل الخروج. حسابك وتقدمك محفوظان');
      });
      document.querySelectorAll('.modal').forEach(m => {
        m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
      });
      window.addEventListener('keydown', e => {
        if (e.key === 'Escape') document.querySelectorAll('.modal.open').forEach(m => m.classList.remove('open'));
      });

      const ERRORS = {
        denied: 'ألغيت تسجيل الدخول',
        young: 'حساب ديسكورد جديد جداً، جرب بعد أيام',
        banned: 'هذا الحساب محظور',
        state: 'انتهت جلسة الدخول، جرب مرة ثانية',
        bot: 'حسابات البوتات غير مسموحة'
      };
      function readHash() {
        const h = window.location.hash;
        if (!h || h.length < 2) return;
        const p = new URLSearchParams(h.slice(1));
        const t = p.get('t');
        const e = p.get('error');
        if (t || e) {
          try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (x) {}
        }
        if (t) {
          token = t;
          try { localStorage.setItem(LS_TOKEN, t); } catch (x) {}
          pendingWelcome = true;
        } else if (e) {
          setTimeout(() => toast(ERRORS[e] || 'تعذر تسجيل الدخول، جرب مرة ثانية'), 400);
        }
      }
      let pendingWelcome = false;
      readHash();

      async function restore() {
        if (!token) { renderAuth(); return; }
        const r = await api('/api/me');
        if (r.ok) {
          user = r.user;
          renderAuth();
          if (pendingWelcome) toast('أهلاً ' + user.username);
        } else if (r.status === 401 || r.status === 403) setAuth(null, null);
        else renderAuth();
      }

      $('accBtn').addEventListener('click', () => {
        if (user) openModal('logoutModal');
        else loginDiscord();
      });

      const CROWN = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M99.69052 50C99.69052 51.79457 99.07156 53.58914 97.83364 55.04177C95.30324 58.01104 92.77285 60.98032 90.24245 63.94959C89.1815 65.19456 88.54032 66.74249 88.4102 68.37303C88.09987 72.26188 87.78954 76.15073 87.47921 80.03958C87.17556 83.84459 84.15407 86.86608 80.34906 87.16973C76.46021 87.48006 72.57136 87.79039 68.68251 88.10072C67.05197 88.23084 65.50404 88.87202 64.25907 89.93297C61.2898 92.46337 58.32052 94.99376 55.35125 97.52416C52.446 100 48.17296 100 45.26771 97.52416C42.29844 94.99376 39.32916 92.46337 36.35989 89.93297C35.11492 88.87202 33.56699 88.23084 31.93645 88.10072C28.0476 87.79039 24.15875 87.48006 20.2699 87.16973C16.46489 86.86608 13.4434 83.84459 13.13975 80.03958C12.82942 76.15073 12.51909 72.26188 12.20876 68.37303C12.07864 66.74249 11.43746 65.19456 10.37651 63.94959C7.84611 60.98032 5.31572 58.01104 2.78532 55.04177C0.30948 52.13652 0.30948 47.86348 2.78532 44.95823C5.31572 41.98896 7.84611 39.01968 10.37651 36.05041C11.43746 34.80544 12.07864 33.25751 12.20876 31.62697C12.51909 27.73812 12.82942 23.84927 13.13975 19.96042C13.4434 16.15541 16.46489 13.13392 20.2699 12.83027C24.15875 12.51994 28.0476 12.20961 31.93645 11.89928C33.56699 11.76916 35.11492 11.12798 36.35989 10.06703C39.32916 7.53663 42.29844 5.00624 45.26771 2.47584C48.17296 0 52.446 0 55.35125 2.47584C58.32052 5.00624 61.2898 7.53663 64.25907 10.06703C65.50404 11.12798 67.05197 11.76916 68.68251 11.89928C72.57136 12.20961 76.46021 12.51994 80.34906 12.83027C84.15407 13.13392 87.17556 16.15541 87.47921 19.96042C87.78954 23.84927 88.09987 27.73812 88.4102 31.62697C88.54032 33.25751 89.1815 34.80544 90.24245 36.05041C92.77285 39.01968 95.30324 41.98896 97.83364 44.95823C99.07156 46.41086 99.69052 48.20543 99.69052 50Z" fill="#FBBC05"/><g transform="translate(24 24) scale(2.1)"><path d="M5 16 3 5l5.5 5L12 4l3.5 6L21 5l-2 11zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14z" fill="#4A3500"/></g></svg>';

      let champion = null;
      function isChampion() {
        return !!(user && champion && champion.id && champion.id === user.id);
      }

      function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text !== undefined) e.textContent = text;
        return e;
      }

      function renderChamp() {
        const card = $('champCard');
        card.textContent = '';
        const label = el('div', 'champ-label');
        const li = el('i', 'mi mi-crown');
        label.appendChild(li);
        label.appendChild(document.createTextNode(' حاكم المتصدرين'));
        card.appendChild(label);

        if (!champion) {
          const empty = el('div', 'champ-empty');
          const cw = el('div', 'crown-wrap');
          cw.innerHTML = CROWN;
          empty.appendChild(cw);
          empty.appendChild(el('div', '', 'لا يوجد حاكم بعد، كن أول من يعتلي العرش ويرتدي التاج.'));
          card.appendChild(empty);
          return;
        }

        const stage = el('div', 'champ-stage');
        const glowEl = el('div', 'champ-glow');
        glowEl.style.cssText = 'position:absolute;left:50%;top:46px;width:104px;height:104px;margin-left:-52px;';
        stage.appendChild(glowEl);
        if (!reduced) {
          for (let i = 0; i < 12; i++) {
            const sp = el('i', 'sp');
            sp.style.setProperty('--x', (10 + Math.random() * 80) + '%');
            sp.style.setProperty('--d', (2.4 + Math.random() * 2.4) + 's');
            sp.style.setProperty('--dl', (Math.random() * 3) + 's');
            stage.appendChild(sp);
          }
        }
        const av = el('div', 'champ-av');
        av.appendChild(el('div', 'champ-ring'));
        av.appendChild(makeAvatar(champion.id, champion.avatar, champion.decoration));
        stage.appendChild(av);
        const cw = el('div', 'crown-wrap');
        cw.innerHTML = CROWN;
        stage.appendChild(cw);
        card.appendChild(stage);

        card.appendChild(el('div', 'champ-name', champion.name));
        card.appendChild(el('div', 'champ-title', 'الأول في مجموع النقاط'));
        const sc = el('div', 'champ-score', String(champion.score));
        sc.appendChild(el('small', '', 'نقطة'));
        card.appendChild(sc);
        const perks = el('div', 'champ-perks');
        ['تاج متحرك', 'إطار ذهبي', 'اسم ذهبي', 'لاعب ذهبي متوهج'].forEach(t => perks.appendChild(el('span', 'perk', t)));
        card.appendChild(perks);
        if (!champion.hide && /^\d{5,25}$/.test(String(champion.id))) {
          const visit = el('a', 'champ-visit');
          visit.href = 'https://discord.com/users/' + champion.id;
          visit.target = '_blank';
          visit.rel = 'noopener noreferrer';
          visit.appendChild(el('i', 'mi mi-discord'));
          visit.appendChild(document.createTextNode(' زيارة بروفايل الحاكم'));
          card.appendChild(visit);
        }
        if (isChampion()) {
          const tg = el('button', 'champ-toggle', champion.hide ? 'إظهار زر بروفايلي للزوار' : 'إخفاء زر بروفايلي عن الزوار');
          tg.type = 'button';
          tg.addEventListener('click', async () => {
            tg.disabled = true;
            const r = await api('/api/visibility', 'POST', { hide: !champion.hide });
            tg.disabled = false;
            if (r.ok) {
              champion.hide = r.hide;
              if (user) user.hide = r.hide;
              renderChamp();
              toast(r.hide ? 'تم إخفاء زر بروفايلك' : 'تم إظهار زر بروفايلك');
            } else toast(r.error || 'تعذر الحفظ');
          });
          card.appendChild(tg);
        }
        if (isChampion()) card.appendChild(el('div', 'champ-me', 'أنت الحاكم! شخصيتك الذهبية تظهر في الساحة.'));
      }

      let champLoading = false;
      async function loadChampion() {
        if (champLoading) return;
        champLoading = true;
        const r = await api('/api/leaderboard?range=total');
        champLoading = false;
        champion = r.ok && r.rows && r.rows.length ? r.rows[0] : null;
        renderChamp();
      }

      let currentRange = 'total';
      let boardSeq = 0;
      async function loadBoard(range) {
        currentRange = range;
        const seq = ++boardSeq;
        const box = $('rows');
        const r = await api('/api/leaderboard?range=' + range);
        if (seq !== boardSeq) return;
        box.textContent = '';
        if (!r.ok || !r.rows) {
          const d = document.createElement('div');
          d.className = 'empty';
          d.textContent = 'تعذر تحميل اللوحة';
          box.appendChild(d);
          return;
        }
        if (!r.rows.length) {
          const d = document.createElement('div');
          d.className = 'empty';
          d.textContent = 'ما في نتائج بعد، كن الأول!';
          box.appendChild(d);
          return;
        }
        r.rows.forEach((x, i) => {
          const row = document.createElement('div');
          row.className = 'row' + (user && x.id && x.id === user.id ? ' mine' : '') + (i < 3 ? ' podium p' + (i + 1) : '');
          const ac = accentColor(x.accent);
          if (ac) {
            row.classList.add('has-accent');
            row.style.setProperty('--glow', ac);
          }
          row.style.animationDelay = Math.min(i * 40, 500) + 'ms';
          const rk = document.createElement('div');
          rk.className = 'rank';
          rk.textContent = i + 1;
          const nm = document.createElement('div');
          nm.className = 'name';
          nm.textContent = x.name;
          const pt = document.createElement('div');
          pt.className = 'pts';
          pt.textContent = x.score;
          row.appendChild(rk);
          const avEl = makeAvatar(x.id, x.avatar, x.decoration);
          if (i === 0) {
            const mc = el('span', 'mini-crown');
            mc.innerHTML = CROWN;
            avEl.appendChild(mc);
          }
          row.appendChild(avEl);
          row.appendChild(nm);
          row.appendChild(pt);
          box.appendChild(row);
        });
      }
      document.querySelectorAll('.tab').forEach(t => {
        t.addEventListener('click', () => {
          document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
          t.classList.add('active');
          loadBoard(t.dataset.range);
        });
      });

      let audio = null;
      let muted = false;
      try { muted = localStorage.getItem(LS_MUTE) === '1'; } catch (e) {}
      function renderMute() {
        $('muteBtn').innerHTML = muted ? '<i class="mi mi-volume-xmark"></i>' : '<i class="mi mi-volume-high"></i>';
      }
      renderMute();
      $('muteBtn').addEventListener('click', () => {
        muted = !muted;
        try { localStorage.setItem(LS_MUTE, muted ? '1' : '0'); } catch (e) {}
        renderMute();
      });
      function tone(freq, dur, type, vol, slide) {
        if (muted) return;
        try {
          if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
          if (audio.state === 'suspended') audio.resume();
          const o = audio.createOscillator();
          const g = audio.createGain();
          o.type = type || 'sine';
          o.frequency.setValueAtTime(freq, audio.currentTime);
          if (slide) o.frequency.exponentialRampToValueAtTime(slide, audio.currentTime + dur);
          g.gain.setValueAtTime(vol || 0.06, audio.currentTime);
          g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
          o.connect(g);
          g.connect(audio.destination);
          o.start();
          o.stop(audio.currentTime + dur);
        } catch (e) {}
      }

      let scale = 1;
      function resize() {
        const r = stage.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.round(r.width * dpr);
        cv.height = Math.round(r.height * dpr);
        scale = cv.width / GAME.W;
      }
      window.addEventListener('resize', resize);
      resize();

      const UGL = {"fire": "M17.66 11.2c-.23-.3-.51-.56-.77-.82-.67-.6-1.43-1.03-2.07-1.66C13.33 7.26 13 4.85 13.95 3c-.95.23-1.78.75-2.49 1.32-2.59 2.08-3.61 5.75-2.39 8.9.04.1.08.2.08.33 0 .22-.15.42-.35.5-.23.1-.47.04-.66-.12a.6.6 0 0 1-.14-.17c-1.13-1.43-1.31-3.48-.55-5.12C5.78 10 4.87 12.3 5 14.47c.06.5.12 1 .29 1.5.14.6.41 1.2.71 1.73 1.08 1.73 2.95 2.97 4.96 3.22 2.14.27 4.43-.12 6.07-1.6 1.83-1.66 2.47-4.32 1.53-6.6l-.13-.26c-.21-.46-.77-1.26-.77-1.26m-3.16 6.3c-.28.24-.74.5-1.1.6-1.12.4-2.24-.16-2.9-.82 1.19-.28 1.9-1.16 2.11-2.05.17-.8-.15-1.46-.28-2.23-.12-.74-.1-1.37.17-2.06.19.38.39.76.63 1.06.77 1 1.98 1.44 2.24 2.8.04.14.06.28.06.43.03.82-.33 1.72-.93 2.27", "lightning-bolt": "M11 15H6l7-14v8h5l-7 14z", "layers-triple": "M12 0 3 7l1.63 1.27L12 14l7.36-5.73L21 7zm7.37 10.73L12 16.47l-7.38-5.73L3 12l9 7 9-7zm0 5L12 21.47l-7.38-5.73L3 17l9 7 9-7z", "bullseye-arrow": "M12 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10c0-1.16-.21-2.31-.61-3.39l-1.6 1.6c.14.59.21 1.19.21 1.79a8 8 0 0 1-8 8 8 8 0 0 1-8-8 8 8 0 0 1 8-8c.6 0 1.2.07 1.79.21L15.4 2.6C14.31 2.21 13.16 2 12 2m7 0-4 4v1.5l-2.55 2.55C12.3 10 12.15 10 12 10a2 2 0 0 0-2 2 2 2 0 0 0 2 2 2 2 0 0 0 2-2c0-.15 0-.3-.05-.45L16.5 9H18l4-4h-3zm-7 4a6 6 0 0 0-6 6 6 6 0 0 0 6 6 6 6 0 0 0 6-6h-2a4 4 0 0 1-4 4 4 4 0 0 1-4-4 4 4 0 0 1 4-4z", "weather-windy": "M4 10a1 1 0 0 1-1-1 1 1 0 0 1 1-1h8a2 2 0 0 0 2-2 2 2 0 0 0-2-2c-.55 0-1.05.22-1.41.59a.973.973 0 0 1-1.42 0c-.39-.39-.39-1.03 0-1.42C9.9 2.45 10.9 2 12 2a4 4 0 0 1 4 4 4 4 0 0 1-4 4zm15 2a1 1 0 0 0 1-1 1 1 0 0 0-1-1c-.28 0-.53.11-.71.29a.996.996 0 0 1-1.41 0c-.38-.39-.38-1.02 0-1.41C17.42 8.34 18.17 8 19 8a3 3 0 0 1 3 3 3 3 0 0 1-3 3H5a1 1 0 0 1-1-1 1 1 0 0 1 1-1zm-1 6H4a1 1 0 0 1-1-1 1 1 0 0 1 1-1h14a3 3 0 0 1 3 3 3 3 0 0 1-3 3c-.83 0-1.58-.34-2.12-.88-.38-.39-.38-1.02 0-1.41a.996.996 0 0 1 1.41 0c.18.18.43.29.71.29a1 1 0 0 0 1-1 1 1 0 0 0-1-1", "heart-pulse": "M7.5 4A5.5 5.5 0 0 0 2 9.5c0 .5.09 1 .22 1.5H6.3l1.27-3.37c.3-.8 1.48-.88 1.86 0L11.5 13l.59-1.42c.13-.33.48-.58.91-.58h8.78c.13-.5.22-1 .22-1.5A5.5 5.5 0 0 0 16.5 4c-1.86 0-3.5.93-4.5 2.34C11 4.93 9.36 4 7.5 4M3 12.5a1 1 0 0 0-1 1 1 1 0 0 0 1 1h2.44L11 20c1 .9 1 .9 2 0l5.56-5.5H21a1 1 0 0 0 1-1 1 1 0 0 0-1-1h-7.6l-.93 2.3c-.4 1.01-1.55.87-1.92.03L8.5 9.5l-.96 2.33c-.15.38-.49.67-.94.67z", "medical-bag": "M10 3 8 5v2H5C3.85 7 3.12 8 3 9L2 19c-.12 1 .54 2 2 2h16c1.46 0 2.12-1 2-2L21 9c-.12-1-.94-2-2-2h-3V5l-2-2zm0 2h4v2h-4zm1 5h2v3h3v2h-3v3h-2v-3H8v-2h3z", "magnet": "M3 7v6a9 9 0 0 0 9 9 9 9 0 0 0 9-9V7h-4v6a5 5 0 0 1-5 5 5 5 0 0 1-5-5V7m10-2h4V2h-4M3 5h4V2H3", "saw-blade": "M20 15s-1.4 1.3 1.1 2l-2.8 2.8h-2.8s-1.9-.1-.5 2.2h-4l-2-2s-1.3-1.4-2 1.1l-2.8-2.8v-2.8s.1-1.9-2.2-.5v-4l2-2s1.4-1.3-1.2-1.9l2.8-2.9h2.9s1.9.1.5-2.2h4l2 2s1.3 1.4 2-1.2l2.8 2.8v2.9s-.1 1.9 2.2.5v4zm-6-3a2 2 0 0 0-2-2 2 2 0 0 0-2 2 2 2 0 0 0 2 2 2 2 0 0 0 2-2", "meteor": "m2.8 3 16.87 15.82s.33.45-.09.89c-.41.44-.95.06-.95.06zm5.01 1.59 13.1 12.05s.32.44-.09.86c-.42.47-.96.09-.96.09zM4.29 8l13.1 12.03s.32.44-.09.88c-.42.45-.96.09-.96.09zm7.76-2.04 9.15 8.41s.22.31-.07.63c-.28.3-.66.03-.66.03zm-6.6 5.95 9.15 8.42s.22.31-.06.62c-.29.31-.67.05-.67.05zm10.93-3.99 4.17 3.82s.11.14-.05.29c-.12.14-.31.02-.31.02zM7.56 16.1l4.18 3.81s.11.15-.04.29c-.14.15-.33.02-.33.02z", "run-fast": "M16.5 5.5a2 2 0 0 0 2-2 2 2 0 0 0-2-2 2 2 0 0 0-2 2 2 2 0 0 0 2 2m-3.6 13.9 1-4.4 2.1 2v6h2v-7.5l-2.1-2 .6-3A7.3 7.3 0 0 0 22 13v-2c-1.76.03-3.4-.89-4.3-2.4l-1-1.6c-.36-.6-1-1-1.7-1-.3 0-.5.1-.8.1L9 8.3V13h2V9.6l1.8-.7-1.6 8.1-4.9-1-.4 2zM4 9a1 1 0 0 1-1-1 1 1 0 0 1 1-1h3v2zm1-4a1 1 0 0 1-1-1 1 1 0 0 1 1-1h5v2zm-2 8a1 1 0 0 1-1-1 1 1 0 0 1 1-1h4v2z"};
      const UCS = ["M50 0.5154C52.56129 0.5154 55.12257 1.54619 57.00088 3.60779C59.49293 6.343 63.34969 7.37642 66.87547 6.25367C72.19039 4.5612 77.80961 7.80546 79.00135 13.25456C79.79192 16.86934 82.61526 19.69269 86.23005 20.48325C91.67914 21.67499 94.9234 27.29422 93.23093 32.60914C92.10819 36.13492 93.1416 39.99168 95.87682 42.48372C100 46.24034 100 52.72886 95.87682 56.48548C93.1416 58.97753 92.10819 62.83429 93.23093 66.36007C94.9234 71.67499 91.67914 77.29422 86.23005 78.48595C82.61526 79.27652 79.79192 82.09986 79.00135 85.71465C77.80961 91.16374 72.19039 94.408 66.87547 92.71553C63.34969 91.59279 59.49293 92.6262 57.00088 95.36142C53.24426 99.4846 46.75574 99.4846 42.99912 95.36142C40.50707 92.6262 36.65031 91.59279 33.12453 92.71553C27.80961 94.408 22.19039 91.16374 20.99865 85.71465C20.20808 82.09986 17.38474 79.27652 13.76995 78.48595C8.32086 77.29422 5.0766 71.67499 6.76907 66.36007C7.89181 62.83429 6.8584 58.97753 4.12318 56.48548C0 52.72886 0 46.24034 4.12318 42.48372C6.8584 39.99168 7.89181 36.13492 6.76907 32.60914C5.0766 27.29422 8.32086 21.67499 13.76995 20.48325C17.38474 19.69269 20.20808 16.86934 20.99865 13.25456C22.19039 7.80546 27.80961 4.5612 33.12453 6.25367C36.65031 7.37642 40.50707 6.343 42.99912 3.60779C44.87743 1.54619 47.43871 0.5154 50 0.5154Z", "M87.13652 87.07754C81.04821 93.17583 71.59356 95.91329 62.19771 91.85918C60.83771 91.27237 59.47771 90.68556 58.11771 90.09875C52.94811 87.86818 47.08656 87.87298 41.92062 90.11202C40.57553 90.69501 39.23045 91.278 37.88537 91.86099C19.10697 100 0.04889 80.97312 8.15711 62.18141C8.74393 60.82141 9.33074 59.46141 9.91755 58.10142C12.14812 52.93182 12.14332 47.07026 9.90428 41.90432C9.32129 40.55924 8.73829 39.21416 8.1553 37.86907C0.0163 19.09067 19.04318 0.03259 37.83489 8.14082C39.19488 8.72763 40.55488 9.31444 41.91488 9.90125C47.08448 12.13182 52.94604 12.12702 58.11197 9.88798C59.45706 9.30499 60.80214 8.722 62.14722 8.13901C80.92562 0 99.9837 19.02688 91.87548 37.81859C91.28867 39.17859 90.70186 40.53859 90.11505 41.89858C87.88447 47.06818 87.88927 52.92974 90.12832 58.09568C90.71131 59.44076 91.2943 60.78584 91.87729 62.13093C95.94679 71.52013 93.22482 80.97925 87.13652 87.07754Z", "M50 1.41506C53.64881 1.41506 57.29761 2.72595 60.18734 5.34774C63.12687 8.01471 66.99502 9.4226 70.96113 9.26908C78.75895 8.96723 85.51223 14.6339 86.56904 22.36567C87.10656 26.29818 89.16476 29.86309 92.30165 32.29484C98.46916 37.07596 100 45.7578 95.83968 52.35999C93.72367 55.71798 93.00887 59.77184 93.84876 63.65103C95.5001 71.27798 91.09222 78.91266 83.66142 81.29603C79.882 82.50825 76.72865 85.15422 74.87855 88.66573C71.24105 95.56977 62.95693 98.58494 55.73261 95.63428C52.0582 94.13353 47.9418 94.13353 44.26739 95.63428C37.04307 98.58494 28.75895 95.56977 25.12145 88.66573C23.27135 85.15422 20.118 82.50825 16.33858 81.29603C8.90778 78.91266 4.4999 71.27798 6.15124 63.65103C6.99113 59.77184 6.27633 55.71798 4.16032 52.35999C0 45.7578 1.53084 37.07596 7.69835 32.29484C10.83524 29.86309 12.89344 26.29818 13.43096 22.36567C14.48777 14.6339 21.24105 8.96723 29.03887 9.26908C33.00498 9.4226 36.87313 8.01471 39.81266 5.34774C42.70239 2.72595 46.35119 1.41506 50 1.41506Z", "M99.69052 50C99.69052 51.79457 99.07156 53.58914 97.83364 55.04177C95.30324 58.01104 92.77285 60.98032 90.24245 63.94959C89.1815 65.19456 88.54032 66.74249 88.4102 68.37303C88.09987 72.26188 87.78954 76.15073 87.47921 80.03958C87.17556 83.84459 84.15407 86.86608 80.34906 87.16973C76.46021 87.48006 72.57136 87.79039 68.68251 88.10072C67.05197 88.23084 65.50404 88.87202 64.25907 89.93297C61.2898 92.46337 58.32052 94.99376 55.35125 97.52416C52.446 100 48.17296 100 45.26771 97.52416C42.29844 94.99376 39.32916 92.46337 36.35989 89.93297C35.11492 88.87202 33.56699 88.23084 31.93645 88.10072C28.0476 87.79039 24.15875 87.48006 20.2699 87.16973C16.46489 86.86608 13.4434 83.84459 13.13975 80.03958C12.82942 76.15073 12.51909 72.26188 12.20876 68.37303C12.07864 66.74249 11.43746 65.19456 10.37651 63.94959C7.84611 60.98032 5.31572 58.01104 2.78532 55.04177C0.30948 52.13652 0.30948 47.86348 2.78532 44.95823C5.31572 41.98896 7.84611 39.01968 10.37651 36.05041C11.43746 34.80544 12.07864 33.25751 12.20876 31.62697C12.51909 27.73812 12.82942 23.84927 13.13975 19.96042C13.4434 16.15541 16.46489 13.13392 20.2699 12.83027C24.15875 12.51994 28.0476 12.20961 31.93645 11.89928C33.56699 11.76916 35.11492 11.12798 36.35989 10.06703C39.32916 7.53663 42.29844 5.00624 45.26771 2.47584C48.17296 0 52.446 0 55.35125 2.47584C58.32052 5.00624 61.2898 7.53663 64.25907 10.06703C65.50404 11.12798 67.05197 11.76916 68.68251 11.89928C72.57136 12.20961 76.46021 12.51994 80.34906 12.83027C84.15407 13.13392 87.17556 16.15541 87.47921 19.96042C87.78954 23.84927 88.09987 27.73812 88.4102 31.62697C88.54032 33.25751 89.1815 34.80544 90.24245 36.05041C92.77285 39.01968 95.30324 41.98896 97.83364 44.95823C99.07156 46.41086 99.69052 48.20543 99.69052 50Z", "M50 7.12911C50.72633 6.74342 51.45266 6.35774 52.17899 5.97205C63.21642 0.11109 76.82952 6.11884 79.93858 18.22296C80.06382 18.71054 80.18906 19.19812 80.3143 19.6857C81.10061 19.92658 81.88692 20.16745 82.67324 20.40832C94.62221 24.06864 100 37.94267 93.63953 48.70001C93.38332 49.13334 93.1271 49.56667 92.87089 50C93.25658 50.72633 93.64226 51.45266 94.02795 52.17899C99.88891 63.21642 93.88116 76.82952 81.77704 79.93858C81.28946 80.06382 80.80188 80.18906 80.3143 80.3143C80.07342 81.10061 79.83255 81.88692 79.59168 82.67324C75.93136 94.62221 62.05733 100 51.29999 93.63953C50.86666 93.38332 50.43333 93.1271 50 92.87089C49.27367 93.25658 48.54734 93.64226 47.82101 94.02795C36.78358 99.88891 23.17048 93.88116 20.06142 81.77704C19.93618 81.28946 19.81094 80.80188 19.6857 80.3143C18.89939 80.07342 18.11308 79.83255 17.32676 79.59168C5.37779 75.93136 0 62.05733 6.36047 51.29999C6.61668 50.86666 6.8729 50.43333 7.12911 50C6.74342 49.27367 6.35774 48.54734 5.97205 47.82101C0.11109 36.78358 6.11884 23.17048 18.22296 20.06142C18.71054 19.93618 19.19812 19.81094 19.6857 19.6857C19.92658 18.89939 20.16745 18.11308 20.40832 17.32676C24.06864 5.37779 37.94267 0 48.70001 6.36047C49.13334 6.61668 49.56667 6.8729 50 7.12911Z", "M36.97482 18.63939C37.85384 16.00233 38.73286 13.36527 39.61188 10.72822C40.89663 6.87398 43.31206 3.49584 46.54368 1.03365C47.42094 0.36526 48.49308 0.00279 49.59596 0.00174C49.83341 0.00151 50.07087 0.00128 50.30833 0.00106C51.4112 0 52.48403 0.36042 53.36257 1.02713C56.5989 3.48312 59.02079 6.85663 60.31292 10.7084C61.19698 13.34377 62.08105 15.97914 62.96511 18.61451C65.45135 17.37139 67.9376 16.12827 70.42384 14.88515C74.05765 13.06824 78.15432 12.38751 82.18045 12.93158C83.27339 13.07927 84.28781 13.58108 85.06841 14.36019C85.23648 14.52793 85.40454 14.69568 85.57261 14.86343C86.35321 15.64253 86.85696 16.65599 87.00675 17.74864C87.55853 21.77372 86.88564 25.87169 85.07569 29.50898C83.83733 31.99759 82.59897 34.48621 81.36061 36.97482C83.99767 37.85384 86.63473 38.73286 89.27178 39.61188C93.12602 40.89663 96.50416 43.31206 98.96635 46.54368C99.63474 47.42094 99.99721 48.49308 99.99826 49.59596C99.99849 49.83341 99.99872 50.07087 99.99894 50.30833C100 51.4112 99.63958 52.48403 98.97287 53.36257C96.51688 56.5989 93.14337 59.02079 89.2916 60.31292C86.65623 61.19698 84.02086 62.08105 81.38549 62.96511C82.62861 65.45135 83.87173 67.9376 85.11485 70.42384C86.93176 74.05765 87.61249 78.15432 87.06842 82.18045C86.92073 83.27339 86.41892 84.28781 85.63981 85.06841C85.47207 85.23648 85.30432 85.40454 85.13657 85.57261C84.35747 86.35321 83.34401 86.85696 82.25136 87.00675C78.22628 87.55853 74.12831 86.88564 70.49102 85.07569C68.00241 83.83733 65.51379 82.59897 63.02518 81.36061C62.14616 83.99767 61.26714 86.63473 60.38812 89.27178C59.10337 93.12602 56.68794 96.50416 53.45632 98.96635C52.57906 99.63474 51.50692 99.99721 50.40404 99.99826C50.16659 99.99849 49.92913 99.99872 49.69167 99.99894C48.5888 100 47.51597 99.63958 46.63743 98.97287C43.4011 96.51688 40.97921 93.14337 39.68708 89.2916C38.80302 86.65623 37.91895 84.02086 37.03489 81.38549C34.54865 82.62861 32.0624 83.87173 29.57616 85.11485C25.94235 86.93176 21.84568 87.61249 17.81955 87.06842C16.72661 86.92073 15.71219 86.41892 14.93159 85.63981C14.76352 85.47207 14.59546 85.30432 14.42739 85.13657C13.64679 84.35747 13.14304 83.34401 12.99325 82.25136C12.44147 78.22628 13.11436 74.12831 14.92431 70.49102C16.16267 68.00241 17.40103 65.51379 18.63939 63.02518C16.00233 62.14616 13.36527 61.26714 10.72822 60.38812C6.87398 59.10337 3.49584 56.68794 1.03365 53.45632C0.36526 52.57906 0.00279 51.50692 0.00174 50.40404C0.00151 50.16659 0.00128 49.92913 0.00106 49.69167C0 48.5888 0.36042 47.51597 1.02713 46.63743C3.48312 43.4011 6.85663 40.97921 10.7084 39.68708C13.34377 38.80302 15.97914 37.91895 18.61451 37.03489C17.37139 34.54865 16.12827 32.0624 14.88515 29.57616C13.06824 25.94235 12.38751 21.84568 12.93158 17.81955C13.07927 16.72661 13.58108 15.71219 14.36019 14.93159C14.52793 14.76352 14.69568 14.59546 14.86343 14.42739C15.64253 13.64679 16.65599 13.14304 17.74864 12.99325C21.77372 12.44147 25.87169 13.11436 29.50898 14.92431C31.99759 16.16267 34.48621 17.40103 36.97482 18.63939Z", "M18.66366 27.24157C19.36237 26.2758 19.72933 25.07002 19.63259 23.80665C19.40337 20.81327 19.17414 17.81988 18.94492 14.82649C18.65075 10.98501 22.50072 8.176 26.06915 9.6285C28.86567 10.76681 31.66218 11.90511 34.45869 13.04341C36.80583 13.9988 39.49967 13.11752 40.82831 10.95962C42.40234 8.40318 43.97636 5.84675 45.55038 3.29031C47.57036 0.00959 52.33615 0 54.36931 3.27258C55.96266 5.83723 57.55601 8.40188 59.14935 10.96654C60.48667 13.11908 63.18403 13.98951 65.52731 13.02469C68.30335 11.88167 71.0794 10.73866 73.85545 9.59565C77.41801 8.1288 81.27925 10.9223 81.00054 14.76494C80.78212 17.77633 80.5637 20.78773 80.34528 23.79912C80.16195 26.32661 81.83254 28.61628 84.2954 29.21307C87.21311 29.92007 90.13083 30.62707 93.04854 31.33407C96.79291 32.24139 98.27474 36.77096 95.79061 39.71589C93.84385 42.02378 91.89709 44.33166 89.95033 46.63955C88.3164 48.57658 88.3221 51.4109 89.96382 53.34135C91.90873 55.62831 93.85364 57.91528 95.79856 60.20225C98.29451 63.13716 96.83092 67.67266 93.09023 68.59503C90.15873 69.31787 87.22723 70.04071 84.29572 70.76356C81.83528 71.37024 80.17392 73.66661 80.36741 76.19335C80.59663 79.18673 80.82586 82.18012 81.05508 85.17351C81.34925 89.01499 77.49928 91.824 73.93085 90.3715C71.13433 89.23319 68.33782 88.09489 65.54131 86.95659C63.19417 86.0012 60.50033 86.88248 59.17169 89.04038C57.59766 91.59682 56.02364 94.15325 54.44962 96.70969C52.42964 99.99041 47.66385 100 45.63069 96.72742C44.03734 94.16277 42.44399 91.59812 40.85065 89.03346C39.51333 86.88092 36.81597 86.01049 34.47269 86.97531C31.69665 88.11833 28.9206 89.26134 26.14455 90.40435C22.58199 91.8712 18.72075 89.0777 18.99946 85.23506C19.21788 82.22367 19.4363 79.21227 19.65472 76.20088C19.83805 73.67339 18.16746 71.38372 15.7046 70.78693C12.78689 70.07993 9.86917 69.37293 6.95146 68.66593C3.20709 67.75861 1.72526 63.22904 4.20939 60.28411C6.15615 57.97622 8.10291 55.66834 10.04967 53.36045C11.6836 51.42342 11.6779 48.5891 10.03618 46.65865C8.09127 44.37169 6.14636 42.08472 4.20144 39.79775C1.70549 36.86284 3.16908 32.32734 6.90977 31.40497C9.84127 30.68213 12.77277 29.95929 15.70428 29.23644C16.9345 28.9331 17.96495 28.20734 18.66366 27.24157Z"];
      const UPG = [
        { n: 'قوة النار', i: 'fire', c: '#f87171', d: 'ضرر الطلقات +25%' },
        { n: 'سرعة الإطلاق', i: 'lightning-bolt', c: '#fbbf24', d: 'تطلق النار أسرع' },
        { n: 'طلقات متعددة', i: 'layers-triple', c: '#60a5fa', d: 'طلقة إضافية مع كل رمية' },
        { n: 'اختراق', i: 'bullseye-arrow', c: '#a78bfa', d: 'الطلقة تخترق عدواً إضافياً' },
        { n: 'خفة الحركة', i: 'weather-windy', c: '#22d3ee', d: 'سرعة الحركة +8%' },
        { n: 'درع الحياة', i: 'heart-pulse', c: '#f472b6', d: 'حياة قصوى +20 وشفاء فوري 20' },
        { n: 'تجدد ذاتي', i: 'medical-bag', c: '#34d399', d: 'يعود الصحة تدريجياً' },
        { n: 'مغناطيس الخبرة', i: 'magnet', c: '#e879f9', d: 'مسافة التقاط أكبر' },
        { n: 'شفرات دوّارة', i: 'saw-blade', c: '#fb923c', d: 'شفرة إضافية تدور حولك' },
        { n: 'نبضة صادمة', i: 'meteor', c: '#facc15', d: 'موجة تضرب كل من حولك وتمحو رصاصهم' },
        { n: 'اندفاع سريع', i: 'run-fast', c: '#2dd4bf', d: 'وقت انتظار الاندفاع أقصر' }
      ];

      const catBoss = new Image();
      catBoss.src = 'data:image/webp;base64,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';
      const catMini = new Image();
      catMini.src = 'data:image/webp;base64,UklGRrADAABXRUJQVlA4WAoAAAAQAAAAKwAAIAAAQUxQSDoBAAABkGptewI5X2B59w7YMpTRsWV2rKqY0e2pQ8/MldwbqEXH3Kpt/vxfYSad5AoiYgKQapx3zntgcN7io9eP7b306u7WpdMB5733qLE9+JOpYX87auiw8My6iRO27rhHqkqMEjVGJX+c3r5+85YWmBRvNrByVCYLK/bCpjhsCOOkBOH/qoRxeewMEg26P1GprK3wLmyKxWRmjHzWApPgMEW1dow83WJNykzmCDpmPVJmZBFeN7aYyDdtMCnTs1DDDLiU2XmEa+GreSyi5Ajck7Y41/6ijhd10pQjvABbDBnX1xejfN/viol8jcRsqmGJLYbCsaKWIcHlW1XN1mNRpsB9VRyw6LlqFuH9Sg4955lb+KSCw5zPjDHb43+s6XjPX8wtfATAAI8YWMBTwJjWmxTmV/4cgMVURpa5EFZQOCBQAgAAMAwAnQEqLAAhAD5tMJNHJCKhoSc4DJCADYljAMOjnPAH1Z5d0OdYv8FLpKVnzQ/KumgfpWbB6zM9ygVi1NUL/bEjVJHU2yfYeQHhaU7XXxCSrh+r8RUN6eBX9EWp5Yjb48DdlVw13HUogAD+/zpB/+hTAx4WxxY1PJ+w2N5/ikldmbNvZE5A1T1ubTWf/SX2BM/sJvCHN8aJLJ/tTv91h+7aq3fyDP2IFqUFxgtWbtO+MrRuTKtWJTZFxD2f4/Bi91MQeSf+d83qCAIMwT2SebzK9OK7nljM1aU1CSQD1Ta9UI9Y81gr4n7CuL7n07QVaxkyVvYQdzGANPuY8fajKRtblS0PwtVzkAaya/6O88NxiVBWIxgRvUP6OnN1KFKNF3TkiqkvsWeJ8xnSrfhWxOXIpfJM882tJWc2ZTiLnYtS/VBJXT6j/7lroaoxLIeUVPMltKaTFslg8DOmKPCuge7pC9WWDUfrWySSnjRR8mrrjVzuGVYQcN8+cgbKdgG1yx+9PeDiw+H3kIONdxtKcB6+9lrvmIsTPxLzMz18yAuDbRF7bn0KYgGCdo3ONjwvs7nbOcEA6erQJTl/Qn0y4P5HhAcC1cQHp+KWvTpVsXgNfDl+ug6IKejXaZ+Jd0deMeYGyGJ7d1QJhX1r3oCKtmisStsnLs9Xjdcg3O9/9SY6MjpYnBfYizJ/fMFcFfcaFHeVdEfGux8Y705S8nMgqZd+crLbTLSowUNlYTRt1kiqYgE75iq7xknWBRJz2ojp/QWD0qM7pJLADEPscfAAAA==';
      const SFX_DATA = { attack: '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', hurt: 'SUQzBAAAAAAANFRDT04AAAAHAAADT3RoZXIAVFNTRQAAAA8AAANMYXZmNjAuMTYuMTAwAAAAAAAAAAAAAAD/+0jAAAAAAAAAAAAAAAAAAAAAAABJbmZvAAAADwAAACIAACJ0AA4OFRUVHR0dJCQkKysrMzMzOjo6QUFBSUlJUFBQV1dXX19fZmZmbW1tdXV1fHx8g4OKioqSkpKZmZmgoKCoqKivr6+2tra+vr7FxcXMzMzU1NTb29vi4uLq6urx8fH4+Pj//wAAAABMYXZjNjAuMzEAAAAAAAAAAAAAAAAkA8AAAAAAAAAidO/l/58AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/+0jEAAPAAAGkAAAAIAAANIAAAARMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+0jEc4PAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+0jEjAPAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+0jEjAPAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+0jEjAPAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+0jEjAPAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+0jEjAPAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQrEbCnXHqKOM4dR00iFNH9Qlq7fAv4x1ibuORKWdqdIaSWncNQRP0HHT0aa8yXimkP/+0jEjAPAAAGkAAAAIAAANIAAAAQoONpE3/f8NoxgDArFcgoSipExDqJHLvw87CYjsqBorrKL8LCUvZW7cLWEYyn2sO3ZnJhCSiCKF72Lxh+4IaY4cXld+PuPVXmj/BERjSpIS/7+ORFLC02TxwKEEkFsHspJXBDqV44/GUQgR25dLLrlwUj+KCKAGM6VSZi74vah+G55yJlra72ENWTAWWx9Uj6svuLzacgDZ4zR01h0x1dwYxBx2Vv0qRrjwoPukuiXRhrDLG7s3fyA4vE7TCy7aOiNDW49OyBlbjypHhej/5SiXKYNma2ztwkwGFrXksbaWrteDDSzblP/+0jEjAPAAAGkAAAAIAAANIAAAATJZXOoO27SGWWX3a/DjWHZUHhqduLzT2AXxAQOBkl4m6ZwqXvsXjXWl+s8GCTxU3fdhQYsGEUtLjvssIvRG9b6X662dyN9FMF0UT4CitOEWz5F3tH3FDTyBofyCsTk9Fhfu7ZN0wRHX2GfYL2IIE97R4eh8H74yMgtNwGF2mUF+zFLIOYFlQZOvJhBdZRAgCg4xoojvvbdJiZAyky3OyNGK3+mIUghCcmKex4Xq77JKYtQUChiahA5GkdNGCe6haTKOba6NGj32ujdWTpOTLc1IQtHqb0amJCh1JhskYXmuTpJogNtJtr/+0jE/4OAAAAAAAAAJY7DUcWE4sGJt5InRtqQhcmLFbc7bUjukDH91CDcOogxdsIAeqShk9TaTRGRIThQPiocBMHBKBADjRCPihOWYyk4dsuHbLBFbkPe9kIyNjHvxJCEE+nD6yv0O31Nsosmshu++TpyBopSFj0llDxHIFBp40TgvQG4kMGgrEcGgxXLGGiOYLi7SQOsOFPqDNFtPT4qFPPSi2HDFPST/oio97/iqf4RBrB/EvFX//FTdJPoku5hbnjDI9JFzjN2K/66Bwm+//k1zteXKGmlv5wKiqOZh+mR3LzAYUhl7pDQygvonCw5WDluZcFv7NavTr7/+0jEwQEWqhrgBBkzQnU8IeSTImgQceTD+/wlk+PD/pmlOmW17/TMoQNC2cOQGAiJ3qY3czaPGz9JHp20scusczbdjDrUU5NKq1mUfHAmMgmI652MkBIFDB60nTFc8URsl45MhEEAtiGfCQifSM5txLgwgV+MAiwHRhMBwDA9GxOLqYmYON85/E3QOHF92/nOQgosPiQBhi/QBNVVVAJ/8/7ZlSaaauJeUajDkpSgRBNAUTea028rW8wxeYBGQxlX8sx20bEwAaJQIqpAtqcX0weTYZaqctgwti01Ep00khJtuF+g0kbFBZAI1iCaSNCRgrUalt8uG7Y2cH//+0jEiwAWfbMrLbC3Qr8yZeW0junpE3+ZW6XQKTUI41BDDynSojNssZL7Zdqb62zhTRUuk2l4MNOpu/+EuJDIBCBTme33kA3NmHTL6hN+pzggg3igeRJDjtEiT2abf+/KvR0WA4gAKRtEt9oTpp2pAQBOTtdusZHaEsqTCboIG+UsQtYUNul5nGwBT7BEHchOlVmmOxo9ajmohn0NX6uVOq/SkrlKq1ahVRmJldNGvjyzV1Qu0d6mRztXuUs7TehNZJn1KSumoDAUAA1uMly+mUi6KRDwJl0aiiYh7QPcmzN44SxsARvRDfmaFIzMHSQebJAURUZWdOr75Dv/+0jETIAMkQlDoOSlwZGRqTUmFeDI3eFGYRBtQ0NqxZwgDjrKbVGzjIkHCGnTMyl6yGQdQSYt9SaJDEMbqm9z9Py7UdYIhmgyNHttTSc/vq7YmGIPu7mc33Fub7nBt7ewMMhzIOtFLEJShRg7DVUZ5oY4YHsACAqkGwDQxCc5RWwALHLaJ77Mfc95mf4atvP1Ag78veiPFXKCr+UV/5pP/TGmG9v8h+sDk0ABGZIH//gZXRmM7lL6XlJyE0pGXLj28R0QEWtWQYv5+ltFJGOsq9R+zGkAx8eT2OrUVk6H4rNym1VFNIvG6f/52URQe5GVnY7UN69W9nEyiAT/+0jEW4AMYJtv5+DWMY2bKfD8FsjFwHD+RSTgOQBLmKgl9aVVAFIJAAAAAAb//6TOUtKFRB5ca7L8ZqyRe6l+FIzFZRHjFnVV/XWL0oGvPKLH6HQigZP0Rgg5MIfTzfjNSa/DO5I1haMFJRCGA5IWHhUfBIYCR0IajFBwwgCXQ1iDq7SiEDFGJILghlFYy1gtbzVNbx4M/+JM0bUNWYR4t0qnP0uMAyTLHYjFiZvO5Dl0vzuGnkCJaJKwMkHen2pK5kkmSoXPKdruCCC62qQXuU8zVB8v4EVp7P7U//SCwAUIAAAKT/72fhyxHnqBQoYQIKO9faauS2CVFAf/+0jEa4CXJQlBzO32Qtkv6P20l4gbxvC/zBjj1OkkstTDtxR1wLzomHBYhDkbHLwfVzQqADIkYmhHUghtCkGHCk5ZGqtgtsEDxEGq+lF3PGZlrlSV/GmS3v/qtFoy5YG9//SRyYdDWHjR9AdVkcVLDTxSuw6FEtIpiheeQuZBokBAO9DGVFHFfMio6qi61PO8h8rP/3t9UWQHEFJGRjAqCqjfFJJ6/YtmuzIZc0o0EAAACz/7/6twFQgY4oAv4vFFbL+PK7RgSXaTdyXL2pneWwX5pb01YZzSRoqAkwIhyJiMWj0RSrSCa8l8YYEZh2SmOAQ61fWUtZCl4u7/+0jEJwAVpTtDLPFxgdivbDTJCnIDLZSGV2zhdmVSoMDQsnOf/Oyl/0rSYD87r8c5IyxOu5ljzLWcQg0Agmug1OskEkPAkWq/K2Lh8nOOdfCwoMZXLZcVCAd/39M/9p1iixCtAR2zrUcKxBSEBx9SnWDNlg3hkZjABLUomaPuI3C3gah65F5jiJcXAGxcoXmxVHczDqF52f4Y6QXUbrTTJoKqNE0+UwbliUTX6yZFxlF/yVHOK37kDR/mBAxkT26jMwHITL6Gs+auRQkkU0POgCn1Fu7ft/RTKjehUf/L/50MDiS0O6n6mtoqBYIFUAIAAABcP70NNYBQTor/+0jECIAOSXtV5dDvgdMhq/T5NapMnk2FYHtSNE2Mk2Pm/qojPhhZJTmDGZsIVAyacAYiThqrWcETAagCVk1Vzg5Ie8cf6QhIVv4nAOFz/gYBYk3dQoRm9Wj77v3Fhjvpzf//qfU3571bzK7f+5cTpL4vYmzkBc16SmQE0pB/mmYV22w4ydIW8gWrTH0KnpVrSi4RRm7VDdEJCZ1pUCNAMkVZIp/HYBIl5baUnBWAmzRXzALeVIP2WNYcRoftsYDtJZvMURcJN/sgXCHU/kwPKkm60CYfZstAiyS39WlaCHqAuEULcpyFstroH9eyVqATTuHRQc6TYSgWS1L/+0jECIAMuTNppsjt0ZowbP0lFxKKNbkYMLMZgUkBugCwRJGhsUxGZBT9alZTDiiX/UOgrfzMY4kv6CVvU8bHJ9DA0X+qiYSn+YY/6j4RCW31MPu//01HlTVh431M+dPFx8QE0VBsnzxkAdkhiAzZUaVw9FaxlSfDYwsaIaowKtGRiWu6pqKgWvKKjMDhBD36Ng6oOQgj31IgBZn2IgbQKxdPkAHiyt8SRw/+LTp+OK/yC4L/Ewkwt+Vf/+j69bPtM6J9f9C83hwLLAoo3dflagLVIAiAUiZRkoTiQBAxtR61Bw7EDoqScTQNTelRBVmXU1IFCFiQfrGKEWL/+0jEFYBMfPlboDGjEZAwK3EGliqavsDwPx1vuSq3+o6amj0/N1r+o1Ra+pxwr+qYnWO4mf/U9YfWpZSarUpjZAkDhM6Cb4XJTkuyIdAArtBhS/9IhhBwwCHmTUQUl6SQFcduXmOiCC+B8EQmh0WGcKQus/pEEdra2dQN8Rkcn5wFtKKC/l4yNv7iZiOXzE/R+nEAGf6BMSSldWX//7tdNvelG6sv+5fqYg1Kg9/iiawlAIYJcAIAAWTePD0+goIRuJt9P4dC2gW433qG/dlvAin3W/u5QBAbmfODcKYWzFrQlFQYk3ygXwku7+bKu/0oXf0JQWZWA1mY0yD/+0jEJQAMtL9P4L1FwZEmK/UXiXLjio0EVxcz/vWM2DXJfbU6UGvAg4qwq6eZRViwAivSJCTjdo/qUKFBVpNDmjMy1VwOJzm/+LRU8HMPDf/+GaFuJr58pmI9mexx+GDuCF/MBgJH9KhUV2wYoptdCmSz9EMnYhyuU6ox0KYVTro/p/zglpgekuCM+gXUS3/FLOrp0gBCqCyA225R+ovsPsVKdQXesOsHHuylooxzw+EF6bfkXFvqNh45BID0qOqNhqBb4iEAGN96imIrqU7RqaKq1RsZobEgKRyJSUaOayWmfVVyf+o1ostTUV0dW8VG22x9QAMpVY5aABH/+0jEM4AMqTFZqJy0kZQeq3QHrLquQEw5HLRhfeCcm32KJN74wTA8t//PhnSqwnFrV7UQ8PJQQ/5beTy2p+xBE4gDP/hQ/a3/tVRfxf8vLeihtbF4f762fF0gdk2jiPhiSInI9hEtO7Siw+VZ5iuyEOjpqna6PaNqArqhCCKhRTH1zpKAAiiRug6lUAcRQdq6VQaTX6A8EA5ItfMVF5ghSVV0DdNf5KheSe30zdI03zSmj+7lve/7CJItYSfNNsbOnpcJOSzypdrLHJkmii0qNoJFWYiYpZg2wGi5ywxkQPHKS03a2nB6k1HVieAzV0alogMclUkXRTRpAlH/+0jEQYAMyPVdpoUcMZMerLTTi0Zd5xRODnFHUdWswGYD1HXqHcFxKRWQviUEwJEfue39EZWH8k1D0u3FEsl8KGKJDue9qqv222AO9TJAzywJgImkQKjRSyna420DUOgJIyNFMe5sdiYA5UOERVuCekK7KRUkagCGLyXqLxwWJ7qzIzCREIsfSMx+E+MEfUwMR3kNeyrV1eolzErzf6JNcjtUOJBGq1I4Zu1+2s2B1rmzhBYbIA/FH0mXAGhnaYHOaBkCwACDNZcPoLMEw/xLOqmxLF4SAACcHaW1GmbFwAo6T6vUiQ8W5XrrFnkQK/wgCOJ+sBtkarViiuj/+0jET4AMlPNdo7RPcZIeKTVBGxDqrzOtC0vb7f778Y2m5TbIqhNlWrcTUvrDBMxqUedm6jPLHxfs32r0CshVA7bwDsTsjcH/LcQC8NakE0sLf9JhwhMgOoLxdU2o4FaE6LPzo7R5O/pLJQ9/wGuX3E9y1/zrVZlDTshTJ0al/nJqLEGZFm6n+XYwPCWeC0dc3YI0UoXXLAI4t+u6zPWHqgNVuA027Gmx/72JwKIPmjS5KjSAoj3qQyKBjG23MwYyVNfVOhFRG1P1Dqgcd8sVKpEd3ldnNV6vsIEoSqtp3IRHdqcYJMbpI/XsAiO69/FIsL8e00wabED0SkP/+0jEXgAMIRdlpDRtsYwlq/S2la4vUvSit2H96wAkaAAg9Ztx+hVQKAbsT6BOnANSRKDbI0hlQbGC6l9YeUufemHCS+rDQAHf3GkR0R7k2dUZDSDG0oWia0oNVG/UTvIgxg8I9DISA7Hk322PMyM68lnrtW8Y9hcuXP3pGCNyRopxWweBYrQEmnWS2PdToRKg/Y1UZpTHDjG7uzi6C3lB9qkQh4uFb6GXQvkSFn1mDwZ/BsRCGLOQcx0LyzsH20N/1HYn6p/YL/ysn99ySsijBHqU7mjnfsLiDIqScUqQw5N1B7qlQgoCpqgEsqNFMfVUXhRyEskfpUwwWzf/+0jEb4AM5WNJpVCvAYksK3USiwZ1okcI3S2VUUwnJcQt1EqF6x5Q+nIC39RORgai84ijBE5jGd/UIwseR+eK1Yt9ij/7+3Qv06HtmzGSzK+ZXmXz6qcOqbZybjd85YvJ/8EPU4AMtQIWFYm4MLeSlKdfOdpM5yKkMUzmn2K/atfO0hMTWx57WWTAIlFvwcbkue+anS8n/QdX6Rlvaqmg5vetNNf9SJ4PjZkTLC0qDJxQkHiVxa09my2WFT4qRGp51CtyTfABJhDUbroBsKAAMCot0fVMS6EwN6PTY44oACSBE04QugDHfcJJuHQMHMkpeflb5tbCc8W/9///+0jEfgAMrYVZqQT6eZia6XQMNLz5jAGyrOz8kHnv+WJEk0d6jzfZWqbap5m/yh6EjV6ldDWWrlzChFZhzDizwIF2ZkQCc2sgpV6dKTj2QSLcyqedE402cA2P4ALTzTcH//63uxXj7vRPHlX3ikIhZPIGBd9NkgDEjT/1CMBSxF0vpIiUiqf+US6Q5L+KPYlhe7Nq77My1VzFTq8aLOnVnJlJUs5SmCbRJ65cncDTe35pfGe8vGey3+/4bt4yRX3/24wizZvjv1UAoUAAQc1H///vVuWobQJDvcZfLHuEAIZfpjUbC6fmt8h8soDRxFqf7+sMn3R+Txi2VKD/+0jEi4AOeQE9qGzvAb6g6PWYFiWuThcgDRZM+4qiq3rmCotfMikElsX0RUgAxvKvCp509Z+cFKX4Vvr2ja0likFI88051OqcgJA7YtY62hZBaZiy/3kSBHTQBEBIEf///2pWthfbjWOalcMJbjkB/+GOKptXsc1Hk/TFAh9tstfrPTwg0ORUfK4DQLjoAxdm6mBEc6fYOQ9JXWOm6/7p2GyabF7P+U2jctLI95/P8ruUIFGsPtRsa1qKXerMj3wcJ9VZ5qSTRZpFACEQAAKg5hVWw41eXWKtJm8K5D4Ptyido1EuE/ANJLv0UB8BZDyG/zMlVKGKVfQLtBT/+0jEjQEPHTs3jah2QbuiZmWTjsikNJ5ghxNK2gBovUEhxKQIIKuaNcbW+kmacZD7VtIIdYLLVtOYppra1YqC5kRQW8UCrw9QQrBjBj///1uotpCh45FhV79whQOhMDNPzZvUKENxbCQOdZYbGjvkKzhMdvRHlQjnVHhjmH2StirZFRqFaq9+avRE0dDBSEslEAS0+pWZ7drUWGmKFrLGnH0YoK5W98Lh/sTk75xaACgB4t4URgskd/Dpt6JAAqsjbGr/LFO0SVTo3f1CQSBx9GdGK4Ch4/zChCloZpkkUiURxe9XMjaotSoe2RyOZe13M2rCc0BFnT5BvAX/+0jEjIGM8Ik3gGWlQZCmZqWVChiS2DJ61L4CrJOdaYJm7GKRKlNdLipAfNGpbR763JmQfQhKkZt19a4iI4grhj/hQNj9qdEiYDLzPYOPAety49omgmfz/7iWlrErZRlT9VKRT2YV6lquCilNWOl3q6zK/8NfLjfs1nSLPq9z8Ym1ViXYIlStv+V+mv2HyT1p25yjNRBRMXHVdWvEUpoql7F/rZicta/n+wYUZUBOM6rV1/2Olw18j8jjPSjVmKMYYmO5KRhVErquyDuTrV4cYlWZ6q3sf6/1QziUmVcp6wmDXFD2xYK8O5ZyDEkBrOZqU2nWOASg6SDphzr/+0jEmgAMPPEvADylwYatZIQXjPK88lmJQmE4KjA6uCoKue0Y9C4KnGKBpb0qEVT8GuWfWGiTmNuyoUFHgZU7bLEn5mIr2eitgaQ1qQkzUPqrQ8kedeEsXcGqY9s1XzVGpN/PoCJZVWMx1WPUKpCRYnhw5xcwk8xGvxlDChKCrgViJ4TMgqkROKiIl1neJQm4FSMRBUFVgq4OsCTtJ0jWdlo/w0JQk+QypHqf1niQaHu2hUKuJc8f7GVE+YoZDs5U/+RMIjA8ya/7QgkTT5GZfkX0IzA1/0R3//phImv/P/yr/ERr5E0RoRlykay/5kyyGscmUFA9lW9oCFj/+0jEq4GL6TcWALxnwVkE4WwQmJDQMiweAsJs5YWNAyKVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUAykxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/+0jExAOLhKjwAYR2gUU0F8QgjriqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/+0jEjQPALAIABIAAIAAANIAAAASqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/+0jEjAPAAAGkAAAAIAAANIAAAASqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqo=' };
      const sfx = {};
      let sfxLoading = false;
      function loadSfx() {
        if (sfxLoading) return;
        sfxLoading = true;
        try {
          if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
          Object.keys(SFX_DATA).forEach(k => {
            const bin = atob(SFX_DATA[k]);
            const buf = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
            audio.decodeAudioData(buf.buffer, d => { sfx[k] = d; }, () => {});
          });
        } catch (e) {}
      }
      function playSfx(k, vol) {
        if (muted || !sfx[k]) return false;
        try {
          if (audio.state === 'suspended') audio.resume();
          const src = audio.createBufferSource();
          const gn = audio.createGain();
          src.buffer = sfx[k];
          gn.gain.value = vol;
          src.connect(gn);
          gn.connect(audio.destination);
          src.start();
          return true;
        } catch (e) { return false; }
      }
      const gunAk = new Image();
      gunAk.src = 'data:image/webp;base64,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';
      const gunMp = new Image();
      gunMp.src = 'data:image/webp;base64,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';
      let champImg = null;
      let champKey = '';
      function champAvatar() {
        if (!isChampion()) { champKey = ''; champImg = null; return null; }
        const key = champion.id + '|' + (champion.avatar || '');
        if (key !== champKey) {
          champKey = key;
          champImg = new Image();
          champImg.src = champion.avatar ? CDN + '/avatars/' + encodeURIComponent(champion.id) + '/' + encodeURIComponent(champion.avatar) + '.png?size=64' : avatarUrl(champion.id, null);
        }
        return champImg.complete && champImg.naturalWidth ? champImg : null;
      }
      let noiseBuf = null;
      const WNAME = ['', 'AK-47', 'MP40'];
      function gunshot(w) {
        if (muted) return;
        try {
          if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
          if (audio.state === 'suspended') audio.resume();
          const t = audio.currentTime;
          if (!noiseBuf) {
            noiseBuf = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.3), audio.sampleRate);
            const d = noiseBuf.getChannelData(0);
            for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          }
          const n = audio.createBufferSource();
          n.buffer = noiseBuf;
          const f = audio.createBiquadFilter();
          const ng = audio.createGain();
          const o = audio.createOscillator();
          const og = audio.createGain();
          if (w === 1) {
            n.playbackRate.value = 0.85 + Math.random() * 0.1;
            f.type = 'lowpass';
            f.frequency.setValueAtTime(3200, t);
            f.frequency.exponentialRampToValueAtTime(420, t + 0.2);
            ng.gain.setValueAtTime(0.5, t);
            ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
            o.type = 'sine';
            o.frequency.setValueAtTime(170, t);
            o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
            og.gain.setValueAtTime(0.55, t);
            og.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
          } else {
            n.playbackRate.value = 1.1 + Math.random() * 0.25;
            f.type = 'bandpass';
            f.Q.value = 0.9;
            f.frequency.setValueAtTime(3600, t);
            f.frequency.exponentialRampToValueAtTime(1500, t + 0.08);
            ng.gain.setValueAtTime(0.32, t);
            ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
            o.type = 'triangle';
            o.frequency.setValueAtTime(330, t);
            o.frequency.exponentialRampToValueAtTime(120, t + 0.05);
            og.gain.setValueAtTime(0.18, t);
            og.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
          }
          n.connect(f);
          f.connect(ng);
          ng.connect(audio.destination);
          o.connect(og);
          og.connect(audio.destination);
          n.start(t, Math.random() * 0.05);
          n.stop(t + 0.25);
          o.start(t);
          o.stop(t + 0.2);
        } catch (e) {}
      }
      let muzzle = 0;
      let lastMeow = 0;
      function meow() {
        if (muted) return;
        const now = Date.now();
        if (now - lastMeow < 350) return;
        lastMeow = now;
        try {
          if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
          if (audio.state === 'suspended') audio.resume();
          const t = audio.currentTime;
          const o = audio.createOscillator();
          o.type = 'sawtooth';
          o.frequency.setValueAtTime(430, t);
          o.frequency.linearRampToValueAtTime(860, t + 0.13);
          o.frequency.exponentialRampToValueAtTime(520, t + 0.46);
          const vib = audio.createOscillator();
          const vg = audio.createGain();
          vib.frequency.value = 22;
          vg.gain.value = 14;
          vib.connect(vg);
          vg.connect(o.frequency);
          const f = audio.createBiquadFilter();
          f.type = 'bandpass';
          f.Q.value = 3.5;
          f.frequency.setValueAtTime(900, t);
          f.frequency.linearRampToValueAtTime(2300, t + 0.14);
          f.frequency.linearRampToValueAtTime(1100, t + 0.46);
          const g2 = audio.createGain();
          g2.gain.setValueAtTime(0.0001, t);
          g2.gain.exponentialRampToValueAtTime(0.22, t + 0.05);
          g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
          o.connect(f);
          f.connect(g2);
          g2.connect(audio.destination);
          o.start(t);
          vib.start(t);
          o.stop(t + 0.54);
          vib.stop(t + 0.54);
        } catch (e) {}
      }

      let particles = [];
      let floaters = [];
      let rings = [];
      let shake = 0;
      let flash = 0;
      let banner = null;
      let g = createGame(1);
      let state = 'menu';
      let practice = false;
      let runId = null;
      let devOpen = false;
      let devWarned = null;
      let runs = [];
      let picks = [];
      let curRun = null;
      let acc = 0;
      let last = 0;
      const STEP = 1000 / GAME.TPS;

      const keys = { up: false, down: false, left: false, right: false };
      let dashQ = false;
      let joy = null;
      function joyIndex() {
        if (!joy) return 0;
        const dx = joy.x - joy.ox;
        const dy = joy.y - joy.oy;
        if (dx * dx + dy * dy < 100) return 0;
        let k = Math.round(Math.atan2(dy, dx) / (Math.PI / 8));
        k = ((k % 16) + 16) % 16;
        return k + 1;
      }
      function toLogical(e) {
        const r = cv.getBoundingClientRect();
        return { x: (e.clientX - r.left) / r.width * GAME.W, y: (e.clientY - r.top) / r.height * GAME.H };
      }
      cv.addEventListener('pointerdown', e => {
        if (state !== 'playing') return;
        const p = toLogical(e);
        joy = { id: e.pointerId, ox: p.x, oy: p.y, x: p.x, y: p.y };
        try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      });
      cv.addEventListener('pointermove', e => {
        if (!joy || joy.id !== e.pointerId) return;
        const p = toLogical(e);
        joy.x = p.x;
        joy.y = p.y;
        const dx = joy.x - joy.ox;
        const dy = joy.y - joy.oy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > 60) {
          joy.ox = joy.x - dx / d * 60;
          joy.oy = joy.y - dy / d * 60;
        }
      });
      function endJoy(e) { if (joy && joy.id === e.pointerId) joy = null; }
      cv.addEventListener('pointerup', endJoy);
      cv.addEventListener('pointercancel', endJoy);
      const dashBtn = $('dashBtn');
      dashBtn.addEventListener('pointerdown', e => { e.preventDefault(); if (state === 'playing') dashQ = true; });
      function setKey(e, v) {
        const k = e.key.toLowerCase();
        let hit = true;
        if (k === 'arrowleft' || k === 'a') keys.left = v;
        else if (k === 'arrowright' || k === 'd') keys.right = v;
        else if (k === 'arrowup' || k === 'w') keys.up = v;
        else if (k === 'arrowdown' || k === 's') keys.down = v;
        else hit = false;
        if (hit && state === 'playing') e.preventDefault();
      }
      window.addEventListener('keydown', e => {
        if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
        setKey(e, true);
        if (state !== 'playing') return;
        if (e.key === ' ' || e.key === 'Shift') { e.preventDefault(); dashQ = true; }
        if (g.opts && (e.key === '1' || e.key === '2' || e.key === '3')) choose(parseInt(e.key, 10) - 1);
      });
      window.addEventListener('keyup', e => setKey(e, false));
      window.addEventListener('blur', () => { keys.up = keys.down = keys.left = keys.right = false; joy = null; });

      function currentDir() {
        const x = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
        const y = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
        if (x !== 0 || y !== 0) {
          let k = Math.round(Math.atan2(y, x) / (Math.PI / 8));
          k = ((k % 16) + 16) % 16;
          return k + 1;
        }
        return joyIndex();
      }

      function burst(x, y, color, n, speed) {
        if (reduced) return;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2;
          const s = (0.4 + Math.random()) * speed;
          particles.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, c: color, r: 1.2 + Math.random() * 2.2 });
        }
        if (particles.length > 400) particles.splice(0, particles.length - 400);
      }

      const KCOL = ['#f87171', '#fb923c', '#a78bfa', '#34d399', '#e879f9'];
      let shotSnd = 0;
      function handleEvents() {
        for (let i = 0; i < g.events.length; i++) {
          const ev = g.events[i];
          if (ev.k === 'kill') {
            burst(ev.x, ev.y, KCOL[ev.t], ev.t === 2 ? 14 : 7, 2.4);
            tone(300 + Math.random() * 120, 0.05, 'square', 0.025, 120);
          } else if (ev.k === 'boss') {
            burst(ev.x, ev.y, '#e879f9', 70, 5);
            rings.push({ x: ev.x, y: ev.y, r: 10, max: 200, c: '#e879f9', life: 1 });
            shake = reduced ? 0 : 16;
            floaters.push({ x: ev.x, y: ev.y, t: 'سقط الزعيم +500', life: 1.6, c: '#f5d0fe' });
            tone(120, 0.6, 'sawtooth', 0.09, 40);
          } else if (ev.k === 'hurt') {
            burst(g.x, g.y, '#f87171', 16, 3.4);
            shake = reduced ? 0 : 9;
            flash = 1;
            if (ev.s) { if (!playSfx('hurt', 0.95)) meow(); }
            else tone(170, 0.25, 'sawtooth', 0.08, 60);
          } else if (ev.k === 'gem') {
            tone(ev.h ? 520 : 880, 0.05, 'sine', ev.h ? 0.07 : 0.03, ev.h ? 900 : 1300);
            if (ev.h) floaters.push({ x: g.x, y: g.y - 14, t: '+' + ev.h, life: 1, c: '#fbcfe8' });
          } else if (ev.k === 'nova') {
            rings.push({ x: g.x, y: g.y, r: 10, max: 100, c: '#facc15', life: 1 });
            tone(220, 0.3, 'triangle', 0.07, 660);
          } else if (ev.k === 'dash') {
            tone(500, 0.12, 'triangle', 0.05, 900);
          } else if (ev.k === 'shot') {
            shotSnd++;
            if (shotSnd % 3 === 0) tone(760, 0.03, 'square', 0.012, 500);
          } else if (ev.k === 'bossin') {
            banner = { t: 'تحذير: زعيم قادم!', life: 2.4 };
            tone(90, 0.8, 'sawtooth', 0.08, 70);
            if (!playSfx('attack', 1)) meow();
          } else if (ev.k === 'wshot') {
            gunshot(ev.w);
            muzzle = 2;
            if (!reduced && Math.random() < 0.35) burst(g.x + g.ax * 22, g.y + g.ay * 22, '#fde68a', 2, 2.2);
          } else if (ev.k === 'wpick') {
            banner = { t: 'سلاح مؤقت: ' + WNAME[ev.w] + ' لمدة 7 ثوان', life: 2.2 };
            tone(1400, 0.04, 'square', 0.06, 900);
            setTimeout(() => tone(900, 0.06, 'square', 0.06, 600), 90);
          } else if (ev.k === 'bossfire') {
            playSfx('attack', 0.6);
          }
        }
      }

      function showLevel() {
        const box = $('lvlCards');
        box.textContent = '';
        $('lvlTitle').textContent = 'المستوى ' + g.level + ' · اختر ترقية';
        g.opts.forEach((id, i) => {
          const u = UPG[id];
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'ucard';
          b.style.setProperty('--c', u.c);
          const ic = document.createElement('span');
          ic.className = 'f-ico';
          ic.innerHTML = '<svg class="f-shape" viewBox="0 0 100 100" aria-hidden="true"><path d="' + UCS[i % UCS.length] + '"/></svg><svg class="f-g" viewBox="0 0 24 24" aria-hidden="true"><path d="' + UGL[u.i] + '"/></svg>';
          const w = document.createElement('div');
          const n = document.createElement('b');
          n.textContent = u.n;
          const d = document.createElement('span');
          d.textContent = u.d;
          const lv = document.createElement('em');
          lv.textContent = 'المستوى ' + (g.up[id] + 1) + ' من ' + GAME.MAXLV[id];
          w.appendChild(n);
          w.appendChild(d);
          w.appendChild(lv);
          b.appendChild(ic);
          b.appendChild(w);
          b.addEventListener('click', () => choose(i));
          box.appendChild(b);
        });
        show($('lvl'), true);
        tone(600, 0.25, 'triangle', 0.07, 1200);
      }
      function choose(i) {
        if (!g.opts || state !== 'playing') return;
        const t = g.tick;
        if (!g.pick(i)) return;
        picks.push([t, i]);
        tone(900, 0.1, 'sine', 0.06, 1400);
        if (g.opts) showLevel();
        else show($('lvl'), false);
      }

      function hex(x, y, r, rot, n) {
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const a = rot + i * Math.PI * 2 / n;
          const px = x + Math.cos(a) * r;
          const py = y + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }

      function fmtTime(t) {
        const s = Math.floor(t / GAME.TPS);
        return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
      }

      let clock = 0;
      function draw(dt, alpha) {
        clock += dt / 1000;
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.clearRect(0, 0, GAME.W, GAME.H);
        let sx = 0;
        let sy = 0;
        if (shake > 0.3) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; shake *= 0.86; } else shake = 0;
        ctx.save();
        ctx.translate(sx, sy);
        const bg = ctx.createLinearGradient(0, 0, 0, GAME.H);
        bg.addColorStop(0, '#0b0d1a');
        bg.addColorStop(1, '#140b24');
        ctx.fillStyle = bg;
        ctx.fillRect(-20, -20, GAME.W + 40, GAME.H + 40);
        ctx.strokeStyle = 'rgba(168,85,247,0.09)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x <= GAME.W; x += 30) { ctx.moveTo(x, 0); ctx.lineTo(x, GAME.H); }
        for (let y = 0; y <= GAME.H; y += 30) { ctx.moveTo(0, y); ctx.lineTo(GAME.W, y); }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(168,85,247,0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, GAME.W - 2, GAME.H - 2);

        const L = (a, b) => a + (b - a) * alpha;
        const playing = state === 'playing' || state === 'over';

        if (playing) {
          for (let i = 0; i < g.gm.length; i++) {
            const o = g.gm[i];
            if (o.w) {
              const bl2 = o.l < 90 && Math.floor(o.l / 6) % 2 === 0;
              if (!bl2) {
                const col = o.w === 1 ? '#fb923c' : '#60a5fa';
                ctx.shadowColor = col;
                ctx.shadowBlur = 14;
                ctx.fillStyle = 'rgba(235,240,250,0.94)';
                ctx.strokeStyle = col;
                ctx.lineWidth = 2;
                ctx.fillRect(o.x - 14, o.y - 9, 28, 18);
                ctx.strokeRect(o.x - 14, o.y - 9, 28, 18);
                ctx.shadowBlur = 0;
                const ic = o.w === 1 ? gunAk : gunMp;
                if (ic.complete && ic.naturalWidth) {
                  const iw = 23;
                  const ih = iw * ic.naturalHeight / ic.naturalWidth;
                  ctx.drawImage(ic, o.x - iw / 2, o.y - ih / 2, iw, ih);
                }
              }
            } else if (o.h > 0) {
              ctx.fillStyle = '#f472b6';
              ctx.beginPath();
              ctx.arc(o.x - 2.5, o.y - 1, 3.4, 0, 6.3);
              ctx.arc(o.x + 2.5, o.y - 1, 3.4, 0, 6.3);
              ctx.fill();
              ctx.beginPath();
              ctx.moveTo(o.x - 5.6, o.y);
              ctx.lineTo(o.x, o.y + 6.5);
              ctx.lineTo(o.x + 5.6, o.y);
              ctx.fill();
            } else {
              ctx.fillStyle = o.v >= 5 ? '#e879f9' : '#22d3ee';
              hex(o.x, o.y, o.v >= 5 ? 5 : 3.4, clock * 2, 4);
              ctx.fill();
            }
          }

          for (let i = 0; i < g.en.length; i++) {
            const e = g.en[i];
            const x = L(e.px, e.x);
            const y = L(e.py, e.y);
            const c = e.fl > 0 ? '#ffffff' : KCOL[e.k];
            ctx.fillStyle = c;
            ctx.shadowColor = KCOL[e.k];
            ctx.shadowBlur = e.k === 4 ? 24 : 8;
            if (e.k === 0) {
              ctx.beginPath();
              ctx.arc(x, y, e.r, 0, 6.3);
              ctx.fill();
            } else if (e.k === 1) {
              const a = Math.atan2(g.y - y, g.x - x);
              hex(x, y, e.r + 2, a, 3);
              ctx.fill();
            } else if (e.k === 2) {
              hex(x, y, e.r, 0.5, 6);
              ctx.fill();
            } else if (e.k === 3) {
              hex(x, y, e.r + 1, 0, 4);
              ctx.fill();
            } else {
              if (catBoss.complete && catBoss.naturalWidth) {
                const bw = 74;
                const bh = bw * catBoss.naturalHeight / catBoss.naturalWidth;
                ctx.shadowColor = e.fl > 0 ? '#ffffff' : '#e879f9';
                ctx.shadowBlur = e.fl > 0 ? 30 : 22;
                ctx.save();
                ctx.translate(x, y + Math.sin(clock * 4) * 2);
                ctx.rotate(Math.sin(clock * 2.2) * 0.09);
                ctx.drawImage(catBoss, -bw / 2, -bh / 2, bw, bh);
                ctx.restore();
              } else {
                hex(x, y, e.r, clock, 8);
                ctx.fill();
              }
              ctx.shadowBlur = 0;
            }
            ctx.shadowBlur = 0;
            if (e.k === 2 && e.hp < e.mhp) {
              ctx.fillStyle = 'rgba(0,0,0,0.5)';
              ctx.fillRect(x - 12, y - e.r - 7, 24, 3);
              ctx.fillStyle = '#c4b5fd';
              ctx.fillRect(x - 12, y - e.r - 7, 24 * Math.max(0, e.hp / e.mhp), 3);
            }
            if (e.k !== 4) {
              ctx.fillStyle = '#0b0d1a';
              ctx.beginPath();
              ctx.arc(x - 2.4, y - 1, 1.3, 0, 6.3);
              ctx.arc(x + 2.4, y - 1, 1.3, 0, 6.3);
              ctx.fill();
            }
          }

          ctx.fillStyle = '#fb7185';
          ctx.shadowColor = '#fb7185';
          ctx.shadowBlur = 6;
          const mini = catMini.complete && catMini.naturalWidth;
          for (let i = 0; i < g.eb.length; i++) {
            const b = g.eb[i];
            const bx = L(b.px, b.x);
            const by = L(b.py, b.y);
            if (b.bs && mini) {
              ctx.save();
              ctx.translate(bx, by);
              ctx.rotate(clock * 5 + i);
              ctx.drawImage(catMini, -9, -7, 18, 13.5);
              ctx.restore();
            } else {
              ctx.beginPath();
              ctx.arc(bx, by, 3.6, 0, 6.3);
              ctx.fill();
            }
          }
          ctx.shadowBlur = 0;

          ctx.strokeStyle = '#fef08a';
          ctx.lineCap = 'round';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          for (let i = 0; i < g.bl.length; i++) {
            const b = g.bl[i];
            const x = L(b.px, b.x);
            const y = L(b.py, b.y);
            ctx.moveTo(x - b.vx * 0.9, y - b.vy * 0.9);
            ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.shadowBlur = 0;

          for (let i = 0; i < g.bl.length; i++) {
            const b = g.bl[i];
            if (!b.w) continue;
            const x = L(b.px, b.x);
            const y = L(b.py, b.y);
            if ((x - g.x) * (x - g.x) + (y - g.y) * (y - g.y) < 1156) continue;
            ctx.strokeStyle = b.w === 1 ? '#fbbf24' : '#e0f2fe';
            ctx.lineWidth = b.w === 1 ? 3 : 2;
            ctx.shadowColor = b.w === 1 ? '#f59e0b' : '#7dd3fc';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.moveTo(x - b.vx * 1.6, y - b.vy * 1.6);
            ctx.lineTo(x, y);
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(x, y, 1.6, 0, 6.3);
            ctx.fill();
          }
          ctx.lineCap = 'butt';
          const pxp = L(g.px, g.x);
          const pyp = L(g.py, g.y);
          if (g.blades > 0) {
            const set = BLADE[g.blades];
            ctx.fillStyle = '#fdba74';
            ctx.shadowColor = '#fb923c';
            ctx.shadowBlur = 10;
            for (let j = 0; j < set.length; j++) {
              const f = set[j];
              const ux = g.bx * f[0] - g.by * f[1];
              const uy = g.bx * f[1] + g.by * f[0];
              hex(pxp + ux * 42, pyp + uy * 42, 7, clock * 8, 4);
              ctx.fill();
            }
            ctx.shadowBlur = 0;
          }
          const blink = g.inv > 0 && Math.floor(g.inv / 3) % 2 === 0 && state === 'playing';
          if (g.dashT > 0) {
            ctx.fillStyle = 'rgba(34,211,238,0.25)';
            ctx.beginPath();
            ctx.arc(pxp - g.fdx * 14, pyp - g.fdy * 14, GAME.PR, 0, 6.3);
            ctx.arc(pxp - g.fdx * 28, pyp - g.fdy * 28, GAME.PR - 2, 0, 6.3);
            ctx.fill();
          }
          if (g.hp > 0) {
            ctx.globalAlpha = blink ? 0.35 : 1;
            const gold = isChampion();
            const av = champAvatar();
            if (av) {
              const R = GAME.PR + 3;
              ctx.shadowColor = '#fbbf24';
              ctx.shadowBlur = 20;
              ctx.fillStyle = '#fbbf24';
              ctx.beginPath();
              ctx.arc(pxp, pyp, R + 2, 0, 6.3);
              ctx.fill();
              ctx.shadowBlur = 0;
              ctx.save();
              ctx.beginPath();
              ctx.arc(pxp, pyp, R, 0, 6.3);
              ctx.clip();
              ctx.drawImage(av, pxp - R, pyp - R, R * 2, R * 2);
              ctx.restore();
              ctx.fillStyle = '#fbbf24';
              ctx.strokeStyle = '#fff7d6';
              ctx.lineWidth = 0.8;
              const cy = pyp - R - 2;
              ctx.beginPath();
              ctx.moveTo(pxp - 7, cy);
              ctx.lineTo(pxp - 8, cy - 8);
              ctx.lineTo(pxp - 3.5, cy - 4);
              ctx.lineTo(pxp, cy - 10);
              ctx.lineTo(pxp + 3.5, cy - 4);
              ctx.lineTo(pxp + 8, cy - 8);
              ctx.lineTo(pxp + 7, cy);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            } else {
              ctx.shadowColor = gold ? '#fbbf24' : '#22d3ee';
              ctx.shadowBlur = gold ? 22 : 16;
              ctx.fillStyle = gold ? '#fff7d6' : '#e0f7ff';
              ctx.beginPath();
              ctx.arc(pxp, pyp, GAME.PR, 0, 6.3);
              ctx.fill();
              ctx.shadowBlur = 0;
              ctx.fillStyle = gold ? '#fbbf24' : '#22d3ee';
              ctx.beginPath();
              ctx.arc(pxp, pyp, GAME.PR - 3.5, 0, 6.3);
              ctx.fill();
            }
            ctx.globalAlpha = 1;
          }
          const gs = g.wpn === 1 ? gunAk : gunMp;
          if (g.wpn && g.hp > 0 && gs.complete && gs.naturalWidth) {
            const ang = Math.atan2(g.ay, g.ax);
            const len = g.wpn === 1 ? 54 : 48;
            const hh = len * gs.naturalHeight / gs.naturalWidth;
            ctx.save();
            ctx.translate(pxp, pyp);
            ctx.rotate(ang);
            if (Math.abs(ang) > Math.PI / 2) ctx.scale(1, -1);
            ctx.shadowColor = 'rgba(0,0,0,0.7)';
            ctx.shadowBlur = 5;
            ctx.drawImage(gs, -len * 0.3, -hh * 0.4, len, hh);
            ctx.shadowBlur = 0;
            if (muzzle > 0) {
              const mx = len * 0.7 + 1;
              ctx.fillStyle = '#fff6c2';
              ctx.shadowColor = '#fbbf24';
              ctx.shadowBlur = 16;
              ctx.beginPath();
              ctx.moveTo(mx, 0);
              ctx.lineTo(mx + 6, -4);
              ctx.lineTo(mx + 13, 0);
              ctx.lineTo(mx + 6, 4);
              ctx.closePath();
              ctx.fill();
              ctx.shadowBlur = 0;
            }
            ctx.restore();
            if (muzzle > 0) muzzle--;
          }
        }

        for (let i = rings.length - 1; i >= 0; i--) {
          const r = rings[i];
          r.r += (r.max - r.r) * 0.16 + 1;
          r.life -= 0.045;
          if (r.life <= 0) { rings.splice(i, 1); continue; }
          ctx.globalAlpha = r.life;
          ctx.strokeStyle = r.c;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.r, 0, 6.3);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.93;
          p.vy *= 0.93;
          p.life -= 0.035;
          if (p.life <= 0) { particles.splice(i, 1); continue; }
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, 6.3);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.font = '700 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        for (let i = floaters.length - 1; i >= 0; i--) {
          const f = floaters[i];
          f.y -= 0.6;
          f.life -= 0.025;
          if (f.life <= 0) { floaters.splice(i, 1); continue; }
          ctx.globalAlpha = Math.min(1, f.life);
          ctx.fillStyle = f.c;
          ctx.fillText(f.t, f.x, f.y);
        }
        ctx.globalAlpha = 1;
        ctx.restore();

        if (flash > 0.02) {
          ctx.fillStyle = 'rgba(248,113,113,' + (flash * 0.25) + ')';
          ctx.fillRect(0, 0, GAME.W, GAME.H);
          flash *= 0.88;
        }

        if (state === 'playing' && joy) {
          ctx.strokeStyle = 'rgba(255,255,255,0.25)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(joy.ox, joy.oy, 36, 0, 6.3);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.3)';
          ctx.beginPath();
          const kx = joy.x - joy.ox;
          const ky = joy.y - joy.oy;
          const kd = Math.sqrt(kx * kx + ky * ky);
          const kk = kd > 36 ? 36 / kd : 1;
          ctx.arc(joy.ox + kx * kk, joy.oy + ky * kk, 16, 0, 6.3);
          ctx.fill();
        }

        if (playing) {
          ctx.fillStyle = 'rgba(255,255,255,0.1)';
          ctx.fillRect(0, 0, GAME.W, 5);
          ctx.fillStyle = '#a855f7';
          ctx.fillRect(0, 0, GAME.W * Math.min(1, g.xp / g.need), 5);

          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.fillRect(12, 14, 120, 12);
          const hr = Math.max(0, g.hp / g.maxhp);
          ctx.fillStyle = hr > 0.5 ? '#34d399' : hr > 0.25 ? '#fbbf24' : '#f87171';
          ctx.fillRect(12, 14, 120 * hr, 12);
          ctx.strokeStyle = 'rgba(255,255,255,0.4)';
          ctx.lineWidth = 1;
          ctx.strokeRect(12.5, 14.5, 119, 11);
          ctx.fillStyle = '#fff';
          ctx.font = '700 11px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(Math.ceil(g.hp) + '/' + g.maxhp, 17, 24);

          ctx.textAlign = 'center';
          ctx.font = '700 18px system-ui, sans-serif';
          ctx.fillStyle = '#fff';
          ctx.fillText(fmtTime(g.tick), GAME.W / 2 + 30, 26);
          ctx.font = '600 11px system-ui, sans-serif';
          ctx.fillStyle = '#c4b5fd';
          ctx.fillText('Lv ' + g.level, 150, 25);

          ctx.textAlign = 'right';
          ctx.font = '700 16px system-ui, sans-serif';
          ctx.fillStyle = '#fde68a';
          ctx.fillText(g.score, GAME.W - 12, 26);

          if (g.wpn) {
            ctx.textAlign = 'left';
            ctx.font = '700 11px system-ui, sans-serif';
            ctx.fillStyle = g.wpn === 1 ? '#fbbf24' : '#7dd3fc';
            ctx.fillText(WNAME[g.wpn], 14, 44);
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect(58, 36, 74, 6);
            ctx.fillStyle = g.wpn === 1 ? '#f59e0b' : '#38bdf8';
            ctx.fillRect(58, 36, 74 * Math.max(0, g.wt / 210), 6);
          }
          if (g.boss) {
            const w = 220;
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect((GAME.W - w) / 2, 54, w, 8);
            ctx.fillStyle = '#e879f9';
            ctx.fillRect((GAME.W - w) / 2, 54, w * Math.max(0, g.boss.hp / g.boss.mhp), 8);
          }
          if (banner) {
            banner.life -= dt / 1000;
            if (banner.life <= 0) banner = null;
            else {
              ctx.globalAlpha = Math.min(1, banner.life);
              ctx.fillStyle = '#f5d0fe';
              ctx.textAlign = 'center';
              ctx.font = '700 20px system-ui, sans-serif';
              ctx.fillText(banner.t, GAME.W / 2, 90);
              ctx.globalAlpha = 1;
            }
          }
        }
        const dp = g.dashCd > 0 ? 1 - g.dashCd / g.dashMax : 1;
        dashBtn.style.setProperty('--p', (dp * 360) + 'deg');
        dashBtn.classList.toggle('ready', dp >= 1);
      }

      function show(el, on) { el.classList.toggle('hidden', !on); }

      async function begin(isPractice) {
        if (!isPractice && devOpen) { showDev('أغلق أدوات المطوّر', 'الجولات الرسمية لا تعمل وأدوات المطوّر مفتوحة. أغلقها ثم اضغط ابدأ. وجولة التدريب متاحة دائماً.', null, 0, false); return; }
        const pb = $('playBtn');
        const pr = $('practiceBtn');
        pb.disabled = true;
        pr.disabled = true;
        let seed;
        practice = isPractice;
        runId = null;
        if (!practice) {
          if (!user) { pb.disabled = false; pr.disabled = false; loginDiscord(); return; }
          const r = await api('/api/start', 'POST');
          if (!r.ok) {
            pb.disabled = false;
            pr.disabled = false;
            if (r.status === 401 || r.status === 403) setAuth(null, null);
            toast(r.error || 'تعذر بدء الجولة');
            return;
          }
          seed = r.seed;
          runId = r.runId;
        } else {
          seed = crypto.getRandomValues(new Uint32Array(1))[0];
        }
        pb.disabled = false;
        pr.disabled = false;
        g = createGame(seed);
        runs = [];
        picks = [];
        curRun = null;
        acc = 0;
        particles = [];
        floaters = [];
        rings = [];
        banner = null;
        flash = 0;
        dashQ = false;
        state = 'playing';
        show($('menu'), false);
        show($('over'), false);
        show($('lvl'), false);
        dashBtn.classList.remove('hidden');
        loadSfx();
        try { stage.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }); } catch (e) {}
        tone(440, 0.15, 'triangle', 0.06, 880);
      }

      function chip(text, cls) {
        const c = document.createElement('span');
        c.className = 'chip' + (cls ? ' ' + cls : '');
        c.textContent = text;
        return c;
      }

      async function finish() {
        state = 'over';
        joy = null;
        dashBtn.classList.add('hidden');
        show($('lvl'), false);
        tone(g.victory ? 700 : 300, 0.6, g.victory ? 'triangle' : 'sawtooth', 0.07, g.victory ? 1400 : 80);
        $('overTitle').textContent = g.victory ? 'نجوتَ حتى النهاية!' : 'سقطتَ في الساحة';
        $('finalScore').textContent = g.score;
        const chips = $('finalChips');
        chips.textContent = '';
        if (g.victory) chips.appendChild(chip('نجاة كاملة', 'gold'));
        chips.appendChild(chip(g.kills + ' ضربة قاضية'));
        chips.appendChild(chip('مستوى ' + g.level));
        chips.appendChild(chip(fmtTime(g.tick)));
        const msg = $('finalMsg');
        const again = $('againBtn');
        again.disabled = true;
        show($('over'), true);
        if (practice) {
          msg.textContent = 'جولة تجريبية، ما تدخل اللوحة.';
          again.disabled = false;
          return;
        }
        msg.textContent = 'جاري التحقق من جولتك...';
        const body = { runId: runId, runs: runs, picks: picks, ticks: g.tick, score: g.score };
        let r = await api('/api/submit', 'POST', body);
        if (!r.ok && !r.status) r = await api('/api/submit', 'POST', body);
        again.disabled = false;
        if (r.ok) {
          if (r.isBest) chips.appendChild(chip('رقم قياسي جديد', 'gold'));
          if (r.rank) chips.appendChild(chip('ترتيبك #' + r.rank, 'good'));
          msg.textContent = r.score === g.score ? 'تم تسجيل نتيجتك' : 'تم التسجيل بنتيجة السيرفر: ' + r.score;
          if (r.score !== g.score) $('finalScore').textContent = r.score;
          if (user) user.best = r.best;
          loadBoard(currentRange);
          loadChampion();
        } else {
          msg.textContent = r.error || 'تعذر تسجيل النتيجة';
        }
      }

      function loop(t) {
        const dt = Math.min(t - (last || t), 100);
        last = t;
        if (state === 'playing') {
          if (g.opts) acc = 0;
          else acc += dt;
          let guard = 0;
          while (acc >= STEP && state === 'playing' && !g.opts && guard < 6) {
            let code = currentDir();
            if (dashQ) { code += 17; dashQ = false; }
            if (curRun && curRun[0] === code) curRun[1]++;
            else { curRun = [code, 1]; runs.push(curRun); }
            g.step(code);
            handleEvents();
            acc -= STEP;
            guard++;
            if (g.over) { finish(); break; }
            if (g.opts) { showLevel(); break; }
          }
          if (guard >= 6) acc = 0;
        }
        draw(dt, state === 'playing' && !g.opts ? Math.min(1, acc / STEP) : 1);
        requestAnimationFrame(loop);
      }

      $('playBtn').addEventListener('click', () => { if (!user) loginDiscord(); else begin(false); });
      $('practiceBtn').addEventListener('click', () => begin(true));
      $('againBtn').addEventListener('click', () => {
        state = 'menu';
        g = createGame(1);
        particles = [];
        floaters = [];
        rings = [];
        dashBtn.classList.add('hidden');
        show($('over'), false);
        show($('menu'), true);
      });

      // ---- developer-tools notice ----
      // A worker that hits `debugger;` stops answering while developer tools are open. This only discourages
      // casual tampering (it can be switched off in the visitor's browser): the server replays every run anyway.
      (function () {
        let w = null, nid = 0, lateId = 0, lastScan = performance.now();
        const pend = new Map();
        try {
          w = new Worker('/devwatch.js');
          w.onmessage = e => pend.delete(e.data);
          w.onerror = () => { w = null; };
          setInterval(() => { if (w) { if (pend.size > 200) pend.clear(); pend.set(++nid, performance.now()); w.postMessage(nid); } }, 500);
        } catch (e) { w = null; }
        function paused() {
          const now = performance.now(), gap = now - lastScan;
          lastScan = now;
          if (!w) return false;
          if (gap > 2500) { pend.clear(); lateId = 0; return false; }
          let oid = 0, osent = Infinity;
          for (const [id, sent] of pend) if (sent < osent) { osent = sent; oid = id; }
          if (!oid || now - osent <= 800) { lateId = 0; return false; }
          if (lateId === oid) return true;
          lateId = oid;
          return false;
        }
        setInterval(() => {
          devOpen = paused();
          if (!devOpen || state !== 'playing' || practice || !runId || devWarned === runId) return;
          const id = runId;
          devWarned = id;
          state = 'menu';
          g = createGame(1);
          particles = []; floaters = []; rings = [];
          dashBtn.classList.add('hidden');
          show($('over'), false); show($('lvl'), false); show($('menu'), true);
          api('/api/warn', 'POST', { runId: id }).then(r => {
            if (r && r.ok && r.banned) { setAuth(null, null); showDev('تم إيقاف حسابك من اللعبة', 'فُتحت أدوات المطوّر أثناء جولات رسمية عدة مرات. إن كان هذا بالخطأ تواصل مع صاحب الموقع.', r.limit, r.limit, true); }
            else if (r && r.ok) showDev('أدوات المطوّر مفتوحة', 'أُلغيت جولتك الرسمية. أغلق أدوات المطوّر ثم العب من جديد.', r.warns, r.limit, false);
            else showDev('أدوات المطوّر مفتوحة', 'أُلغيت جولتك الرسمية. أغلق أدوات المطوّر ثم أعد المحاولة.', null, 0, false);
          });
        }, 500);
      })();

      const io = new IntersectionObserver(es => {
        es.forEach(en => {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.1 });
      document.querySelectorAll('.reveal').forEach(el => {
        if (reduced) el.classList.add('in');
        else io.observe(el);
      });

      loadChampion();
      restore();
      requestAnimationFrame(loop);
    })();
  