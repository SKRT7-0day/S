(function(){var i=document.querySelector('.js-avatar'),c='';try{c=localStorage.getItem('skrt_av')||''}catch(e){}if(/^https:\/\/cdn\.discordapp\.com\//.test(c)){i.src=c}else{i.style.opacity='0';i.style.transition='opacity .4s';setTimeout(function(){i.style.opacity=''},3500)}})();
;

    (function () {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

      // live avatar from Discord (Lanyard), same as the home page
      (async () => {
        try {
          const r = await fetch('https://api.lanyard.rest/v1/users/1217944125555474565'); if (!r.ok) return;
          const j = await r.json(); const u = j.success && j.data.discord_user;
          if (u && u.avatar) { const url = `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${u.avatar.startsWith('a_') ? 'gif' : 'png'}?size=512`;
            try { localStorage.setItem('skrt_av', url); } catch (e) {} document.querySelectorAll('.js-avatar').forEach(i => { if (i.src !== url) { i.onload = () => { i.style.opacity = ''; }; i.src = url; } else i.style.opacity = ''; }); }
        } catch (e) {}
      })();

      // reveal on scroll
      const items = document.querySelectorAll('.rv, .tags');
      if (reduce || !('IntersectionObserver' in window)) items.forEach(e => e.classList.add('show'));
      else {
        const io = new IntersectionObserver(es => es.forEach(e => {
          if (e.isIntersecting) e.target.classList.add('show');
          else if (e.boundingClientRect.top > 0) e.target.classList.remove('show');
        }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
        items.forEach(e => io.observe(e));
      }

      // interests: a random one pops every couple of seconds
      const tags = [...document.querySelectorAll('#tags li')];
      if (!reduce && tags.length) {
        let k = 0;
        setInterval(() => { tags.forEach(t => t.classList.remove('pop')); tags[k++ % tags.length].classList.add('pop'); }, 1600);
      }

      // live age counter
      const BIRTH = new Date('2006-12-21T08:00:00'), YEAR = 1000 * 60 * 60 * 24 * 365.2425;
      const el = document.getElementById('ageCounter'); let last = 0;
      const fmt = () => ((Date.now() - BIRTH.getTime()) / YEAR).toFixed(9);
      el.textContent = fmt();
      if (!reduce) (function tick(t) { if (t - last > 50) { el.textContent = fmt(); last = t; } requestAnimationFrame(tick); })(0);

      // scroll-follow wavy line
      const svg = document.getElementById('wave'), base = document.getElementById('waveBase'), prog = document.getElementById('waveProg');
      const endEl = document.getElementById('closing');
      let len = 0, y0 = 0, y1 = 0;
      function build() {
        const w = document.documentElement.clientWidth, h = document.body.offsetHeight, page = document.querySelector('.page');
        const gx = page.getBoundingClientRect().left + parseFloat(getComputedStyle(page).paddingLeft);
        const sw = gx < 30 ? 3.5 : 5, cx = gx / 2, amp = Math.max(2, Math.min(36, gx / 2 - sw / 2 - 3)), step = gx < 30 ? 150 : 300;
        y0 = Math.min(200, h * .15); y1 = Math.max(y0 + 200, endEl.getBoundingClientRect().top + scrollY + 40);
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`); base.style.strokeWidth = prog.style.strokeWidth = sw;
        let d = `M ${cx} ${y0}`, y = y0, px = cx, k = 0;
        while (y < y1 - 1) { const ny = Math.min(y + step, y1), mid = (y + ny) / 2, nx = cx + (k % 2 === 0 ? amp : -amp);
          d += ` C ${px} ${mid}, ${nx} ${mid}, ${nx} ${ny}`; y = ny; px = nx; k++; }
        base.setAttribute('d', d); prog.setAttribute('d', d); len = prog.getTotalLength(); prog.style.strokeDasharray = len; update();
      }
      function update() {
        const sh = document.documentElement.scrollHeight, max = Math.max(1, sh - innerHeight);
        const s = (sh - innerHeight) <= 2 ? 1 : Math.min(1, scrollY / max), tip = scrollY + innerHeight * (.6 + .4 * s);
        prog.style.strokeDashoffset = len * (1 - Math.max(0, Math.min(1, (tip - y0) / (y1 - y0))));
      }
      let tk = false; addEventListener('scroll', () => { if (tk) return; tk = true; requestAnimationFrame(() => { update(); tk = false; }); }, { passive: true });
      addEventListener('resize', build); addEventListener('load', build);
      if (window.ResizeObserver) new ResizeObserver(build).observe(document.body);
      build();
    })();
  