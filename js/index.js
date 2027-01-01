(function(){var i=document.getElementById('discordAvatar'),c='';try{c=localStorage.getItem('skrt_av')||''}catch(e){}if(/^https:\/\/cdn\.discordapp\.com\//.test(c)){i.src=c}else{i.style.opacity='0';i.style.transition='opacity .4s';setTimeout(function(){i.style.opacity=''},3500)}})();
;

    // Avatar is pulled live from Discord through Lanyard (same logic as before, avatar only)
    const DISCORD_ID = "1217944125555474565";
    async function updateAvatar() {
      try {
        const res = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`);
        if (!res.ok) return;
        const json = await res.json();
        if (!json.success) return;
        const user = json.data.discord_user;
        if (user && user.avatar) {
          const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
          const url = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=512`;
          try { localStorage.setItem('skrt_av', url); } catch (e) {}
          document.querySelectorAll('.js-avatar').forEach(i => { if (i.src !== url) { i.onload = () => { i.style.opacity = ''; }; i.src = url; } else i.style.opacity = ''; });
        }
      } catch (err) {
        console.error('Lanyard fetch failed:', err);
      }
    }
    updateAvatar();
    setInterval(updateAvatar, 60000);

    // Click a page button → small animated card explaining the page, then "Open page"
    (function () {
      const dlg = document.getElementById('pageDialog');
      if (!dlg || !dlg.showModal) return;
      const go = document.getElementById('dlgGo');
      const close = () => {
        dlg.classList.add('closing');
        setTimeout(() => { dlg.close(); dlg.classList.remove('closing'); }, 220);
      };
      document.querySelectorAll('.pill').forEach(a => {
        a.addEventListener('click', e => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
          e.preventDefault();
          document.getElementById('dlgTitle').textContent = a.dataset.title;
          document.getElementById('dlgDesc').textContent = a.dataset.desc;
          const svg = a.querySelector('svg');
          const ico = document.getElementById('dlgIcon');
          ico.setAttribute('viewBox', svg.getAttribute('viewBox'));
          ico.firstElementChild.setAttribute('d', svg.firstElementChild.getAttribute('d'));
          go.href = a.getAttribute('href');
          const r = a.getBoundingClientRect();
          dlg.style.setProperty('--dx', (r.left + r.width / 2 - innerWidth / 2) + 'px');
          dlg.style.setProperty('--dy', (r.top + r.height / 2 - innerHeight / 2) + 'px');
          dlg.showModal();
        });
      });
      document.getElementById('dlgClose').addEventListener('click', close);
      dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
      dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
    })();

    // Wavy line that draws itself as you scroll and follows you down the page
    (function () {
      const svg = document.getElementById('wave');
      const base = document.getElementById('waveBase');
      const prog = document.getElementById('waveProg');
      const foot = document.querySelector('.socials');
      let len = 0, y0 = 0, y1 = 0;
      document.getElementById('year').textContent = new Date().getFullYear();

      function build() {
        const w = document.documentElement.clientWidth;
        const h = document.body.offsetHeight;
        const page = document.querySelector('.page');
        // The line lives in the free gutter to the left of the content, so it never crosses text
        const gx = page.getBoundingClientRect().left + parseFloat(getComputedStyle(page).paddingLeft);
        const sw = gx < 30 ? 3.5 : 5;
        const cx = gx / 2, amp = Math.max(2, Math.min(36, gx / 2 - sw / 2 - 3)), step = gx < 30 ? 150 : 300;
        y0 = Math.min(200, h * 0.2);
        y1 = Math.max(y0 + 200, foot.getBoundingClientRect().top + scrollY - 24);
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        base.style.strokeWidth = prog.style.strokeWidth = sw;
        let d = `M ${cx} ${y0}`, y = y0, px = cx, k = 0;
        while (y < y1 - 1) {
          const ny = Math.min(y + step, y1), mid = (y + ny) / 2;
          const nx = cx + (k % 2 === 0 ? amp : -amp);
          d += ` C ${px} ${mid}, ${nx} ${mid}, ${nx} ${ny}`;
          y = ny; px = nx; k++;
        }
        base.setAttribute('d', d); prog.setAttribute('d', d);
        len = prog.getTotalLength();
        prog.style.strokeDasharray = len;
        update();
      }
      function update() {
        const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
        const s = (document.documentElement.scrollHeight - innerHeight) <= 2 ? 1 : Math.min(1, scrollY / max);   // page fits the screen (e.g. desktop mode): draw it all
        const tip = scrollY + innerHeight * (0.6 + 0.4 * s);   // reaches 100% exactly at the bottom, on any screen size
        const p = Math.max(0, Math.min(1, (tip - y0) / (y1 - y0)));
        prog.style.strokeDashoffset = len * (1 - p);
      }
      let ticking = false;
      addEventListener('scroll', () => {
        if (ticking) return; ticking = true;
        requestAnimationFrame(() => { update(); ticking = false; });
      }, { passive: true });
      addEventListener('resize', build);
      addEventListener('load', build);
      if (window.ResizeObserver) new ResizeObserver(build).observe(document.body);
      build();
    })();

    // FAQ accordion (one open at a time)
    document.querySelectorAll('.faq-q').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.parentElement, willOpen = !item.classList.contains('open');
        document.querySelectorAll('.faq-item.open').forEach(i => {
          i.classList.remove('open'); i.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
        });
        if (willOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
      });
    });

    // Social icons: wiggle when touched + a small name label under the icon
    (function () {
      const chips = document.querySelectorAll('.socials .chip');
      if (!chips.length) return;
      const tip = document.createElement('div'); tip.className = 'soc-tip'; tip.setAttribute('aria-hidden', 'true'); document.body.appendChild(tip);
      let hideT;
      const show = (c, ms) => {
        tip.textContent = c.dataset.label;
        const r = c.getBoundingClientRect(), w = tip.offsetWidth;
        const x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
        tip.style.left = x + 'px'; tip.style.top = (r.bottom + 8) + 'px';
        tip.classList.add('show'); clearTimeout(hideT);
        if (ms) hideT = setTimeout(() => tip.classList.remove('show'), ms);
      };
      const hide = () => { clearTimeout(hideT); tip.classList.remove('show'); };
      const wig = c => { c.classList.remove('wig'); void c.offsetWidth; c.classList.add('wig'); };
      chips.forEach(c => {
        c.dataset.label = c.getAttribute('aria-label') || c.title || '';
        c.removeAttribute('title');
        c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { wig(c); show(c); } });
        c.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hide(); });
        c.addEventListener('pointerdown', e => { wig(c); if (e.pointerType !== 'mouse') show(c, 1600); });
        c.addEventListener('focus', () => { if (c.matches(':focus-visible')) show(c); });
        c.addEventListener('blur', hide);
      });
      addEventListener('scroll', hide, { passive: true });
    })();

    // Little triangle friend: pops up, blinks, eyes follow the pointer, hops when tapped
    (function () {
      const b = document.getElementById('buddy'), eyes = document.getElementById('buddyEyes'), bub = document.getElementById('buddyBubble');
      if (!b) return;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { b.classList.add('in'); o.disconnect(); } }, { threshold: .3 }).observe(document.querySelector('.foot-wrap'));
      } else b.classList.add('in');
      const sh1 = document.getElementById('bsh1'), sh2 = document.getElementById('bsh2');
      let idle;
      const look = (cx, cy) => {
        const r = b.getBoundingClientRect();
        const dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height * .55);
        const d = Math.hypot(dx, dy) || 1, k = Math.min(5, d / 40);
        const x = dx / d * k, y = Math.min(0, dy / d * k) * .8 + Math.max(0, dy / d * k) * .5;
        eyes.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
        const s = `translate(${(x * .25).toFixed(2)}px, ${(y * .25).toFixed(2)}px)`;
        sh1.style.transform = s; sh2.style.transform = s;
        clearTimeout(idle);
        idle = setTimeout(() => { eyes.style.transform = ''; sh1.style.transform = ''; sh2.style.transform = ''; }, 3500);
      };
      addEventListener('pointermove', e => look(e.clientX, e.clientY), { passive: true });
      addEventListener('pointerdown', e => {
        look(e.clientX, e.clientY);
        b.classList.remove('look'); void b.offsetWidth; b.classList.add('look');
      }, { passive: true });
      const lines = ['hi there!', 'boop!', 'thanks for visiting', 'psst… scroll up', '△ ♥'];
      let n = 0, t;
      b.addEventListener('click', () => {
        b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
        bub.textContent = lines[n++ % lines.length]; bub.classList.add('show');
        clearTimeout(t); t = setTimeout(() => bub.classList.remove('show'), 1800);
      });
    })();

    // Buddy 2.0: greets by time of day, reacts to colour changes, falls asleep when idle, follows you down the page as a little corner buddy
    (function () {
      const tap = el => { el.classList.remove('tap'); void el.offsetWidth; el.classList.add('tap'); setTimeout(() => el.classList.remove('tap'), 1000); };
      const b = document.getElementById('buddy'), bub = document.getElementById('buddyBubble'), wrap = document.querySelector('.foot-wrap');
      if (!b || !bub || !wrap) return;
      const svg = b.querySelector('svg');
      const nd = new Date(), nm = nd.getMonth(), nday = nd.getDate();
      if (nm === 11 || (nm === 0 && nday <= 10)) {
        const hat = document.createElementNS('http://www.w3.org/2000/svg', 'g'); hat.setAttribute('class', 'hat');
        hat.innerHTML = '<g transform="translate(6 17) scale(.85) rotate(14 60 30)"><polygon points="44,32 62,-4 80,32" fill="#FF6B8B"/><rect x="42" y="29" width="40" height="7" rx="3.5" fill="#fff"/><circle cx="62" cy="-5" r="5" fill="#fff"/><circle cx="56" cy="18" r="2.4" fill="#FFD84D"/><circle cx="66" cy="10" r="2.4" fill="#7DE3FF"/></g>';
        svg.appendChild(hat);
      }
      // little copy that peeks from the bottom-right corner
      const mini = document.createElement('div'); mini.className = 'mini';
      const mb = document.createElement('button'); mb.className = 'buddy mini-b in'; mb.type = 'button'; mb.setAttribute('aria-label', 'Little buddy: back to top');
      const csv = svg.cloneNode(true); csv.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); mb.appendChild(csv); mini.appendChild(mb);
      const mbub = document.createElement('div'); mbub.className = 'mini-bub'; mbub.setAttribute('role', 'status');
      document.body.appendChild(mini); document.body.appendChild(mbub);
      const meyes = csv.querySelector('.eyes').parentNode, mshines = csv.querySelectorAll('.shine');
      let footSeen = false, footVis = false, forced = false, tt;
      new IntersectionObserver(es => { footVis = es[0].isIntersecting; if (footVis) footSeen = true; upd(); }, { threshold: .2 }).observe(wrap);
      const say = (t, ms) => {
        const el = footVis ? bub : mbub; bub.classList.remove('show'); mbub.classList.remove('show');
        // nobody on screen to say it? then the little buddy pops up just for this line
        if (!footVis && !mini.classList.contains('on')) { forced = true; mini.classList.add('on'); }
        el.textContent = t; el.classList.add('show');
        clearTimeout(tt); tt = setTimeout(() => { el.classList.remove('show'); if (forced) { forced = false; upd(); } }, ms || 2600);
      };
      b.addEventListener('click', () => tap(b));
      // keep the mini buddy's eyes on the pointer too
      addEventListener('pointermove', e => {
        if (!mini.classList.contains('on')) return;
        const r = mb.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .55), d = Math.hypot(dx, dy) || 1, k = Math.min(5, d / 40);
        meyes.style.transform = `translate(${(dx / d * k).toFixed(2)}px, ${(Math.min(0, dy / d * k) * .8).toFixed(2)}px)`;
      }, { passive: true });
      // 3 - greeting
      const h = new Date().getHours();
      let greet = h >= 5 && h < 12 ? 'good morning!' : h >= 12 && h < 18 ? 'good afternoon!' : h >= 18 && h < 23 ? 'good evening!' : 'still awake?';
      try {
        const last = +localStorage.getItem('skrt_seen') || 0, day = 864e5;
        if (last && Date.now() - last > 3 * day) greet = 'long time no see! I missed you';
        else if (last && Date.now() - last > 2 * 36e5) greet = 'welcome back! ' + greet;
        localStorage.setItem('skrt_seen', String(Date.now()));
      } catch (e) {}
      let greeted = false;
      function upd() {
        const show = (scrollY > 600 && !footVis) || forced;
        if (show !== mini.classList.contains('on')) {
          mini.classList.toggle('on', show);
          if (show && !upd.hinted) { upd.hinted = 1; setTimeout(() => { if (mini.classList.contains('on')) say('tap me to go back up'); }, 700); }
        }
        if (footVis && !greeted) { greeted = true; setTimeout(() => say(greet, 3200), 1500); }
      }
      let raf = 0; addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; upd(); }); }, { passive: true }); upd();
      mb.addEventListener('click', () => { tap(mb); say('up we go!', 1400); scrollTo({ top: 0, behavior: 'smooth' }); });
      // 4 - reacts to the colour picker
      const colourLines = ['nice colour!', 'ooh, that suits you', 'fancy!', 'I like this one'];
      let ci = 0;
      document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.thm-sw')) setTimeout(() => say(colourLines[ci++ % colourLines.length]), 900); });
      // 5 - falls asleep when nobody touches the page, wakes up on any touch
      let last = Date.now(), asleep = false;
      const wake = () => { last = Date.now(); if (asleep) { asleep = false; b.classList.remove('sleep'); mb.classList.remove('sleep'); say('oh! hi again', 1800); } };
      ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(n => addEventListener(n, wake, { passive: true }));
      setInterval(() => {
        if (!asleep && !document.hidden && Date.now() - last > 30000) { asleep = true; b.classList.add('sleep'); mb.classList.add('sleep'); say('zZz…', 6000); }
      }, 4000);
    })();

    // Entrance + scroll-reveal: things spring in when the page opens and as you scroll down (and again going back up)
    (function () {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.querySelectorAll('[data-stagger]').forEach(g => {
        [...g.children].forEach((c, i) => {
          c.classList.add('rv');
          if (g.hasAttribute('data-pop')) c.classList.add('rv-pop');
          c.style.setProperty('--d', ((parseFloat(g.dataset.stagger) || 0) + i * 0.07).toFixed(2) + 's');
        });
      });
      const items = document.querySelectorAll('.rv');
      if (reduce || !('IntersectionObserver' in window)) { items.forEach(e => e.classList.add('show')); }
      else {
        const io = new IntersectionObserver(es => es.forEach(e => {
          // leaving below the viewport re-arms the item so it animates again when you come back
          if (e.isIntersecting) e.target.classList.add('show');
          else if (e.boundingClientRect.top > 0) e.target.classList.remove('show');
        }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
        items.forEach(e => io.observe(e));
      }
      // gentle parallax on the avatar
      if (!reduce) {
        let raf = 0;
        addEventListener('scroll', () => {
          if (raf) return;
          raf = requestAnimationFrame(() => {
            document.documentElement.style.setProperty('--py', Math.min(scrollY * 0.18, 80).toFixed(1));
            raf = 0;
          });
        }, { passive: true });
      }
    })();

    // Lines that link stage 1 -> 2 -> 3 and draw themselves while you scroll
    (function () {
      const box = document.getElementById('stages'); if (!box) return;
      const svg = document.getElementById('stageLink');
      const cards = [...box.querySelectorAll('.feature')];
      const NS = 'http://www.w3.org/2000/svg';
      const links = [];
      for (let i = 0; i < cards.length - 1; i++) {
        const mk = c => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', c); svg.appendChild(p); return p; };
        links.push({ from: cards[i], to: cards[i + 1], base: mk('lb'), prog: mk('lp'), len: 0, k: i });
      }
      function build() {
        svg.setAttribute('viewBox', `0 0 ${box.offsetWidth} ${box.offsetHeight}`);
        links.forEach(l => {
          const f = l.from, t = l.to, even = l.k % 2 === 0;
          // offset* ignores the entrance transforms, so it stays correct while cards animate in
          l.row = Math.abs(t.offsetTop - f.offsetTop) < 40;
          let d;
          if (l.row) {   // desktop: cards side by side -> short wave across the gap
            const x1 = f.offsetLeft + f.offsetWidth, x2 = t.offsetLeft, y = f.offsetTop + Math.min(52, f.offsetHeight / 2), g = x2 - x1;
            l.x1 = x1; l.x2 = x2;
            d = `M ${x1 - 2} ${y} C ${x1 + g * 0.35} ${y - 16}, ${x2 - g * 0.35} ${y + 16}, ${x2 + 2} ${y}`;
          } else {       // phone/tablet: stacked -> S-curve down the gap
            const x1 = f.offsetLeft + f.offsetWidth * (even ? 0.62 : 0.38), y1 = f.offsetTop + f.offsetHeight - 2;
            const x2 = t.offsetLeft + t.offsetWidth * (even ? 0.38 : 0.62), y2 = t.offsetTop + 2, m = (y1 + y2) / 2;
            d = `M ${x1} ${y1} C ${x1} ${m}, ${x2} ${m}, ${x2} ${y2}`;
          }
          l.base.setAttribute('d', d); l.prog.setAttribute('d', d);
          l.len = l.prog.getTotalLength(); l.prog.style.strokeDasharray = l.len;
        });
        update();
      }
      function update() {
        const top = svg.getBoundingClientRect().top, tip = innerHeight * 0.75;
        links.forEach(l => {
          const y1 = top + (l.row ? l.from.offsetTop + 60 : l.from.offsetTop + l.from.offsetHeight), y2 = top + (l.row ? l.from.offsetTop + 20 : l.to.offsetTop);
          const p = Math.max(0, Math.min(1, (tip - Math.min(y1, y2)) / Math.max(1, Math.abs(y2 - y1) || 60)));
          l.prog.style.strokeDashoffset = l.len * (1 - p);
        });
      }
      addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
      addEventListener('resize', build); addEventListener('load', build);
      if (window.ResizeObserver) new ResizeObserver(build).observe(box);
      build();
    })();

    // "word!" key: tap it and it falls off the line (with a little bounce); the name then slides to the middle. It stays that way until you tap the name.
    (function () {
      const btn = document.getElementById('wordBtn'), main = document.querySelector('.h1-main');
      if (!btn || !main) return;
      const KEY = 'skrt_fell', wait = ms => new Promise(r => setTimeout(r, ms));
      let busy = false, fell = false;
      try { fell = localStorage.getItem(KEY) === '1'; } catch (e) {}
      if (fell) main.classList.add('fell', 'done');
      const save = v => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} };
      btn.addEventListener('click', async () => {
        if (busy || main.classList.contains('fell')) return; busy = true;
        const w = btn.offsetWidth; btn.style.width = w + 'px';
        main.classList.add('falling');
        await wait(900);
        main.classList.add('fell');           // squeezes the gap so the name glides to the middle
        await wait(650);
        main.classList.add('done'); main.classList.remove('falling'); fell = true; save(true); busy = false;
      });
      main.addEventListener('click', async e => {
        if (busy || !main.classList.contains('fell') || e.target === btn) return; busy = true;
        main.classList.add('rising'); main.classList.remove('fell');
        await wait(700);
        main.classList.add('done'); main.classList.remove('rising'); btn.style.width = ''; fell = false; save(false); busy = false;
      });
    })();

    // Showcase: one shape that smoothly morphs into the next (points are resampled and eased, so it never wobbles)
    (function () {
      const box = document.getElementById('heroSlot'); if (!box) return;
      const path = document.getElementById('scPath'), clip = document.getElementById('scClipPath'), chip = document.getElementById('scChip'), txt = document.getElementById('scChipText');
      const bodies = [...box.querySelectorAll('.sc-body')], N = 240, NS = 'http://www.w3.org/2000/svg';
      const probe = document.createElementNS(NS, 'path'); document.createElementNS(NS, 'svg').appendChild(probe);
      const sample = d => {
        probe.setAttribute('d', d); const L = probe.getTotalLength(), pts = [];
        for (let i = 0; i < N; i++) { const p = probe.getPointAtLength(L * i / N); pts.push([p.x, p.y]); }
        let a = 0; for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 1) % N]; a += p[0] * q[1] - q[0] * p[1]; }
        return a < 0 ? pts.reverse() : pts;    // same winding for every shape
      };
      const shapes = bodies.map(b => sample(b.dataset.shape));
      const setD = d => { path.setAttribute('d', d); clip.setAttribute('d', d); };
      const draw = pts => setD('M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L') + 'Z');
      setD(bodies[0].dataset.shape);
      let cur = shapes[0], i = 0, busy = false, visible = true;
      const align = (from, to) => {   // rotate the target's start point so matching points are closest -> clean morph
        let best = 0, bd = Infinity;
        for (let s = 0; s < N; s += 3) { let d = 0; for (let k = 0; k < N; k += 6) { const a = from[k], b = to[(k + s) % N]; d += (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; } if (d < bd) { bd = d; best = s; } }
        return to.map((_, k) => to[(k + best) % N]);
      };
      const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      function go() {
        if (busy) return; busy = true;
        const from = cur, prev = bodies[i]; i = (i + 1) % bodies.length;
        const to = align(from, shapes[i]), next = bodies[i], t0 = performance.now(), D = 1700;
        prev.classList.remove('on'); box.dataset.tone = next.dataset.tone;
        setTimeout(() => next.classList.add('on'), 0);
        (function step(now) {
          const k = Math.min(1, (now - t0) / D), e = ease(k);
          const th = Math.PI * 2 * e, cs = Math.cos(th), sn = Math.sin(th);   // the shape makes one full turn while it morphs; the picture inside stays still
          draw(from.map((p, j) => { const x = p[0] + (to[j][0] - p[0]) * e - 50, y = p[1] + (to[j][1] - p[1]) * e - 50; return [50 + x * cs - y * sn, 50 + x * sn + y * cs]; }));
          if (k < 1) requestAnimationFrame(step); else { cur = to; busy = false; }
        })(t0);
      }
      const vid = document.getElementById('scVideo'), snd = document.getElementById('scSnd');
      const VOFF = 'M12 4 9.91 6.09 12 8.18M4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.26c-.67.51-1.42.93-2.25 1.17v2.07c1.38-.32 2.63-.95 3.68-1.81L19.73 21 21 19.73l-9-9M19 12c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.9 8.9 0 0 0 21 12c0-4.28-3-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71m-2.5 0c0-1.77-1-3.29-2.5-4.03v2.21l2.45 2.45c.05-.2.05-.42.05-.63', VON = 'M14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.84-5 6.7v2.07c4-.91 7-4.49 7-8.77s-3-7.86-7-8.77M16.5 12c0-1.77-1-3.29-2.5-4.03V16c1.5-.71 2.5-2.24 2.5-4M3 9v6h4l5 5V4L7 9z';
      chip.onclick = () => {
        vid.muted = !vid.muted; if (!vid.muted) vid.play().catch(() => {});
        txt.textContent = vid.muted ? 'Sound off' : 'Sound on'; snd.setAttribute('d', vid.muted ? VOFF : VON);
        chip.setAttribute('aria-pressed', String(!vid.muted)); chip.setAttribute('aria-label', vid.muted ? 'Turn sound on' : 'Turn sound off');
      };
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) { vid.removeAttribute('autoplay'); vid.pause(); }
      if ('IntersectionObserver' in window) new IntersectionObserver(es => {
        visible = es[0].isIntersecting;
        if (reduce) return;
        if (visible) vid.play().catch(() => {}); else vid.pause();
      }).observe(box);
      document.addEventListener('visibilitychange', () => { if (document.hidden) vid.pause(); else if (visible && !reduce) vid.play().catch(() => {}); });
      if (reduce) return;
      setInterval(() => { if (visible && !document.hidden) go(); }, 4200);
    })();
  
