/* On The Rocks – Christmas & New Year look (2026–27).
   Christmas things (lights, ice-cube trees, baubles, Santa, 'Happy Holidays' band) show until 00:00 on 26 Dec;
   from 26 Dec to 31 Dec the New Year look stays (countdown, gold accents, gold sparkles, New Year band).
   Turns itself on from 1 Dec 2026 and off at midnight going into 1 Jan 2027 (India time): from New Year's Day
   the site looks exactly as it did before. Nothing to remove by hand.
   Adds: countdown banner on top of every page, twinkling Christmas lights under the header, gold accents,
   a gentle gold snowfall on the first screen, an ice-cube Christmas tree (home band, Shop heading, footer),
   two baubles hanging over the home photo, a "Christmas & New Year" tag and a season's greeting in the footer.
   Preview another moment: add ?festive_at=2026-12-31T20:00 to any page address. */
(function () {
  var IST = '+05:30';
  var START = Date.parse('2026-12-01T00:00:00' + IST);
  var NYE = Date.parse('2026-12-31T00:00:00' + IST);
  var NEWYEAR = Date.parse('2027-01-01T00:00:00' + IST);
  var END = NEWYEAR;   // back to the normal site at 00:00 on 1 January
  var XMAS_END = Date.parse('2026-12-26T00:00:00' + IST);   // Christmas things (lights, trees, baubles, Santa) go away; New Year look stays
  var isXmas = function () { return now() < XMAS_END; };

  var now = function () { return Date.now() + (window.__festShift || 0); };
  try {
    var q = new URLSearchParams(location.search).get('festive_at');
    if (q) { var t = Date.parse(/[zZ]|[+-]\d\d:\d\d$/.test(q) ? q : q + IST); if (!isNaN(t)) window.__festShift = t - Date.now(); }
  } catch (e) {}
  if (now() < START || now() >= END) return;

  var root = document.documentElement;
  root.classList.add('festive');

  /* ---------- styles ---------- */
  var css = [
    ':root{--gold:#C9A24D;--gold-hi:#E6C878}',
    /* banner */
    '.fest{background:var(--k,#000);color:#fff;font:600 13px/1.35 var(--f,system-ui,sans-serif);letter-spacing:.01em;position:relative;z-index:51;border-bottom:2px solid var(--gold)}',
    '.fest-in{max-width:1240px;margin:0 auto;padding:9px 48px 9px 20px;display:flex;align-items:center;justify-content:center;gap:10px 16px;flex-wrap:wrap;text-align:center;min-height:40px;box-sizing:border-box}',
    '.fest-spark{color:var(--gold-hi);font-size:14px;line-height:1}',
    '.fest-msg b{font-weight:800}',
    '.fest-cd{display:inline-flex;gap:6px;font-variant-numeric:tabular-nums;color:var(--gold-hi);font-weight:800;white-space:nowrap}',
    '.fest-cd span{display:inline-flex;align-items:baseline;gap:1px}',
    '.fest-cd small{font-size:10px;font-weight:700;opacity:.85;margin-left:1px}',
    '.fest-go{color:#fff;font-weight:800;text-transform:uppercase;letter-spacing:.08em;font-size:11px;text-decoration:none;border:1px solid var(--gold);padding:5px 10px;white-space:nowrap}',
    '.fest-go:hover,.fest-go:focus-visible{background:var(--gold);color:#000}',
    '.fest-x{position:absolute;right:10px;top:50%;transform:translateY(-50%);width:30px;height:30px;border:0;background:none;color:#fff;font-size:20px;line-height:1;cursor:pointer;opacity:.75}',
    '.fest-x:hover,.fest-x:focus-visible{opacity:1}',
    '.fest-sp{display:block}',
    '@media(max-width:640px){.fest-in{padding:8px 42px 8px 12px;gap:6px 10px;font-size:12px}.fest-msg .fest-long{display:none}.fest-go{padding:4px 8px}}',
    '@media(min-width:641px){.fest-msg .fest-short{display:none}}',
    /* gold accents across the site */
    'html.festive nav{border-bottom-color:var(--gold)}',
    'html.festive .top{border-bottom-color:var(--gold)!important}',
    'html.festive .btn:not(.o){box-shadow:inset 0 -3px 0 var(--gold)}',
    'html.festive .btn.o:hover{border-color:var(--gold)}',
    'html.festive #mbar{box-shadow:0 0 0 2px var(--gold),0 12px 30px rgba(0,0,0,.28)!important}',
    'html.festive footer{border-top:3px solid var(--gold)}',
    'html.festive ::selection{background:var(--gold);color:#000}',
    /* home photo tag */
    '.heropic{position:relative}',
    '.fest-tag{position:absolute;left:0;bottom:22px;background:var(--k,#000);color:#fff;font:800 11px/1 var(--f,system-ui,sans-serif);letter-spacing:.12em;text-transform:uppercase;padding:10px 14px 10px 12px;border-left:4px solid var(--gold);pointer-events:none}',
    '.fest-tag i{font-style:normal;color:var(--gold-hi);margin-right:7px}',
    /* footer greeting */
    '.fest-greet{color:var(--gold-hi);font-weight:700;letter-spacing:.02em;margin:0 0 22px}',
    /* snow */
    /* ---------- Christmas decorations ---------- */
    ':root{--xred:#B3122E;--xgreen:#1F6F4A;--xwarm:#FFE7A3}',
    '.fest-lights{position:absolute;left:0;right:0;top:100%;height:24px;pointer-events:none;z-index:2;overflow:visible}',
    '.fest-lights svg{display:block;width:100%;height:24px;overflow:visible}',
    '.fest-lights .glow{animation:festTw 2.6s ease-in-out infinite}',
    '@keyframes festTw{0%,100%{opacity:.95}50%{opacity:.25}}',
    'html.festive .top{position:sticky}',
    /* hanging baubles on the home photo */
    '.fest-baubles{position:absolute;top:0;right:26px;display:flex;gap:18px;align-items:flex-start;pointer-events:none;z-index:2}',
    '.fest-bb{display:flex;flex-direction:column;align-items:center;transform-origin:50% 0;animation:festSw 4.2s ease-in-out infinite}',
    '.fest-bb:nth-child(2){animation-duration:5.1s;animation-delay:-1.3s}',
    '.fest-bb i{display:block;width:1.5px;background:var(--gold)}',
    '.fest-bb b{display:block;width:9px;height:6px;background:linear-gradient(#e9d39a,#a8822f);border-radius:2px 2px 1px 1px}',
    '.fest-bb u{display:block;border-radius:50%;margin-top:-1px;box-shadow:0 6px 14px rgba(0,0,0,.35)}',
    '@keyframes festSw{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}',
    /* home band */
    'section.fest-band{padding:0!important;margin:0!important;min-height:0!important}',
    '.fest-band{background:var(--k,#000);color:#fff;position:relative;overflow:hidden;border-top:2px solid var(--gold);border-bottom:2px solid var(--gold)}',
    '.fest-band .fb-in{max-width:1240px;margin:0 auto;padding:46px 24px 40px;display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(24px,5vw,64px);align-items:center}',
    '.fest-band .fb-tree{width:clamp(130px,16vw,190px)}',
    '.fest-band h2{font:900 clamp(28px,3.6vw,46px)/1.02 var(--f,system-ui,sans-serif);text-transform:uppercase;letter-spacing:-.01em;margin:0 0 14px;color:#fff;white-space:normal!important}',
    '.fest-band h2 span{color:var(--gold-hi);display:block}',
    '.fest-band p{color:#cfcfcf;max-width:54ch;margin:0 0 22px;font-size:16px;line-height:1.6}',
    '.fest-band p b{color:#fff}',
    '.fest-band .fb-acts{display:flex;gap:12px;flex-wrap:wrap}',
    '.fest-band .fb-acts a{display:inline-flex;align-items:center;justify-content:center;height:48px;padding:0 22px;font:800 13px var(--f,system-ui,sans-serif);letter-spacing:.08em;text-transform:uppercase;text-decoration:none;border:2px solid var(--gold)}',
    '.fest-band .fb-acts a.p{background:var(--gold);color:#000}',
    '.fest-band .fb-acts a.p:hover{background:var(--gold-hi)}',
    '.fest-band .fb-acts a.s{color:#fff}',
    '.fest-band .fb-acts a.s:hover{background:#fff;color:#000;border-color:#fff}',
    '@media(max-width:640px){.fest-band .fb-in{grid-template-columns:1fr;justify-items:center;text-align:center;padding:38px 20px 34px}.fest-band p{margin-left:auto;margin-right:auto}.fest-band .fb-acts{justify-content:center}.fest-band .fb-tree{width:140px}}',
    /* small trees */
    '.fest-shoptree{display:inline-block;width:.78em;margin-left:.22em;vertical-align:-.06em;pointer-events:none}',
    '.fest-shoptree svg{display:block;width:100%;height:auto}',
    '@media(max-width:900px){html.festive .shop .head{padding-top:18px}}',
    '.fest-greet{display:flex;align-items:center;gap:12px}',
    '.fest-greet svg{width:30px;flex:none}',
    '@media(prefers-reduced-motion:reduce){.fest-lights .glow,.fest-bb{animation:none}}',
    /* New Year band art (after Christmas) */
    '.fest-band .fb-yr{font:900 clamp(64px,9vw,120px)/.9 var(--f,system-ui,sans-serif);letter-spacing:-.04em;color:transparent;-webkit-text-stroke:2px var(--gold);text-stroke:2px var(--gold)}',
    /* Santa */
    '.fest-santa{position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:54;width:104px;transition:bottom .3s,opacity .3s,transform .3s}',
    '.fest-santa .fs-a{display:block;text-decoration:none;color:inherit}',
    '.fest-santa .fs-fig{position:relative;display:block;width:104px;height:134px;animation:festBob 3.4s ease-in-out infinite;filter:drop-shadow(0 8px 14px rgba(0,0,0,.28))}',
    '.fest-santa .fs-svg{position:absolute;inset:0;width:100%;height:100%}',
    '.fest-santa .fs-back,.fest-santa .fs-pack{position:absolute;left:32px;top:79px;width:40px;height:auto;transform:rotate(-6deg)}',
    '.fest-santa .fs-back{filter:brightness(0) invert(1);opacity:.96}',
    '.fest-santa .fs-m{position:absolute;width:12px;height:12px;border-radius:50%;background:#2a2a2a;box-shadow:inset 0 -2px 0 rgba(255,255,255,.15)}',
    '.fest-santa .fs-m.l{left:27px;top:96px}.fest-santa .fs-m.r{left:66px;top:94px}',
    '.fest-santa .fs-bub{position:absolute;right:4px;bottom:calc(100% + 10px);width:max-content;background:#fff;color:#000;border:2px solid #000;font:800 12px/1.25 var(--f,system-ui,sans-serif);padding:8px 11px;opacity:0;transform:translateY(6px) scale(.96);transform-origin:85% 100%;transition:opacity .25s,transform .25s;pointer-events:none}',
    '.fest-santa .fs-bub:after{content:"";position:absolute;right:30px;bottom:-9px;border:8px solid transparent;border-top-color:#000;border-bottom:0}',
    '.fest-santa.hi .fs-bub,.fest-santa .fs-a:hover .fs-bub,.fest-santa .fs-a:focus-visible .fs-bub{opacity:1;transform:none}',
    '.fest-santa .fs-a:focus-visible{outline:3px solid var(--gold);outline-offset:4px}',
    '.fest-santa .fs-x{position:absolute;left:-8px;top:22px;width:24px;height:24px;border-radius:50%;border:0;background:#000;color:#fff;font:700 15px/24px var(--f,system-ui,sans-serif);text-align:center;cursor:pointer;opacity:.8;padding:0}',
    '.fest-santa .fs-x:hover,.fest-santa .fs-x:focus-visible{opacity:1}',
    'body.open .fest-santa{opacity:0;pointer-events:none;transform:translateY(20px)}',
    '@keyframes festBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}',
    '@media(max-width:700px){.fest-santa{width:80px;right:max(8px,env(safe-area-inset-right,0px))}.fest-santa .fs-fig{width:80px;height:103px}.fest-santa .fs-back,.fest-santa .fs-pack{left:24.6px;top:60.8px;width:30.8px}.fest-santa .fs-m{width:10px;height:10px}.fest-santa .fs-m.l{left:20px;top:74px}.fest-santa .fs-m.r{left:51px;top:72px}.fest-santa .fs-bub{right:0;font-size:11px}.fest-santa .fs-x{left:-10px;top:12px}body.hasbar .fest-santa{bottom:calc(84px + env(safe-area-inset-bottom,0px))}}',
    '@media(prefers-reduced-motion:reduce){.fest-santa .fs-fig{animation:none}}',
    '.fest-snow{position:absolute;left:0;top:0;width:100%;pointer-events:none;z-index:45}',
    '@media(prefers-reduced-motion:reduce){.fest-snow{display:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'festive-css'; st.textContent = css;
  document.head.appendChild(st);

  // switch the whole festive look off (used at midnight going into 1 January if a page is left open)
  function offAll() {
    window.__festOff = true;
    root.classList.remove('festive');
    ['.fest', '.fest-sp', '.fest-tag', '.fest-greet', '.fest-snow', '.fest-deco', '#festive-css'].forEach(function (q) {
      document.querySelectorAll(q).forEach(function (el) { el.remove(); });
    });
  }
  // at 00:00 on 26 Dec, take down the Christmas-only things on pages left open
  function xmasOff() {
    document.querySelectorAll('.fest-xmas').forEach(function (el) { el.remove(); });
    var g = document.querySelector('.fest-greet'); if (g) { var sv = g.querySelector('svg'); if (sv) sv.remove(); g.textContent = NY_GREET; }
    var b = document.querySelector('.fest-band'); if (b) b.remove();
    var t = document.querySelector('.fest-tag'); if (t) t.innerHTML = '<i>✦</i>New Year\u2019s Eve';
  }
  var NY_GREET = 'Wishing you a happy New Year from On The Rocks.';

  var SANTA_SVG = '<svg class="fs-svg" viewBox="0 0 132 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<defs><linearGradient id="fsR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d22b3f"/><stop offset="1" stop-color="#9c0f25"/></linearGradient>' +
    '<linearGradient id="fsH" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e03247"/><stop offset="1" stop-color="#a3102a"/></linearGradient></defs>' +
    '<path d="M18 170 C18 128 34 106 66 104 C98 106 114 128 114 170 Z" fill="url(#fsR)"/>' +
    '<path d="M60 104 L72 104 L72 170 L60 170Z" fill="#fff"/>' +
    '<rect x="18" y="150" width="96" height="10" fill="#1b1b1b"/>' +
    '<path d="M32 50 C34 24 56 10 80 13 C98 16 109 28 112 42 L101 50 Z" fill="url(#fsH)"/>' +
    '<circle cx="111" cy="46" r="8" fill="#fff"/>' +
    '<ellipse cx="66" cy="66" rx="25" ry="23" fill="#F2C9A5"/>' +
    '<circle cx="56" cy="62" r="2.6" fill="#2a1d14"/><circle cx="76" cy="62" r="2.6" fill="#2a1d14"/>' +
    '<path d="M51 55 Q56 51 61 55" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M71 55 Q76 51 81 55" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<circle cx="50" cy="70" r="5" fill="#f19a9a" opacity=".6"/><circle cx="82" cy="70" r="5" fill="#f19a9a" opacity=".6"/>' +
    '<path d="M38 66 C38 92 50 112 66 114 C82 112 94 92 94 66 C90 76 82 80 76 78 C72 82 60 82 56 78 C50 80 42 76 38 66 Z" fill="#fff"/>' +
    '<path d="M44 86 C48 96 56 104 66 106 C76 104 84 96 88 86" stroke="#e6e6e6" stroke-width="2" fill="none"/>' +
    '<path d="M66 74 C60 68 50 70 48 77 C54 80 62 79 66 76 C70 79 78 80 84 77 C82 70 72 68 66 74Z" fill="#fff" stroke="#e2e2e2" stroke-width="1"/>' +
    '<ellipse cx="66" cy="70" rx="5" ry="4.2" fill="#e89a86"/>' +
    '<rect x="32" y="44" width="70" height="13" rx="6.5" fill="#fff"/>' +
    '<path d="M24 128 C30 116 40 112 48 116 L44 132 C38 132 30 134 24 128Z" fill="url(#fsR)"/>' +
    '<path d="M108 128 C102 116 92 112 84 116 L88 132 C94 132 102 134 108 128Z" fill="url(#fsR)"/>' +
    '</svg>';
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    var path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
    if (/^\/(admin|map-check)/.test(path)) return;
    var xmasDone = !isXmas();
    var watch = setInterval(function () {
      if (now() >= END) { clearInterval(watch); offAll(); return; }
      if (!xmasDone && !isXmas()) { xmasDone = true; xmasOff(); }
    }, 30000);

    /* ---------- banner ---------- */
    var hidden = false;
    try { hidden = sessionStorage.getItem('otr_fest_x') === '1'; } catch (e) {}
    var banner, spacer, nav = document.querySelector('body > nav');
    if (!hidden) {
      banner = document.createElement('div');
      banner.className = 'fest';
      banner.setAttribute('role', 'region');
      banner.setAttribute('aria-label', 'New Year announcement');
      var onShop = path === '/shop';
      banner.innerHTML = '<div class="fest-in"><span class="fest-spark" aria-hidden="true">✦</span>' +
        '<span class="fest-msg"></span><span class="fest-cd" aria-live="off"></span>' +
        (onShop ? '' : '<a class="fest-go" href="/shop">Shop now</a>') +
        '<button class="fest-x" type="button" aria-label="Hide this banner">×</button></div>';
      if (nav) {
        // main pages: the header is fixed, so the banner goes inside it and a spacer keeps the page from sliding under it
        nav.insertBefore(banner, nav.firstChild);
        spacer = document.createElement('div'); spacer.className = 'fest-sp'; spacer.setAttribute('aria-hidden', 'true');
        document.body.insertBefore(spacer, document.body.firstChild);
      } else {
        document.body.insertBefore(banner, document.body.firstChild);
      }
      var fit = function () { if (spacer) spacer.style.height = banner.offsetHeight + 'px'; };
      var msg = banner.querySelector('.fest-msg'), cd = banner.querySelector('.fest-cd');
      var two = function (n) { return (n < 10 ? '0' : '') + n; };
      var tick = function () {
        var t = now();
        if (t >= END) { clearInterval(timer); offAll(); return; }
        if (t < NYE) {
          msg.innerHTML = '<span class="fest-long"><b>New Year\u2019s Eve:</b> book your party ice now. Slots are filling up.</span>' +
                          '<span class="fest-short"><b>New Year\u2019s Eve:</b> book your party ice now.</span>';
          var s = Math.max(0, Math.floor((NYE - t) / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
          cd.innerHTML = (d ? '<span>' + d + '<small>d</small></span>' : '') + '<span>' + two(h) + '<small>h</small></span><span>' + two(m) + '<small>m</small></span>';
          cd.setAttribute('aria-label', d + ' days ' + h + ' hours ' + m + ' minutes to New Year\u2019s Eve');
          cd.hidden = false;
        } else {
          msg.innerHTML = '<b>It\u2019s New Year\u2019s Eve!</b> <span class="fest-long">Party ice delivered across Guwahati today.</span><span class="fest-short">Party ice, delivered today.</span>';
          cd.hidden = true;
        }
        fit();
      };
      tick();
      var timer = setInterval(tick, 20000);
      window.addEventListener('resize', fit);
      banner.querySelector('.fest-x').addEventListener('click', function () {
        clearInterval(timer); banner.remove(); if (spacer) spacer.remove();
        try { sessionStorage.setItem('otr_fest_x', '1'); } catch (e) {}
      });
    }

    /* ---------- photo tag on the home page ---------- */
    var hp = document.querySelector('.heropic');
    if (hp && !hp.querySelector('.fest-tag')) {
      var tag = document.createElement('div'); tag.className = 'fest-tag'; tag.setAttribute('aria-hidden', 'true');
      tag.innerHTML = isXmas() ? '<i>✦</i>Christmas &amp; New Year' : '<i>✦</i>New Year\u2019s Eve';
      hp.appendChild(tag);
    }

    /* ---------- season's greeting in the footer ---------- */
    var foot = document.querySelector('footer .wrap') || document.querySelector('footer');
    if (foot && !foot.querySelector('.fest-greet')) {
      var g = document.createElement('p'); g.className = 'fest-greet';
      g.textContent = isXmas() ? 'Happy holidays from On The Rocks.' : NY_GREET;
      foot.insertBefore(g, foot.firstChild);
    }

    /* ---------- Christmas decorations ---------- */
    var deco = function (el, xmas) { el.classList.add('fest-deco'); if (xmas !== false) el.classList.add('fest-xmas'); return el; };
    var XM = isXmas();

    // A Christmas tree built from clear ice cubes, with a gold star and baubles (original artwork).
    function iceTree() {
      var c = 22, g = 3, rows = [1, 2, 3, 4, 5], w = 5 * c + 4 * g, out = [], tilt = [-5, 4, -3, 6, -2, 3, -6, 2, 5, -4, 3, -3, 4, -5, 2];
      var k = 0, baubles = [[2, 1, 'r'], [3, 2, 'g'], [4, 0, 'gr'], [4, 4, 'r'], [3, 0, 'g'], [1, 1, 'gr']];
      rows.forEach(function (n, r) {
        var y = 26 + r * (c + g), x0 = (w - (n * c + (n - 1) * g)) / 2;
        for (var i = 0; i < n; i++) {
          var x = x0 + i * (c + g), t = tilt[k++ % tilt.length];
          out.push('<g transform="rotate(' + t + ' ' + (x + c / 2) + ' ' + (y + c / 2) + ')">' +
            '<rect x="' + x + '" y="' + y + '" width="' + c + '" height="' + c + '" rx="3" fill="url(#ftIce)" stroke="#BFD6E2" stroke-width="1"/>' +
            '<path d="M' + (x + 4) + ' ' + (y + 9) + 'L' + (x + 9) + ' ' + (y + 4) + '" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".85"/></g>');
        }
      });
      baubles.forEach(function (b) {
        var r = b[0], i = b[1], n = rows[r], x0 = (w - (n * c + (n - 1) * g)) / 2;
        if (i >= n) return;
        var cx = x0 + i * (c + g) + c - 2, cy = 26 + r * (c + g) + c - 1;
        var col = b[2] === 'r' ? '#B3122E' : b[2] === 'g' ? '#C9A24D' : '#1F6F4A';
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="4.2" fill="' + col + '" stroke="#000" stroke-opacity=".25" stroke-width=".6"/><circle cx="' + (cx - 1.4) + '" cy="' + (cy - 1.4) + '" r="1.1" fill="#fff" opacity=".7"/>');
      });
      var trunkY = 26 + 5 * (c + g);
      var star = function (cx, cy, R) { var p = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * .45 : R; p.push((cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1)); } return p.join(' '); };
      return '<svg viewBox="-4 0 ' + (w + 8) + ' ' + (trunkY + 18) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Christmas tree made of ice cubes">' +
        '<defs><linearGradient id="ftIce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4FBFF" stop-opacity=".95"/><stop offset=".55" stop-color="#D3E8F2" stop-opacity=".8"/><stop offset="1" stop-color="#A9C9D8" stop-opacity=".85"/></linearGradient></defs>' +
        '<polygon points="' + star(w / 2, 13, 12) + '" fill="#C9A24D" stroke="#E6C878" stroke-width="1"/>' +
        out.join('') +
        '<rect x="' + (w / 2 - 9) + '" y="' + (trunkY + 1) + '" width="18" height="14" rx="2" fill="#5A3B22"/></svg>';
    }

    // Twinkling string lights hanging under the header.
    function lights(el) {
      var draw = function () {
        var W = el.clientWidth || window.innerWidth, step = W < 640 ? 34 : 44, sag = 9, span = step * 2;
        var cols = ['#E6C878', '#B3122E', '#FFF3C4', '#1F6F4A'], bulbs = [], wire = 'M0 2';
        for (var x = 0; x < W + span; x += span) wire += ' Q' + (x + span / 2) + ' ' + (2 + sag * 2) + ' ' + (x + span) + ' 2';
        for (var i = 0, bx = step / 2; bx < W; bx += step, i++) {
          var t = (bx % span) / span, y = 2 + 2 * (1 - t) * t * (sag * 2) + 0, col = cols[i % cols.length], d = (i * 0.37 % 2.6).toFixed(2);
          bulbs.push('<g transform="translate(' + bx.toFixed(1) + ' ' + y.toFixed(1) + ')">' +
            '<circle class="glow" cy="9" r="8" fill="' + col + '" opacity=".9" style="animation-delay:-' + d + 's;filter:blur(3px)"/>' +
            '<rect x="-2.2" y="0" width="4.4" height="4" rx="1" fill="#2b2b2b"/>' +
            '<ellipse cy="9" rx="3.6" ry="5.4" fill="' + col + '"/>' +
            '<ellipse cx="-1.1" cy="7.2" rx="1" ry="1.8" fill="#fff" opacity=".55"/></g>');
        }
        el.innerHTML = '<svg viewBox="0 0 ' + W + ' 24" preserveAspectRatio="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="' + wire + '" fill="none" stroke="#1d1d1d" stroke-width="1.4"/>' + bulbs.join('') + '</svg>';
      };
      draw(); var to; window.addEventListener('resize', function () { clearTimeout(to); to = setTimeout(draw, 150); });
    }
    var head = document.querySelector('body > nav') || document.querySelector('.top');
    if (XM && head && !head.querySelector('.fest-lights')) {
      var L = deco(document.createElement('div')); L.className += ' fest-lights'; L.setAttribute('aria-hidden', 'true');
      head.appendChild(L); lights(L);
    }

    // Two baubles hanging over the home photo.
    if (XM && hp && !hp.querySelector('.fest-baubles')) {
      var bb = deco(document.createElement('div')); bb.className += ' fest-baubles'; bb.setAttribute('aria-hidden', 'true');
      var ball = function (len, size, bg) { return '<span class="fest-bb"><i style="height:' + len + 'px"></i><b></b><u style="width:' + size + 'px;height:' + size + 'px;background:' + bg + '"></u></span>'; };
      bb.innerHTML = ball(46, 34, 'radial-gradient(circle at 35% 30%,#fff3c4 0,#E6C878 18%,#C9A24D 45%,#7a5a1c 100%)') +
                     ball(78, 26, 'radial-gradient(circle at 35% 30%,#ffb3bf 0,#d8344f 22%,#B3122E 50%,#5c0716 100%)');
      hp.appendChild(bb);
    }

    // Home page band right after the top section: "Happy Holidays" until Christmas, then a New Year version.
    var claims = document.querySelector('body.home .claims') || document.querySelector('body.home #hero');
    if (claims && !document.querySelector('.fest-band')) {
      var band = deco(document.createElement('section'), false); band.className += ' fest-band'; band.setAttribute('aria-label', XM ? 'Happy holidays' : 'New Year\u2019s Eve');
      band.innerHTML = '<div class="fb-in">' +
        (XM ? '<div class="fb-tree fest-xmas">' + iceTree() + '</div>' : '<div class="fb-yr" aria-hidden="true">2027</div>') + '<div>' +
        (XM ? '<h2>Happy Holidays <span>from On The Rocks</span></h2>' +
              '<p>Crystal-clear ice for Christmas dinners and New Year\u2019s Eve parties, delivered frozen across Guwahati. <b>New Year\u2019s Eve delivery slots are now open.</b></p>'
            : '<h2>Ring in 2027 <span>with crystal-clear ice</span></h2>' +
              '<p>Party ice for New Year\u2019s Eve, delivered frozen across Guwahati in the 1-hour slot you choose. <b>Book your 31 December slot early.</b></p>') +
        '<div class="fb-acts"><a class="p" href="/shop">Shop party ice</a><a class="s" href="#bulk">Bulk &amp; events</a></div></div></div>';
      claims.parentNode.insertBefore(band, claims.nextSibling);
    }

    // A small ice tree beside the Shop page heading and next to the footer greeting.
    var sh = document.querySelector('.shop .head h1');
    if (XM && sh && !sh.querySelector('.fest-shoptree')) {
      var stree = deco(document.createElement('span')); stree.className += ' fest-shoptree'; stree.setAttribute('aria-hidden', 'true'); stree.innerHTML = iceTree(); sh.appendChild(stree);
    }
    var gr = document.querySelector('.fest-greet');
    if (XM && gr && !gr.querySelector('svg')) { var span = document.createElement('span'); span.innerHTML = iceTree(); var tsvg = span.firstChild; tsvg.classList.add('fest-xmas'); gr.insertBefore(tsvg, gr.firstChild); }

    // Santa holding the 1 kg pack, fixed in the bottom-right corner of every page (until Christmas is over).
    var santaHidden = false; try { santaHidden = sessionStorage.getItem('otr_santa_x') === '1'; } catch (e) {}
    if (XM && !santaHidden && !document.querySelector('.fest-santa')) {
      var sw = deco(document.createElement('div')); sw.className += ' fest-santa';
      var onShopPage = path === '/shop';
      sw.innerHTML =
        '<a class="fs-a" href="' + (onShopPage ? '#' : '/shop') + '" aria-label="Santa holding a 1 kg pack of On The Rocks ice. Shop now">' +
          '<span class="fs-bub" aria-hidden="true">Ho ho ho!<br>Ice for the party?</span>' +
          '<span class="fs-fig">' + SANTA_SVG +
            '<img class="fs-back" src="/img/pack.webp" alt="" aria-hidden="true">' +
            '<img class="fs-pack" src="/img/pack.webp" alt="" aria-hidden="true">' +
            '<i class="fs-m l"></i><i class="fs-m r"></i></span></a>' +
        '<button class="fs-x" type="button" aria-label="Hide Santa">×</button>';
      document.body.appendChild(sw);
      if (onShopPage) sw.querySelector('.fs-a').addEventListener('click', function (e) {
        e.preventDefault(); var t = document.querySelector('.hp') || document.querySelector('main'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      sw.querySelector('.fs-x').addEventListener('click', function () { sw.remove(); try { sessionStorage.setItem('otr_santa_x', '1'); } catch (e) {} });
      var greeted = false; try { greeted = sessionStorage.getItem('otr_santa_hi') === '1'; } catch (e) {}
      if (!greeted) {
        setTimeout(function () { sw.classList.add('hi'); }, 1200);
        setTimeout(function () { sw.classList.remove('hi'); }, 6500);
        try { sessionStorage.setItem('otr_santa_hi', '1'); } catch (e) {}
      }
    }

    /* ---------- gentle gold snowfall on the first screen ---------- */
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cv = document.createElement('canvas'); cv.className = 'fest-snow'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), flakes = [], running = true, raf = 0;
    function size() {
      W = document.documentElement.clientWidth; H = Math.max(560, Math.round(window.innerHeight * 1.05));
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(38, Math.max(16, W / 34)));
      while (flakes.length < n) flakes.push(make(true));
      flakes.length = n;
    }
    function make(anywhere) {
      var big = Math.random() < 0.28;
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -12, r: big ? 3 + Math.random() * 2.5 : 1 + Math.random() * 1.6,
        vy: 0.25 + Math.random() * 0.45, sway: Math.random() * Math.PI * 2, sw: 0.004 + Math.random() * 0.006,
        a: big ? 0.55 + Math.random() * 0.3 : 0.35 + Math.random() * 0.35, star: big, rot: Math.random() * Math.PI };
    }
    function drawStar(f) {
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
      ctx.beginPath();
      for (var i = 0; i < 3; i++) { var a = i * Math.PI / 3; ctx.moveTo(-Math.cos(a) * f.r, -Math.sin(a) * f.r); ctx.lineTo(Math.cos(a) * f.r, Math.sin(a) * f.r); }
      ctx.stroke(); ctx.restore();
    }
    function frame() {
      if (!running || window.__festOff) return;
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy; f.sway += f.sw; f.x += Math.sin(f.sway) * 0.35; f.rot += 0.004;
        if (f.y > H + 10) flakes[i] = f = make(false);
        var fade = f.y > H - 120 ? Math.max(0, (H - f.y) / 120) : 1;
        ctx.globalAlpha = f.a * fade;
        if (f.star) { ctx.strokeStyle = '#C9A24D'; drawStar(f); }
        else { ctx.fillStyle = '#C9A24D'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    function setRun(on) { if (on && !running) { running = true; raf = requestAnimationFrame(frame); } else if (!on && running) { running = false; cancelAnimationFrame(raf); } }
    size(); frame();
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { setRun(!document.hidden && window.scrollY < H); });
    window.addEventListener('scroll', function () { setRun(!document.hidden && window.scrollY < H); }, { passive: true });
  });
})();