;
(function(){try{var s=JSON.parse(localStorage.getItem('skrt_profile')||'{}'),t=localStorage.getItem('sb-agorksddnpwhysojsmtu-auth-token'),a=document.getElementById('myPage');if(a&&t&&s.u&&/^[A-Za-z0-9_]{3,20}$/.test(s.u))a.href='profile.html?u='+encodeURIComponent(s.u)}catch(e){}})();
;

(function () {
  try {
    var now = new Date(), m = now.getMonth(), d = now.getDate();
    if (!(m === 11 || (m === 0 && d <= 10))) return;           // Dec 1 .. Jan 10
    var year = m === 11 ? now.getFullYear() + 1 : now.getFullYear();
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var NS = 'http://www.w3.org/2000/svg';
    var COOKIE = 'M36.97 18.64c.88-2.64 1.76-5.27 2.64-7.91A15.3 15.3 0 0 1 46.54 1.03a3.2 3.2 0 0 1 3.06-1.03 3.2 3.2 0 0 1 3.06 1.03 15.3 15.3 0 0 1 6.93 9.7c.88 2.64 1.76 5.27 2.64 7.91 1.3 3.9 4.1 7.12 7.76 8.96 2.5 1.25 5 2.5 7.5 3.76 3.64 1.82 6.6 4.7 8.55 8.26a3.2 3.2 0 0 1 .05 3.3 15.3 15.3 0 0 1-8 9.6l-7.5 3.75a15.3 15.3 0 0 0-7.76 8.96c-.88 2.64-1.76 5.27-2.64 7.9a15.3 15.3 0 0 1-6.93 9.7 3.2 3.2 0 0 1-3.06 1.04 3.2 3.2 0 0 1-3.06-1.04 15.3 15.3 0 0 1-6.93-9.7c-.88-2.63-1.76-5.26-2.64-7.9a15.3 15.3 0 0 0-7.76-8.96l-7.5-3.75a15.3 15.3 0 0 1-8-9.6 3.2 3.2 0 0 1 .05-3.3 15.3 15.3 0 0 1 8.55-8.26l7.5-3.76a15.3 15.3 0 0 0 7.76-8.96Z';
    var SPARK = 'M12 0C12.9 7 17 11.1 24 12 17 12.9 12.9 17 12 24 11.1 17 7 12.9 0 12 7 11.1 11.1 7 12 0Z';
    var COLS = ['#F9C74F', '#F28B82', '#81C995', '#8AB4F8', '#C58AF9', '#FFB4A2'];
    var P = [new Path2D(COOKIE), new Path2D(SPARK)], SC = [1 / 100, 1 / 24];
    function mk(cls) { var c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); return c; }
    var bg = mk('ny-bg'), top = mk('ny-top'), bx = bg.getContext('2d'), tx = top.getContext('2d'), W = 0, H = 0, dpr = 1;
    function size() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; [bg, top].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }); }
    size(); addEventListener('resize', function () { if (innerWidth !== W || Math.abs(innerHeight - H) > 160) size(); });   // ignore the phone address bar sliding in and out
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    var N = W < 700 ? 14 : 26, fall = [], burst = [];
    function spawn(y) { return { x: rnd(0, W), y: y, s: rnd(9, 20), v: rnd(16, 38), ph: rnd(0, 6.28), sw: rnd(8, 26), r: rnd(0, 6.28), vr: rnd(-1.2, 1.2), k: Math.random() < .6 ? 0 : 1, c: COLS[(Math.random() * COLS.length) | 0], a: rnd(.35, .7) }; }
    for (var i = 0; i < N; i++) fall.push(spawn(rnd(-20, H)));
    function draw(ctx, p, alpha) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = alpha; ctx.fillStyle = p.c; var k = p.s * SC[p.k]; ctx.scale(k, k); ctx.translate(p.k ? -12 : -50, p.k ? -12 : -50); ctx.fill(P[p.k]); ctx.restore(); }
    // snow: soft dots plus a few six-armed flakes, bigger ones fall faster (depth)
    var dq = matchMedia('(prefers-color-scheme: dark)'), SN = W < 700 ? 38 : 70, snow = [];
    function flake() { var z = Math.random(); return { x: rnd(0, W), y: rnd(-H, 0), z: z, r: 1.4 + z * 3.6, v: 22 + z * 46, ph: rnd(0, 6.28), sw: 6 + z * 16, ar: rnd(0, 6.28), vr: rnd(-.6, .6), star: z > .72 && Math.random() < .55 }; }
    for (var q = 0; q < SN; q++) { var f = flake(); f.y = rnd(-20, H); snow.push(f); }
    function drawSnow(ctx, dt) {
      var dark = dq.matches; ctx.fillStyle = dark ? '#ffffff' : '#9DBEF2'; ctx.strokeStyle = ctx.fillStyle; ctx.lineCap = 'round';
      for (var i = 0; i < snow.length; i++) {
        var f = snow[i]; if (!reduce) { f.y += f.v * dt; f.ph += dt * (.6 + f.z); f.x += Math.sin(f.ph) * f.sw * dt + 6 * dt; f.ar += f.vr * dt; if (f.y > H + 12 || f.x > W + 20) { snow[i] = flake(); snow[i].y = -10; continue; } }
        ctx.globalAlpha = (dark ? .35 : .5) + f.z * .45;
        if (f.star) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ar); ctx.lineWidth = 1.2 + f.z; var L = f.r * 2.1; ctx.beginPath(); for (var k = 0; k < 3; k++) { var an = k * Math.PI / 3, cx = Math.cos(an) * L, cy = Math.sin(an) * L; ctx.moveTo(-cx, -cy); ctx.lineTo(cx, cy); } ctx.stroke(); ctx.restore(); }
        else { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    }
    var last = 0, run = true;
    function tick(t) {
      if (!run) return; var dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
      bx.setTransform(1, 0, 0, 1, 0, 0); tx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, bg.width, bg.height); tx.clearRect(0, 0, top.width, top.height);
      bx.setTransform(dpr, 0, 0, dpr, 0, 0); tx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawSnow(bx, dt);
      if (!reduce) fall.forEach(function (p, i) { p.y += p.v * dt; p.ph += dt; p.x += Math.sin(p.ph) * p.sw * dt; p.r += p.vr * dt; if (p.y > H + 24) fall[i] = spawn(-20); draw(bx, p, p.a); });
      else fall.forEach(function (p) { draw(bx, p, p.a * .6); });
      for (var j = burst.length - 1; j >= 0; j--) { var b = burst[j]; b.life -= dt; if (b.life <= 0) { burst.splice(j, 1); continue; } b.vy += 520 * dt; b.vx *= (1 - 1.4 * dt); b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; draw(tx, b, Math.min(1, b.life * 1.6)); }
      requestAnimationFrame(tick);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) run = false; else if (!run) { run = true; requestAnimationFrame(tick); } });
    requestAnimationFrame(tick);
    function pop(x, y) { if (reduce) return; for (var i = 0; i < 34; i++) { var a = rnd(-Math.PI * .95, -Math.PI * .05), sp = rnd(180, 520); burst.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, s: rnd(10, 22), r: rnd(0, 6), vr: rnd(-8, 8), k: Math.random() < .55 ? 0 : 1, c: COLS[(Math.random() * COLS.length) | 0], life: rnd(1.1, 1.9) }); } }
    function svg(vb, path, fill, cls) { var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls); var p = document.createElementNS(NS, 'path'); p.setAttribute('d', path); p.setAttribute('fill', fill); s.appendChild(p); return s; }
    function bunting() {
      var old = document.querySelector('.ny-flags'); if (old) old.remove();
      var W = document.documentElement.clientWidth, sc = Math.min(1, Math.max(.5, W / 760)), n = Math.max(2, Math.round(W / (230 * sc))), sw = W / n, sag = 20 * sc, y0 = 3;
      var box = document.createElement('div'); box.className = 'ny-flags'; box.setAttribute('aria-hidden', 'true');
      var s = document.createElementNS(NS, 'svg'); s.setAttribute('width', W); s.setAttribute('height', 80); s.setAttribute('viewBox', '0 0 ' + W + ' 80');
      var d = 'M0,' + y0, flags = '', c = 0;
      for (var i = 0; i < n; i++) {
        var x0 = i * sw; d += ' Q' + (x0 + sw / 2) + ',' + (y0 + 2 * sag) + ' ' + (x0 + sw) + ',' + y0;
        var k = Math.max(3, Math.round(sw / (46 * sc)));
        for (var j = 0; j < k; j++) {
          var t = (j + .5) / k, x = x0 + sw * t, y = y0 + 4 * sag * t * (1 - t), ang = Math.atan(4 * sag * (1 - 2 * t) / sw) * 180 / Math.PI, col = COLS[c % COLS.length], tri = c % 2 === 0;
          var shape = tri ? '<path d="M-13,0 L13,0 L0,36 Z" fill="' + col + '" stroke="' + col + '" stroke-width="3" stroke-linejoin="round"/><path d="M0,0 L13,0 L0,36 Z" fill="#fff" opacity=".2"/>'
                          : '<path d="M-12,0 L12,0 L12,33 L0,24 L-12,33 Z" fill="' + col + '" stroke="' + col + '" stroke-width="3" stroke-linejoin="round"/><path d="M0,0 L12,0 L12,33 L0,24 Z" fill="#fff" opacity=".2"/>';
          flags += '<g transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ') scale(' + sc.toFixed(2) + ')"><g class="ny-sw" style="animation-duration:' + (2.6 + (c * 37 % 10) / 10 * 1.2).toFixed(2) + 's;animation-delay:-' + ((c * 53 % 30) / 10).toFixed(1) + 's">' + shape + '<circle cx="0" cy="0" r="2.6" fill="currentColor"/></g></g>';
          c++;
        }
      }
      s.innerHTML = '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/>' + flags;
      box.appendChild(s); document.body.appendChild(box);
    }
    function build() {
      var about = document.querySelector('.about'), h1 = about && about.querySelector('h1');
      if (about && h1) {
        var chip = document.createElement('button'); chip.type = 'button'; chip.className = 'ny-chip'; chip.setAttribute('aria-label', 'Happy New Year');
        chip.appendChild(svg('0 0 100 100', COOKIE, '#F9C74F', 'ny-g')); var tx2 = document.createElement('span'); chip.appendChild(tx2);
        var upd = function () {
          var ms = new Date(year, 0, 1) - new Date(), days = Math.ceil(ms / 864e5);
          tx2.textContent = ''; var b = document.createElement('b');
          if (ms <= 0) { b.textContent = 'Happy ' + year; tx2.appendChild(b); }
          else { b.textContent = year; tx2.appendChild(b); tx2.appendChild(document.createTextNode(' · ' + (ms < 36e5 ? 'in ' + Math.max(1, Math.ceil(ms / 6e4)) + ' min' : ms < 864e5 ? 'in ' + Math.ceil(ms / 36e5) + ' hours' : days + ' days to go'))); }
        }; upd(); setInterval(upd, 60000);
        chip.addEventListener('click', function () { var r = chip.getBoundingClientRect(); pop(r.left + 28, r.top + 20); pop(r.right - 30, r.top + 20); });
        about.insertBefore(chip, h1);
      }
      var st = document.querySelector('.avatar-stage');
      if (st) {
        var hat = document.createElementNS(NS, 'svg'); hat.setAttribute('viewBox', '0 0 100 120'); hat.setAttribute('class', 'ny-hat'); hat.setAttribute('aria-hidden', 'true');
        hat.innerHTML = '<path d="M50 14 L92 112 Q50 124 8 112 Z" fill="#F28B82"/><path d="M30 66 L70 66 L78 86 L22 86 Z" fill="#F9C74F"/><path d="M16 98 L84 98 L92 112 Q50 124 8 112 Z" fill="#8AB4F8"/><circle cx="50" cy="12" r="11" fill="#fff"/>';
        st.appendChild(hat);
      }
    }
    var bw = 0, bt; function bRun() { var w = document.documentElement.clientWidth; if (w !== bw) { bw = w; bunting(); } }
    window.addEventListener('resize', function () { clearTimeout(bt); bt = setTimeout(bRun, 200); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { build(); bRun(); }); else { build(); bRun(); }
  } catch (e) {}
})();

;

// Servers drifting past the "Add your server" card: two slow belts (top and bottom edge), half hidden behind the card.
(function () {
  try {
    var card = document.querySelector('.stages .feature'); if (!card) return;
    var SB = 'https://agorksddnpwhysojsmtu.supabase.co/rest/v1/discord_servers?select=code,name,icon&order=created_at.desc&limit=24';
    var KEY = 'sb_publishable_6j06PssSHe4wTsv5PXp2JA_fKVS4DKa';
    fetch(SB, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
      rows = (rows || []).filter(function (s) { return s && s.name; });
      if (rows.length < 3) return;
      var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      function chip(s) {
        var c = document.createElement('span'); c.className = 'sb-chip'; if (s.code) c.dataset.code = s.code;
        var ic = document.createElement(s.icon && /^https:\/\/cdn\.discordapp\.com\//.test(s.icon) ? 'img' : 'span'); ic.className = 'sb-ic';
        var letter = String(s.name).trim().charAt(0).toUpperCase() || '?';
        if (ic.tagName === 'IMG') { ic.alt = ''; ic.loading = 'lazy'; ic.decoding = 'async'; ic.referrerPolicy = 'no-referrer'; ic.src = s.icon; ic.addEventListener('error', function () { var f = document.createElement('span'); f.className = 'sb-ic'; f.textContent = letter; if (ic.parentNode) ic.parentNode.replaceChild(f, ic); }); } else ic.textContent = letter;
        var n = document.createElement('span'); n.className = 'sb-nm'; n.textContent = String(s.name).slice(0, 22);
        c.append(ic, n); return c;
      }
      function belt(cls, list) {
        var b = document.createElement('div'); b.className = 'sb ' + cls; b.setAttribute('aria-hidden', 'true');
        var t = document.createElement('div'); t.className = 'sb-track';
        for (var k = 0; k < 2; k++) list.forEach(function (s) { t.appendChild(chip(s)); });   // twice, so the loop has no gap
        b.appendChild(t); card.appendChild(b); return b;
      }
      var per = Math.ceil(rows.length / 3), belts = [];
      for (var r = 0; r < 3; r++) {
        var part = rows.slice(r * per, r * per + per);
        while (part.length < 6) part = part.concat(rows.slice(0, 6 - part.length));   // never a short row with big gaps
        belts.push(belt('sb-r' + (r + 1), part));
      }
      var dur = Math.max(34, per * 6);
      belts.forEach(function (b) { b.firstChild.style.animationDuration = dur + 's'; if (reduce) b.firstChild.style.animation = 'none'; });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { belts.forEach(function (b) { b.firstChild.style.animationPlayState = e.isIntersecting ? 'running' : 'paused'; }); }); }).observe(card);
      // verified / partner badges: asked from Discord once, then remembered for 12 hours
    var ROSETTE_PATH = "M23.05 12.00 L23.02 12.29 L22.92 12.57 L22.76 12.85 L22.55 13.11 L22.29 13.35 L21.99 13.58 L21.68 13.79 L21.35 13.99 L21.03 14.17 L20.72 14.34 L20.43 14.50 L20.19 14.66 L19.98 14.83 L19.82 15.00 L19.71 15.20 L19.66 15.41 L19.64 15.65 L19.67 15.91 L19.73 16.20 L19.82 16.51 L19.91 16.85 L20.02 17.21 L20.11 17.57 L20.18 17.95 L20.23 18.32 L20.24 18.67 L20.21 19.01 L20.13 19.32 L19.99 19.59 L19.81 19.81 L19.59 19.99 L19.32 20.13 L19.01 20.21 L18.67 20.24 L18.32 20.23 L17.95 20.18 L17.57 20.11 L17.21 20.02 L16.85 19.91 L16.51 19.82 L16.20 19.73 L15.91 19.67 L15.65 19.64 L15.41 19.66 L15.20 19.71 L15.00 19.82 L14.83 19.98 L14.66 20.19 L14.50 20.43 L14.34 20.72 L14.17 21.03 L13.99 21.35 L13.79 21.68 L13.58 21.99 L13.35 22.29 L13.11 22.55 L12.85 22.76 L12.57 22.92 L12.29 23.02 L12.00 23.05 L11.71 23.02 L11.43 22.92 L11.15 22.76 L10.89 22.55 L10.65 22.29 L10.42 21.99 L10.21 21.68 L10.01 21.35 L9.83 21.03 L9.66 20.72 L9.50 20.43 L9.34 20.19 L9.17 19.98 L9.00 19.82 L8.80 19.71 L8.59 19.66 L8.35 19.64 L8.09 19.67 L7.80 19.73 L7.49 19.82 L7.15 19.91 L6.79 20.02 L6.43 20.11 L6.05 20.18 L5.68 20.23 L5.33 20.24 L4.99 20.21 L4.68 20.13 L4.41 19.99 L4.19 19.81 L4.01 19.59 L3.87 19.32 L3.79 19.01 L3.76 18.67 L3.77 18.32 L3.82 17.95 L3.89 17.57 L3.98 17.21 L4.09 16.85 L4.18 16.51 L4.27 16.20 L4.33 15.91 L4.36 15.65 L4.34 15.41 L4.29 15.20 L4.18 15.00 L4.02 14.83 L3.81 14.66 L3.57 14.50 L3.28 14.34 L2.97 14.17 L2.65 13.99 L2.32 13.79 L2.01 13.58 L1.71 13.35 L1.45 13.11 L1.24 12.85 L1.08 12.57 L0.98 12.29 L0.95 12.00 L0.98 11.71 L1.08 11.43 L1.24 11.15 L1.45 10.89 L1.71 10.65 L2.01 10.42 L2.32 10.21 L2.65 10.01 L2.97 9.83 L3.28 9.66 L3.57 9.50 L3.81 9.34 L4.02 9.17 L4.18 9.00 L4.29 8.80 L4.34 8.59 L4.36 8.35 L4.33 8.09 L4.27 7.80 L4.18 7.49 L4.09 7.15 L3.98 6.79 L3.89 6.43 L3.82 6.05 L3.77 5.68 L3.76 5.33 L3.79 4.99 L3.87 4.68 L4.01 4.41 L4.19 4.19 L4.41 4.01 L4.68 3.87 L4.99 3.79 L5.33 3.76 L5.68 3.77 L6.05 3.82 L6.43 3.89 L6.79 3.98 L7.15 4.09 L7.49 4.18 L7.80 4.27 L8.09 4.33 L8.35 4.36 L8.59 4.34 L8.80 4.29 L9.00 4.18 L9.17 4.02 L9.34 3.81 L9.50 3.57 L9.66 3.28 L9.83 2.97 L10.01 2.65 L10.21 2.32 L10.42 2.01 L10.65 1.71 L10.89 1.45 L11.15 1.24 L11.43 1.08 L11.71 0.98 L12.00 0.95 L12.29 0.98 L12.57 1.08 L12.85 1.24 L13.11 1.45 L13.35 1.71 L13.58 2.01 L13.79 2.32 L13.99 2.65 L14.17 2.97 L14.34 3.28 L14.50 3.57 L14.66 3.81 L14.83 4.02 L15.00 4.18 L15.20 4.29 L15.41 4.34 L15.65 4.36 L15.91 4.33 L16.20 4.27 L16.51 4.18 L16.85 4.09 L17.21 3.98 L17.57 3.89 L17.95 3.82 L18.32 3.77 L18.67 3.76 L19.01 3.79 L19.32 3.87 L19.59 4.01 L19.81 4.19 L19.99 4.41 L20.13 4.68 L20.21 4.99 L20.24 5.33 L20.23 5.68 L20.18 6.05 L20.11 6.43 L20.02 6.79 L19.91 7.15 L19.82 7.49 L19.73 7.80 L19.67 8.09 L19.64 8.35 L19.66 8.59 L19.71 8.80 L19.82 9.00 L19.98 9.17 L20.19 9.34 L20.43 9.50 L20.72 9.66 L21.03 9.83 L21.35 10.01 L21.68 10.21 L21.99 10.42 L22.29 10.65 L22.55 10.89 L22.76 11.15 L22.92 11.43 L23.02 11.71Z";
    var CHECK_GLYPH = '<path d="M7.7 12.4l3 3 5.7-6.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
    var PARTNER_GLYPH = '<path d="M7.1 13.6c1.4 2.2 4.2 2.4 5.7.5l3.1-3.9M8.7 10.3l2.3 2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
      function addBadge(code, partner) {
        document.querySelectorAll('.sb-chip[data-code="' + code + '"]').forEach(function (ch) {
          if (ch.querySelector('.sb-badge')) return;
          var w = document.createElement('span'); w.className = 'sb-badge';
          w.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ROSETTE_PATH + '" fill="#5865F2"/>' + (partner ? PARTNER_GLYPH : CHECK_GLYPH) + '</svg>';
          ch.appendChild(w);
        });
      }
      var CK = 'skrt_sbadge', store = {};
      try { var sv = JSON.parse(localStorage.getItem(CK) || 'null'); if (sv && Date.now() - sv.t < 432e5) store = sv.d || {}; } catch (e) {}
      var codes = rows.map(function (s) { return s.code; }).filter(function (c) { return c && /^[A-Za-z0-9-]{2,32}$/.test(c); }).filter(function (c, k, arr) { return arr.indexOf(c) === k; });
      codes.forEach(function (c) { if (store[c]) addBadge(c, store[c] === 2); });
      var todo = codes.filter(function (c) { return !(c in store); }), active = 0;
      function next() {
        while (active < 3 && todo.length) {
          (function (c) {
            active++;
            fetch('https://discord.com/api/v10/invites/' + encodeURIComponent(c)).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
              var f = (d && d.guild && d.guild.features) || [];
              store[c] = f.indexOf('PARTNERED') > -1 ? 2 : f.indexOf('VERIFIED') > -1 ? 1 : 0;
              if (store[c]) addBadge(c, store[c] === 2);
            }).catch(function () {}).then(function () {
              active--; if (!todo.length && !active) { try { localStorage.setItem(CK, JSON.stringify({ t: Date.now(), d: store })); } catch (e) {} } else next();
            });
          })(todo.shift());
        }
      }
      next();
      if (getComputedStyle(belts[0]).position !== 'absolute') { belts.forEach(function (x) { x.remove(); }); return; }   // stylesheet not loaded yet: show nothing rather than a mess
      var dur = Math.max(30, rows.length * 4);
      belts.forEach(function (b) { b.firstChild.style.animationDuration = dur + 's'; if (reduce) b.firstChild.style.animation = 'none'; });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { belts.forEach(function (b) { b.firstChild.style.animationPlayState = e.isIntersecting ? 'running' : 'paused'; }); }); }).observe(card);
    }).catch(function () {});
  } catch (e) {}
})();

;

(function(){
  var KEY='skrt_ann1',ls=null;
  try{ if(localStorage.getItem(KEY)) return; }catch(e){}
  var $=function(i){return document.getElementById(i)};
  var ov=$('ann'),v=$('annV'),P=$('annP'),K=$('annK'),F=$('annF'),H=$('annH'),S=$('annS');
  if(!ov||!v) return;
  var HOLD=900,t0=0,raf=0,prog=0,done=false,hintT=0;
  function mark(){try{localStorage.setItem(KEY,'1')}catch(e){}}
  function close(){
    if(done) return; done=true; mark(); cancelAnimationFrame(raf);
    try{v.pause()}catch(e){}
    ov.classList.remove('in'); document.documentElement.style.overflow='';
    setTimeout(function(){ov.classList.remove('show');v.removeAttribute('src');v.load()},380);
  }
  function open(){
    ov.classList.add('show'); document.documentElement.style.overflow='hidden';
    v.src='media/announce-intro.mp4'; v.muted=true;
    requestAnimationFrame(function(){requestAnimationFrame(function(){ov.classList.add('in')})});
    var p=v.play(); if(p&&p.catch)p.catch(function(){});
  }
  // progress bar
  v.addEventListener('timeupdate',function(){ if(v.duration) P.style.width=(v.currentTime/v.duration*100)+'%' });
  v.addEventListener('ended',close);
  v.addEventListener('error',function(){ if(v.getAttribute('src')) close() });
  // sound toggle (tap video or button)
  function snd(){ v.muted=!v.muted; $('annSW').style.display=v.muted?'none':''; $('annSX').style.display=v.muted?'':'none'; if(v.paused){var p=v.play();if(p&&p.catch)p.catch(function(){})} }
  $('annSX').style.display=''; $('annSW').style.display='none';
  S.addEventListener('click',snd); v.addEventListener('click',snd);
  // hold to skip
  function frame(now){
    var q=Math.min(1,(now-t0)/HOLD); F.style.transform='scaleX('+q+')';
    if(q>=1){ if(navigator.vibrate)try{navigator.vibrate(20)}catch(e){}; close(); return; }
    raf=requestAnimationFrame(frame);
  }
  function down(e){ if(done)return; e.preventDefault(); K.classList.add('hold'); t0=performance.now(); cancelAnimationFrame(raf); F.style.transition='none'; raf=requestAnimationFrame(frame); }
  function up(){
    if(done)return; K.classList.remove('hold'); cancelAnimationFrame(raf);
    F.style.transition='transform .25s ease'; F.style.transform='scaleX(0)';
    H.classList.add('on'); clearTimeout(hintT); hintT=setTimeout(function(){H.classList.remove('on')},1800);
  }
  K.addEventListener('pointerdown',down);
  ['pointerup','pointercancel','pointerleave'].forEach(function(n){K.addEventListener(n,up)});
  K.addEventListener('keydown',function(e){ if((e.key===' '||e.key==='Enter')&&!e.repeat) down(e) });
  K.addEventListener('keyup',function(e){ if(e.key===' '||e.key==='Enter') up() });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&ov.classList.contains('show')){H.classList.add('on');clearTimeout(hintT);hintT=setTimeout(function(){H.classList.remove('on')},1800)} });
  // show shortly after page is ready
  function go(){ setTimeout(open,900) }
  if(document.readyState==='complete') go(); else window.addEventListener('load',go);
})();
