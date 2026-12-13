(function () {
  'use strict';
  var D = window.GBLC;
  // Two maps: a tall one for phones (the season climbs a mountain) and a wide one for
  // tablets and desktops (the season crosses the land, coast to summit temple).
  var MODES = {
    tall: { W: 390, H: 1040, art: 'assets/map.svg', wander: 45, medal: 42, avatar: [22, 12],
      S: [[112,968],[280,912],[108,836],[282,770],[110,700],[282,634],[116,560],[280,492],[110,420],[282,356],[120,290],[200,112]],
      START: [56, 1016] },
    wide: { W: 1600, H: 900, art: 'assets/map-wide.svg', wander: 80, medal: 52, avatar: [26, 14],
      S: [[330,690],[450,520],[560,700],[680,500],[790,700],[910,510],[1020,710],[1130,500],[1240,690],[1340,480],[1440,640],[1500,200]],
      START: [250, 830] }
  };
  var WIDE_QUERY = window.matchMedia('(min-width: 900px) and (orientation: landscape)');
  var MODE = WIDE_QUERY.matches ? 'wide' : 'tall';
  var W = MODES[MODE].W, H = MODES[MODE].H;
  var PLAYED = D.played || 11;                  // episodes played so far
  // Attendance per person from each episode's went list. A month with no list yet counts as
  // "on the path" for the map, and shows as not logged in its card.
  D.people.forEach(function (p) {
    p.att = D.episodes.slice(0, PLAYED).map(function (ep) { return ep.went ? (ep.went.indexOf(p.name) >= 0 ? 1 : 0) : 1; });
  });
  function known(i) { return !!D.episodes[i].went; }
  var LAST = PLAYED - 1;                         // index of the latest one
  var S = MODES[MODE].S, START = MODES[MODE].START;
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var MONTHS_LONG = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  var MEDALS = {
    feast:      { base: '#D9714A', dark: '#A6482A', d: 'M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 1-3 4-3 7h3v11' },
    tide:       { base: '#3D7FB8', dark: '#245A8A', d: 'M12 3v13M12 3l7 13h-7M12 6l-6 10h6M3 19c3 2 15 2 18 0' },
    encore:     { base: '#C2537E', dark: '#8E3159', d: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6' },
    summit:     { base: '#4E8B5F', dark: '#2F6340', d: 'M3 20l6-11 4 6 2-3 6 8zM8 11l1.5 1.5L11 11' },
    culture:    { base: '#7C5BB0', dark: '#563A86', d: 'M3 9l9-5 9 5M5 9v9M10 9v9M14 9v9M19 9v9M3 20h18' },
    arcade:     { base: '#2A9D9A', dark: '#1A6F6D', d: 'M7 8h10a4 4 0 0 1 4 4v1a3 3 0 0 1-5.5 1.7L14 13h-4l-1.5 1.7A3 3 0 0 1 3 13v-1a4 4 0 0 1 4-4zM8 10v4M6 12h4M16 11h.01M18 13h.01' },
    starlight:  { base: '#3E4A9A', dark: '#252E6E', d: 'M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10zM17 3v3M15.5 4.5h3' },
    craft:      { base: '#8C8C2E', dark: '#5E5E1C', d: 'M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8zM7.5 11h.01M10 7h.01M15 7h.01' },
    fiesta:     { base: '#E46B5C', dark: '#B0453A', d: 'M4 20l5-13 8 8zM14 4v2M18 6l-1.5 1.5M20 10h-2M15 9l3-3' },
    wanderlust: { base: '#E0A33A', dark: '#B07816', d: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18' },
    wildcard:   { base: '#2B2740', dark: '#14121F', d: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-4 0M12 7c2-4 6-3 4 0', ink: '#E8B84A' },
    tinfoil:    { base: '#8D97AA', dark: '#5F687B', d: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM12 2v2M5 4l1.5 1.5M19 4l-1.5 1.5' },
    glowworm:   { base: '#2F8F86', dark: '#1C5F59', d: 'M4 4c3 3 5 3 8 0s5-3 8 0M6 9v3M12 7v5M18 9v3M6 15h.01M12 15h.01M18 15h.01M9 19h.01M15 19h.01' },
    illusion:   { base: '#D2557A', dark: '#9C3456', d: 'M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0M12 12a4 4 0 1 1 4-4M12 12a7 7 0 1 0 7 2M3 21l4-4M21 3l-4 4' },
    bullseye:   { base: '#C8442F', dark: '#932E1E', d: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10zM12 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2zM16 8l5-5M18 3h3v3' },
    hourglass:  { base: '#4A5FB0', dark: '#2F3F80', d: 'M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9M10 18h4' },
    mystery:    { base: '#6E4B8F', dark: '#4A2F63', d: 'M10 10m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0M14.5 14.5L21 21M8 8.5a2 2 0 1 1 2.5 2c-.5.2-.5.7-.5 1.2M10 14h.01' },
    finale:     { base: '#E8B84A', dark: '#B08420', d: 'M3 19h18M4 16l-1-9 5 4 4-7 4 7 5-4-1 9z' }
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  function pctX(x) { return (x / W * 100) + '%'; }
  function pctY(y) { return (y / H * 100) + '%'; }
  function person(name) { for (var i = 0; i < D.people.length; i++) if (D.people[i].name === name) return D.people[i]; return null; }

  function medalHTML(kind, size, earned, label) {
    var k = MEDALS[kind] || MEDALS.wildcard;
    var base = earned ? k.base : '#E4E0EA', dark = earned ? k.dark : '#D6D0DD';
    var face = earned ? 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.38), rgba(255,255,255,0) 58%), ' + base : '#EFECF2';
    var ring = (size >= 48 ? '1.5px' : '1px') + ' dashed ' + (earned ? 'rgba(255,255,255,0.6)' : '#C9C3D2');
    var ink = earned ? (k.ink || '#FFFFFF') : '#A9A2B5';
    var shadow = earned ? '0 ' + Math.max(1, Math.round(size / 24)) + 'px ' + Math.max(2, Math.round(size / 10)) + 'px rgba(29,26,47,0.22)' : 'none';
    var icon = Math.round(size * 0.4);
    return '<div class="medal" role="img" aria-label="' + esc(label) + '" style="width:' + size + 'px;height:' + size + 'px;background:repeating-conic-gradient(' + base + ' 0deg 7.5deg, ' + dark + ' 7.5deg 15deg);box-shadow:' + shadow + '">' +
      '<div class="face" style="background:' + face + '"><div class="ring" style="border:' + ring + '"></div>' +
      '<svg aria-hidden="true" width="' + icon + '" height="' + icon + '" viewBox="0 0 24 24" fill="none" stroke="' + ink + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + k.d + '"/></svg></div></div>';
  }

  var avatarUrls = {}, avatarPending = {};
  function avatarHTML(name, size) {
    var p = person(name) || { color: '#5B576B', tint: '#EFECF2', ink: '#1D1A2F', initials: String(name).slice(0, 2), photo: '' };
    var ringW = Math.max(2, Math.round(size * 0.07)), gap = Math.max(1, Math.round(size * 0.035));
    var shadow = '0 ' + Math.max(1, Math.round(size / 20)) + 'px ' + Math.max(2, Math.round(size / 8)) + 'px rgba(29,26,47,0.25)';
    var url = p.photo ? avatarUrls[p.photo] : null;
    if (p.photo && !url && !avatarPending[p.photo]) {
      avatarPending[p.photo] = true;
      window.GBLC_MEDIA(p.photo).then(function (u) { avatarUrls[p.photo] = u; avEls.forEach(function (a) { a.size = -1; }); render(); }).catch(function () {});
    }
    var inner = url
      ? '<img src="' + url + '" alt="">'
      : '<span class="initials" style="font-size:' + Math.round(size * 0.36) + 'px;color:' + p.ink + '">' + esc(p.initials) + '</span>';
    return '<div class="avatar" role="img" aria-label="' + esc(name) + '" style="width:' + size + 'px;height:' + size + 'px;background:' + p.color + ';padding:' + ringW + 'px;box-shadow:' + shadow + '">' +
      '<div class="inner" style="border-width:' + gap + 'px;background:' + p.tint + '">' + inner + '</div></div>';
  }

  // ---- Trails (deterministic, so everyone sees the same map) ----
  function rnd(seed) {
    var t = (seed * 2654435761 + 0x6D2B79F5) | 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function clamp(p) { return [Math.min(W - 16, Math.max(16, p[0])), Math.min(H - 16, Math.max(16, p[1]))]; }

  // One shared track runs through every stop. Whoever came to a month walks the shared track;
  // whoever missed it walks their own detour out to a spot beside that stop and back.
  function detourPoint(k, i, wander) {
    var prev = i ? S[i - 1] : START, next = S[Math.min(i + 1, S.length - 1)], s = S[i];
    var dx = next[0] - prev[0], dy = next[1] - prev[1];
    var len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    var dist = wander * (0.8 + (k % 3) * 0.25);
    var pref = k % 2 ? 1 : -1, sg = pref, opts = [pref, -pref];
    for (var c = 0; c < 2; c++) {
      var tx = s[0] - dy * opts[c] * dist, ty = s[1] + dx * opts[c] * dist;
      if (tx > 30 && tx < W - 30 && ty > 30 && ty < H - 30) { sg = opts[c]; break; }
    }
    var along = (k - (D.people.length - 1) / 2) * 10;
    return clamp([s[0] - dy * sg * dist + dx * along, s[1] + dx * sg * dist + dy * along]);
  }
  // A gentle curve from a to b; the bend depends only on the segment, so shared segments match.
  function segment(a, b, seed, out, t0, own) {
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    var vx = b[0] - a[0], vy = b[1] - a[1], vl = Math.hypot(vx, vy) || 1;
    var bend = (rnd(seed * 13 + 7) - 0.5) * 40;
    var c = [mx - vy / vl * bend, my + vx / vl * bend];
    var N = 24, startLen = out.xs.length;
    for (var q = (startLen ? 1 : 0); q <= N; q++) {
      var u = q / N, v = 1 - u;
      out.xs.push(v * v * a[0] + 2 * v * u * c[0] + u * u * b[0]);
      out.ys.push(v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]);
      out.own.push(own);
      out.ts.push(t0 + u);
    }
  }
  function buildTrail(att, k, wander) {
    var out = { xs: [], ys: [], ts: [], own: [] };
    var prev = START, prevOwn = false;
    for (var i = 0; i < att.length; i++) {
      var miss = !att[i];
      var target = miss ? detourPoint(k, i, wander) : S[i];
      var own = miss || prevOwn;
      segment(prev, target, own ? 1000 + k * 37 + i : i, out, i - 1, own);
      prev = target; prevOwn = miss;
    }
    var d = 'M' + f(out.xs[0]) + ' ' + f(out.ys[0]);
    for (var n = 1; n < out.xs.length; n++) d += 'L' + f(out.xs[n]) + ' ' + f(out.ys[n]);
    out.dFull = d;
    return out;
  }
  // Draw only the samples on a person's own detours (gaps where they're on the shared track).
  function ownPath(tr, upto, cur) {
    var d = '', on = false;
    for (var n = 1; n < tr.xs.length; n++) {
      if (tr.ts[n] > upto) break;
      if (tr.own[n]) {
        if (!on) { d += 'M' + f(tr.xs[n - 1]) + ' ' + f(tr.ys[n - 1]); on = true; }
        d += 'L' + f(tr.xs[n]) + ' ' + f(tr.ys[n]);
      } else on = false;
    }
    if (cur && on) d += 'L' + f(cur.x) + ' ' + f(cur.y);
    return d || 'M0 0';
  }
  function f(n) { return Math.round(n * 10) / 10; }
  function at(tr, T) {
    var xs = tr.xs, ys = tr.ys, ts = tr.ts;
    if (T <= ts[0]) return { x: xs[0], y: ys[0], j: 0 };
    for (var i = 0; i < ts.length - 1; i++) {
      if (T >= ts[i] && T <= ts[i + 1]) {
        var u = ts[i + 1] > ts[i] ? (T - ts[i]) / (ts[i + 1] - ts[i]) : 1;
        return { x: xs[i] + (xs[i + 1] - xs[i]) * u, y: ys[i] + (ys[i + 1] - ys[i]) * u, j: i };
      }
    }
    var n = xs.length - 1;
    return { x: xs[n], y: ys[n], j: n };
  }

  // ---- Build the DOM once ----
  var people = D.people;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var trailsSvg = document.getElementById('trails');
  var built, mainTrack, mainHalo, mainLine, doneEls;
  function mk(attrs) {
    var e = document.createElementNS(SVGNS, 'path');
    for (var a in attrs) e.setAttribute(a, attrs[a]);
    e.setAttribute('fill', 'none'); e.setAttribute('stroke-linejoin', 'round');
    trailsSvg.appendChild(e); return e;
  }
  function buildTrails() {
    var wanderAmt = MODES[MODE].wander, sc = W / 390 > 2 ? 1.6 : 1;
    trailsSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    while (trailsSvg.firstChild) trailsSvg.removeChild(trailsSvg.firstChild);
    built = people.map(function (p, k) { return buildTrail(p.att, k, wanderAmt); });
    mainTrack = buildTrail(D.episodes.slice(0, PLAYED).map(function () { return 1; }), 0, wanderAmt);
    // The shared track: faint dashes ahead, a bold line behind.
    mk({ d: mainTrack.dFull, stroke: '#3B2414', 'stroke-width': 3 * sc, 'stroke-dasharray': (3 * sc) + ' ' + (8 * sc), 'stroke-linecap': 'round', opacity: '0.55' });
    mainHalo = mk({ stroke: '#FFFFFF', 'stroke-width': 12 * sc, 'stroke-linecap': 'round', opacity: '0.85' });
    mainLine = mk({ stroke: '#1D1A2F', 'stroke-width': 6 * sc, 'stroke-linecap': 'round' });
    // Each person's detours.
    doneEls = people.map(function (p, k) {
      mk({ d: ownPath(built[k], 1e9), stroke: p.color, 'stroke-width': 2.5 * sc, 'stroke-dasharray': (2 * sc) + ' ' + (7 * sc), 'stroke-linecap': 'round', opacity: '0.6' });
      var halo = mk({ stroke: '#FFFFFF', 'stroke-width': 8 * sc, 'stroke-linecap': 'round', opacity: '0.85' });
      var line = mk({ stroke: p.color, 'stroke-width': 4 * sc, 'stroke-dasharray': p.dash.split(' ').map(function (n) { return n * sc; }).join(' '), 'stroke-linecap': p.cap });
      return [halo, line];
    });
  }
  buildTrails();

  var stopsBox = document.getElementById('stops');
  var stopEls = D.episodes.map(function (ep, i) {
    var b = el('<button type="button" class="stop" aria-pressed="false" aria-label="Open episode ' + (i + 1) + ', ' + MONTHS_LONG[i] + ': ' + esc(ep.cup) + '">' +
      '<span class="medal-wrap"></span><span class="tag">E' + (i + 1) + ' · ' + MONTHS[i] + '</span></button>');
    b.style.left = pctX(S[i][0]); b.style.top = pctY(S[i][1]);
    b.addEventListener('click', function () { openEpisode(i); });
    stopsBox.appendChild(b);
    return { btn: b, wrap: b.querySelector('.medal-wrap'), minted: null };
  });

  var avBox = document.getElementById('avatars');
  var avEls = people.map(function (p) {
    var w = el('<div class="walker"><span class="away" hidden style="color:' + p.color + '"><span>' + esc(p.name) + ' · elsewhere</span></span><div class="av"></div></div>');
    avBox.appendChild(w);
    return { node: w, av: w.querySelector('.av'), away: w.querySelector('.away'), size: -1 };
  });

  var ticksBox = document.getElementById('ticks');
  var tickEls = [];
  for (var v = -1; v < PLAYED; v++) {
    var s = el('<span>' + (v < 0 ? '·' : MONTHS[v].charAt(0)) + '</span>');
    s.style.left = ((v + 1) / PLAYED * 100) + '%';
    ticksBox.appendChild(s); tickEls.push(s);
  }

  var slider = document.getElementById('when');
  slider.max = String(LAST * 100);
  var playBtn = document.getElementById('play');
  var nowTitle = document.getElementById('nowTitle'), nowSub = document.getElementById('nowSub');
  var mapEl = document.getElementById('map');

  // ---- State ----
  var T = LAST, playing = false, raf = 0, lastTs = 0, sel = null, follow = false;
  var scroller = document.getElementById('scroller');
  var Wn = 0.3;

  function render() {
    var raw = built.map(function (tr) { return at(tr, T); });
    var mc = at(mainTrack, T);
    var md = 'M' + f(mainTrack.xs[0]) + ' ' + f(mainTrack.ys[0]);
    for (var mi = 1; mi <= mc.j; mi++) md += 'L' + f(mainTrack.xs[mi]) + ' ' + f(mainTrack.ys[mi]);
    md += 'L' + f(mc.x) + ' ' + f(mc.y);
    mainHalo.setAttribute('d', md); mainLine.setAttribute('d', md);
    people.forEach(function (p, k) {
      var d = ownPath(built[k], T, raw[k]);
      doneEls[k][0].setAttribute('d', d); doneEls[k][1].setAttribute('d', d);
    });

    var iNow = Math.round(T), dtNow = Math.abs(T - iNow);
    var pos = raw.map(function (r, k) {
      var best = 1e9;
      for (var i = 0; i < PLAYED; i++) best = Math.min(best, Math.hypot(r.x - S[i][0], r.y - S[i][1]));
      var near = Math.max(0, Math.min(1, 1 - best / 50));
      var ang = -Math.PI / 2 + k * (2 * Math.PI / people.length), rad = 12 + 14 * near;
      return [r.x + Math.cos(ang) * rad, r.y + Math.sin(ang) * rad];
    });
    people.forEach(function (p, k) {
      var minD = 1e9;
      pos.forEach(function (q, m) { if (m !== k) minD = Math.min(minD, Math.hypot(q[0] - pos[k][0], q[1] - pos[k][1])); });
      var grow = Math.max(0, Math.min(1, (minD - 24) / 50));
      var atEvent = iNow >= 0 && iNow <= LAST && dtNow < Wn && known(iNow);
      var absorb = atEvent && p.att[iNow] ? 1 - dtNow / Wn : 0;
      var away = atEvent && !p.att[iNow] && dtNow < 0.4;
      var x = pos[k][0], y = pos[k][1];
      if (absorb > 0) { x += (S[iNow][0] - x) * absorb; y += (S[iNow][1] - y) * absorb; }
      var av = MODES[MODE].avatar;
      var size = Math.round((av[0] + av[1] * grow) * (1 - absorb));
      var a = avEls[k];
      a.node.style.left = pctX(x); a.node.style.top = pctY(y);
      a.node.style.zIndex = away ? 30 : 20 + k;
      a.node.style.opacity = String(Math.max(0, 1 - absorb * 0.6));
      a.node.style.display = size >= 6 ? '' : 'none';
      a.away.hidden = !away;
      if (size !== a.size && size >= 6) { a.av.innerHTML = avatarHTML(p.name, size); a.size = size; }
    });

    stopEls.forEach(function (st, i) {
      var dt = Math.abs(T - i);
      var flash = i <= LAST && dt < Wn ? 1 - dt / Wn : 0;
      var minted = i <= LAST && T >= i - 0.02;
      if (minted !== st.minted) { st.wrap.innerHTML = medalHTML(D.episodes[i].kind, MODES[MODE].medal, minted, D.episodes[i].cup); st.minted = minted; }
      st.wrap.style.transform = 'scale(' + (1 + 0.22 * flash) + ')';
      st.wrap.style.boxShadow = flash > 0
        ? '0 0 0 ' + Math.round(3 + 7 * flash) + 'px rgba(255,226,150,' + (0.35 + 0.5 * flash).toFixed(2) + '), 0 0 ' + Math.round(14 + 24 * flash) + 'px rgba(255,190,60,' + (0.5 * flash).toFixed(2) + ')'
        : (sel === i ? '0 0 0 3px #1D1A2F' : 'none');
      st.btn.setAttribute('aria-pressed', sel === i ? 'true' : 'false');
    });

    // While playing or scrubbing, keep the group in view.
    if (follow) {
      var meanY = raw.reduce(function (s2, r) { return s2 + r.y; }, 0) / raw.length;
      var target = meanY / H * mapEl.offsetHeight - scroller.clientHeight / 2;
      scroller.scrollTop += (target - scroller.scrollTop) * (playing ? 0.12 : 1);
    }

    var title, sub;
    if (T < -0.15) { title = 'Previously on the GBLC…'; sub = 'Everyone at base camp, January ahead'; }
    else if (dtNow < 0.15 && iNow <= LAST && !known(iNow)) {
      title = 'E' + (iNow + 1) + ' · ' + MONTHS_LONG[iNow] + ' · ' + D.episodes[iNow].cup;
      sub = 'Not logged yet';
    }
    else if (dtNow < 0.15 && iNow <= LAST) {
      var here = people.filter(function (p) { return p.att[iNow]; }).map(function (p) { return p.name; });
      var gone = people.filter(function (p) { return !p.att[iNow]; }).map(function (p) { return p.name; });
      title = 'E' + (iNow + 1) + ' · ' + MONTHS_LONG[iNow] + ' · ' + D.episodes[iNow].cup;
      sub = here.length + ' made it' + (gone.length ? ' · ' + gone.join(' & ') + ' elsewhere' : ' · the full crew');
    } else {
      var nx = Math.min(LAST, Math.ceil(T));
      title = 'On the road to E' + (nx + 1) + ' · ' + MONTHS_LONG[nx];
      sub = 'Next up: ' + D.episodes[nx].cup;
    }
    nowTitle.textContent = title; nowSub.textContent = sub;
    mapEl.setAttribute('aria-label', D.season + ' (' + D.year + ') expedition map, climbing from the beach to the summit temple. ' + title + '. ' + sub + '.');
    tickEls.forEach(function (t, n) { t.classList.toggle('on', dtNow < 0.15 && n - 1 === iNow); });
    if (document.activeElement !== slider) slider.value = String(Math.round(T * 100));
  }

  // ---- Play / scrub ----
  function stop() { if (arrivalTimer) { clearTimeout(arrivalTimer); arrivalTimer = null; } playing = false; follow = false; cancelAnimationFrame(raf); playBtn.classList.remove('is-playing'); playBtn.setAttribute('aria-label', 'Play the season'); }
  var resumeOnClose = false, arrivalTimer = null, ARRIVAL_PAUSE = 1800;
  function step(ts) {
    if (!playing) return;
    var dt = lastTs ? Math.min(100, ts - lastTs) : 16; lastTs = ts;
    var prevT = T;
    T = Math.min(LAST, T + dt / 2000);      // one month every 2 seconds
    // Arriving at a stop: pause, open that episode, and carry on when it's closed.
    var arrive = Math.floor(T + 1e-9);
    if (arrive >= 0 && arrive > prevT - 1e-9 && prevT < arrive) {
      // Hold at the stop for a moment so you can see who's in the cup and who's off on a detour,
      // then open the episode. The walk carries on when the card is closed.
      T = arrive;
      render();
      arrivalTimer = setTimeout(function () {
        arrivalTimer = null;
        playing = false;
        openEpisode(arrive);
        resumeOnClose = arrive < LAST;
      }, ARRIVAL_PAUSE);
      return;
    }
    render();
    if (T >= LAST) { stop(); return; }
    raf = requestAnimationFrame(step);
  }
  function startPlay() {
    playing = true; lastTs = 0; follow = true;
    playBtn.classList.add('is-playing'); playBtn.setAttribute('aria-label', 'Pause');
    raf = requestAnimationFrame(step);
  }
  playBtn.addEventListener('click', function () {
    if (playing) { stop(); return; }
    resumeOnClose = false;
    if (T >= LAST) T = -1;
    closeEpisode();
    startPlay();
  });
  slider.addEventListener('input', function () { stop(); follow = true; T = Number(slider.value) / 100; render(); follow = false; });
  // Let people scroll freely once they touch the map.
  ['wheel', 'touchstart'].forEach(function (ev) { scroller.addEventListener(ev, function () { if (!playing) follow = false; }, { passive: true }); });

  // ---- Episode sheet ----
  var sheet = document.getElementById('sheet'), scrim = document.getElementById('scrim');
  var lastFocus = null;
  var ICON = {
    date: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
    place: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/></svg>',
    host: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    cam: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>'
  };
  var TINTS = [['#F6D9A8', '#6B4A12'], ['#CFE7E2', '#17635E'], ['#FBE3D6', '#8A3A16'], ['#E2DCF2', '#4B3D85'], ['#D8EEEA', '#17635E']];

  function openEpisode(i) {
    stop();
    resumeOnClose = false;
    sel = i;
    if (i <= LAST) T = i;
    var ep = D.episodes[i];
    var isFinale = !!ep.finale;
    var misses = people.map(function (p) { return { name: p.name, n: p.att.filter(function (x, j) { return known(j) && !x && !D.episodes[j].finale; }).length }; })
      .sort(function (a, b) { return b.n - a.n; });
    var m = MONTHS_LONG[i];
    var logged = isFinale || !!(ep.title || ep.went || ep.photos);
    var title = ep.title || (isFinale ? 'Season finale' : 'Still to be written');
    var date = ep.date || '13 ' + m;
    var place = ep.place || (isFinale ? 'Location: the host decides' : 'Place to be added');
    var host = ep.host || (isFinale ? 'Hosting: ' + misses[0].name + ' (most misses so far)' : 'Organiser to be added');
    var blurb = ep.blurb || (isFinale
      ? 'The last catch-up of the season, at the top of the mountain, hosted by whoever has missed the most. Everyone earns the Finale Crown just by turning up.'
      : (logged ? '' : 'Nobody has logged ' + m + ' yet. Who organised it, where you went, who came and the photos are all still to come.'));

    var finaleDone = isFinale && i <= LAST && !!ep.went;
    var race = '<ul class="list">' + misses.map(function (x, n) { return '<li>' + avatarHTML(x.name, 32) + '<span class="name">' + esc(x.name) + '</span><span class="pill" style="background:' + (n === 0 ? '#FFE9C2' : '#F3EFE8') + ';color:#1D1A2F">' + x.n + ' missed</span></li>'; }).join('') + '</ul>';
    var who = (isFinale && !finaleDone)
      ? misses.map(function (x, n) { return '<li>' + avatarHTML(x.name, 32) + '<span class="name">' + esc(x.name) + '</span><span class="pill" style="background:' + (n === 0 ? '#FFE9C2' : '#F3EFE8') + ';color:#1D1A2F">' + x.n + ' missed</span></li>'; }).join('')
      : !ep.went ? null : people.map(function (p) {
          var ok = p.att[i];
          var part = ep.partial && ep.partial[p.name];
          if (!ok && part) {
            return '<li style="opacity:0.85">' + avatarHTML(p.name, 32) + '<span class="name">' + esc(p.name) + '</span><span class="pill" style="background:#FFF1D6;color:#7A4E0A">' + esc(part) + '</span></li>';
          }
          return '<li style="opacity:' + (ok ? 1 : 0.6) + '">' + avatarHTML(p.name, 32) + '<span class="name">' + esc(p.name) + '</span><span class="pill" style="background:' + (ok ? '#D8EEEA' : '#EFECF2') + ';color:' + (ok ? '#17635E' : '#5B576B') + '">' + (ok ? 'Made it' : 'Elsewhere') + '</span></li>';
        }).join('') + (ep.guests || []).map(function (g) {
          return '<li>' + avatarHTML(g, 32) + '<span class="name">' + esc(g) + '</span><span class="pill" style="background:#FFF1D6;color:#7A4E0A">Guest</span></li>';
        }).join('');
    var whoBlock = who === null ? '<p class="empty">Attendance not logged yet.</p>' : '<ul class="list">' + who + '</ul>';

    var moments = (ep.moments || []).map(function (mo) { return '<li class="moment">' + avatarHTML(mo.who, 32) + '<span>' + esc(mo.text) + '</span></li>'; }).join('');
    var momentsBlock = moments
      ? '<ul class="list">' + moments + '</ul>'
      : '<p class="empty">' + ((isFinale && !finaleDone) ? 'Still to come.' : 'Nothing logged for ' + m + ' yet. New jobs, babies, trips, big news: add it so the season remembers.') + '</p>';

    var photos = ep.photos || [];
    var photoBlock = photos.length ? '<section><h3>From the night</h3><div class="photos">' + photos.map(function (ph, n) {
      var t = TINTS[(n + i) % 5];
      if (ph.src) {
        return '<figure class="' + (n === 0 ? 'wide hero' : '') + '" style="background:' + t[0] + ';color:' + t[1] + '">' +
          '<button type="button" class="photo-btn" data-media="' + esc(ph.src) + '" data-label="' + esc(ph.label || '') + '" aria-label="View photo: ' + esc(ph.label || 'photo') + '">' +
          '<img alt="' + esc(ph.label || '') + '" hidden>' + ICON.cam + '</button>' +
          (ph.label ? '<figcaption class="cap">' + esc(ph.label) + '</figcaption>' : '') + '</figure>';
      }
      return '<figure class="' + (n === 0 ? 'wide' : '') + '" style="background:' + t[0] + ';color:' + t[1] + '">' +
        ICON.cam + '<figcaption>' + esc(ph.label) + '</figcaption></figure>';
    }).join('') + '</div></section>' : (isFinale ? '' : '<section><h3>From the night</h3><p class="empty">' + esc(ep.photosNote || 'No photos yet.') + '</p></section>');

    sheet.innerHTML =
      '<div class="sheet-head"><span class="grab" aria-hidden="true"></span>' +
        '<div class="sheet-row"><span class="sheet-eyebrow">S' + ((String(D.season).match(/\d+/) || ['1'])[0]) + ' · E' + (i + 1) + ' · ' + m + ' ' + D.year + '</span>' +
        '<button type="button" class="close" aria-label="Close episode"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
        '<div class="ep-title">' + medalHTML(ep.kind, 72, !isFinale || finaleDone, ep.cup) +
          '<div><span class="cup">' + esc(ep.cup) + ((isFinale && !finaleDone) ? ' · not yet minted' : '') + '</span><h2 id="ep-h">' + esc(title) + '</h2></div></div>' +
        '<ul class="facts"><li>' + ICON.date + esc(date) + '</li><li>' + ICON.place + esc(place) + '</li><li>' + ICON.host + esc(host) + '</li></ul>' +
      '</div>' +
      '<div class="sheet-body">' + photoBlock + (blurb ? '<p>' + esc(blurb) + '</p>' : '') +
        '<section><h3>' + ((isFinale && !finaleDone) ? 'The hosting race' : 'Who made it') + '</h3>' + whoBlock + '</section>' +
        (finaleDone ? '<section><h3>The final hosting race</h3>' + race + '</section>' : '') +
        '<section><h3>The month that was</h3>' + momentsBlock + '</section>' +
      '</div>';
    sheet.setAttribute('aria-labelledby', 'ep-h');
    var epList = (ep.photos || []).filter(function (ph) { return ph.src; }).map(function (ph) { return { src: ph.src, label: ph.label || '' }; });
    Array.prototype.forEach.call(sheet.querySelectorAll('.photo-btn'), function (b) {
      window.GBLC_MEDIA(b.getAttribute('data-media')).then(function (url) {
        var img = b.querySelector('img'); img.src = url; img.hidden = false;
        var ic = b.querySelector('svg'); if (ic) ic.remove();
      }).catch(function () {});
      b.addEventListener('click', function () { openPhoto(b.getAttribute('data-media'), b.getAttribute('data-label'), epList); });
    });
    sheet.hidden = false; scrim.hidden = false;
    sheet.scrollTop = 0;
    lastFocus = document.activeElement;
    sheet.querySelector('.close').addEventListener('click', closeEpisode);
    sheet.querySelector('.close').focus();
    render();
  }
  // ---- Photo tags: who's in each photo ----
  // Tags in the season data are shared with everyone. Tags added on this device are kept here
  // (and win over the shared ones) until Nick publishes them; "Copy my tags" exports them.
  var TAG_KEY = 'gblc.tags.v1', localTags = {};
  try { localTags = JSON.parse(localStorage.getItem(TAG_KEY) || '{}') || {}; } catch (e) { localTags = {}; }
  function saveLocalTags() { try { localStorage.setItem(TAG_KEY, JSON.stringify(localTags)); } catch (e) {} }
  var allPhotos = [];
  D.episodes.forEach(function (ep, i) {
    (ep.photos || []).forEach(function (ph) { if (ph.src) allPhotos.push({ src: ph.src, label: ph.label || '', month: i, shared: ph.people || [] }); });
  });
  var photoBySrc = {};
  allPhotos.forEach(function (ph) { photoBySrc[ph.src] = ph; });
  function tagsFor(src) { return localTags[src] || (photoBySrc[src] ? photoBySrc[src].shared : []); }
  function photosOf(name) { return allPhotos.filter(function (ph) { return tagsFor(ph.src).indexOf(name) >= 0; }); }
  var everyone = people.map(function (p) { return p.name; }).concat(D.guests || []);

  var lightbox = document.getElementById('lightbox');
  var lbTags = document.getElementById('lbTags'), lbTagBtn = document.getElementById('lbTagBtn'), lbPicker = document.getElementById('lbPicker');
  var lbSrc = null;
  function drawTags() {
    var t = tagsFor(lbSrc);
    lbTags.innerHTML = t.length
      ? t.map(function (n) { var p = person(n); return '<span class="lb-tag" style="border-color:' + (p ? p.color : '#CFC8BC') + '">' + avatarHTML(n, 22) + esc(n) + '</span>'; }).join('')
      : '<span class="lb-none">Nobody tagged yet</span>';
    lbPicker.innerHTML = everyone.map(function (n) {
      var on = t.indexOf(n) >= 0;
      return '<button type="button" class="lb-chip" aria-pressed="' + on + '" data-name="' + esc(n) + '">' + avatarHTML(n, 24) + esc(n) + '</button>';
    }).join('');
  }
  // The viewer steps through a list: the month's photos, or one person's photos.
  var lbList = [], lbIndex = 0, lbSeq = 0;
  var lbImg = lightbox.querySelector('img'), lbCount = document.getElementById('lbCount');
  var lbPrev = document.getElementById('lbPrev'), lbNext = document.getElementById('lbNext');
  function showPhotoAt(i) {
    if (!lbList.length) return;
    lbIndex = (i + lbList.length) % lbList.length;
    var item = lbList[lbIndex], seq = ++lbSeq;
    lbSrc = item.src;
    lightbox.querySelector('.lb-cap').textContent = item.label || '';
    lbCount.textContent = lbList.length > 1 ? (lbIndex + 1) + ' of ' + lbList.length : '';
    lbPrev.hidden = lbNext.hidden = lbList.length < 2;
    drawTags();
    lbImg.style.opacity = '0.35';
    window.GBLC_MEDIA(item.src).then(function (url) {
      if (seq !== lbSeq) return;
      lbImg.src = url; lbImg.alt = item.label || ''; lbImg.style.opacity = '1';
    });
    // Warm up the neighbours so swiping feels instant.
    [lbIndex + 1, lbIndex - 1].forEach(function (j) { var n = lbList[(j + lbList.length) % lbList.length]; if (n) window.GBLC_MEDIA(n.src); });
  }
  function openPhoto(file, label, list) {
    lbList = list && list.length ? list : [{ src: file, label: label }];
    var at = 0;
    lbList.forEach(function (it, k) { if (it.src === file) at = k; });
    lbPicker.hidden = true; lbTagBtn.setAttribute('aria-expanded', 'false'); lbTagBtn.textContent = 'Tag people';
    lightbox.hidden = false;
    showPhotoAt(at);
    lightbox.querySelector('.lb-close').focus();
  }
  lbPrev.addEventListener('click', function (e) { e.stopPropagation(); showPhotoAt(lbIndex - 1); });
  lbNext.addEventListener('click', function (e) { e.stopPropagation(); showPhotoAt(lbIndex + 1); });
  document.addEventListener('keydown', function (e) {
    if (lightbox.hidden) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); showPhotoAt(lbIndex - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); showPhotoAt(lbIndex + 1); }
  });
  // Swipe left / right.
  var swipeX = null, swipeY = null, swiped = false;
  lightbox.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1 || e.target.closest('.lb-picker')) { swipeX = null; return; }
    swipeX = e.touches[0].clientX; swipeY = e.touches[0].clientY; swiped = false;
  }, { passive: true });
  lightbox.addEventListener('touchmove', function (e) {
    if (swipeX === null) return;
    var dx = e.touches[0].clientX - swipeX, dy = e.touches[0].clientY - swipeY;
    if (Math.abs(dx) > Math.abs(dy)) lbImg.style.transform = 'translateX(' + dx * 0.6 + 'px)';
  }, { passive: true });
  lightbox.addEventListener('touchend', function (e) {
    if (swipeX === null) return;
    var dx = e.changedTouches[0].clientX - swipeX, dy = e.changedTouches[0].clientY - swipeY;
    lbImg.style.transform = '';
    swipeX = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3 && lbList.length > 1) {
      swiped = true;
      showPhotoAt(lbIndex + (dx < 0 ? 1 : -1));
    }
  });
  function closePhoto() { if (lightbox.hidden) return false; lightbox.hidden = true; return true; }
  // Clicks on the photo backdrop close it; clicks on the tag controls don't.
  lightbox.addEventListener('click', function (e) {
    if (swiped) { swiped = false; return; }
    if (e.target.closest('.lb-tagbtn, .lb-picker, .lb-tags, .lb-nav, .lb-stage img')) return;
    closePhoto();
  });
  lbTagBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = lbPicker.hidden;
    lbPicker.hidden = !open;
    lbTagBtn.setAttribute('aria-expanded', String(open));
    lbTagBtn.textContent = open ? 'Done tagging' : 'Tag people';
  });
  lbPicker.addEventListener('click', function (e) {
    e.stopPropagation();
    var b = e.target.closest('.lb-chip'); if (!b) return;
    var n = b.getAttribute('data-name'), t = tagsFor(lbSrc).slice(), k = t.indexOf(n);
    if (k >= 0) t.splice(k, 1); else t.push(n);
    t.sort(function (a, c) { return everyone.indexOf(a) - everyone.indexOf(c); });
    localTags[lbSrc] = t; saveLocalTags();
    drawTags();
    if (!crew.hidden && crewPerson) showPerson(crewPerson);
  });

  function closeEpisode() {
    if (sheet.hidden) return;
    sheet.hidden = true; scrim.hidden = true; sel = null;
    render();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    if (resumeOnClose) { resumeOnClose = false; startPlay(); }
  }
  // ---- The crew panel: who's who, attendance and the hosting race ----
  var crew = document.getElementById('crew'), crewBtn = document.getElementById('crewBtn');
  function openCrew() {
    stop(); closeEpisode();
    var played = D.episodes.slice(0, PLAYED);
    var rows = people.map(function (p) {
      var came = p.att.filter(function (x, j) { return known(j) && x; }).length;
      var logged = played.filter(function (ep) { return !!ep.went; }).length;
      var missed = [], org = [];
      played.forEach(function (ep, j) {
        if (known(j) && !p.att[j]) missed.push(MONTHS[j]);
        if (ep.host && new RegExp('\\b' + p.name + '\\b').test(ep.host)) org.push(MONTHS[j]);
      });
      return { p: p, came: came, logged: logged, missed: missed, org: org };
    }).sort(function (a, b) { return b.came - a.came || a.p.name.localeCompare(b.p.name); });
    var guests = {};
    played.forEach(function (ep, j) { (ep.guests || []).forEach(function (g) { (guests[g] = guests[g] || []).push(MONTHS[j]); }); });
    crew.innerHTML =
      '<div class="crew-head"><span class="grab" aria-hidden="true"></span><div class="sheet-row"><h2 id="crew-h">The crew</h2>' +
      '<button type="button" class="close" aria-label="Close the crew"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<p>' + esc(D.season) + ' · ' + D.year + ' · ' + PLAYED + ' episodes</p></div>' +
      '<ul class="crew-list">' + rows.map(function (r) {
        var n = photosOf(r.p.name).length;
        return '<li><button type="button" class="crew-top crew-open" data-name="' + esc(r.p.name) + '">' + avatarHTML(r.p.name, 40) +
          '<span class="crew-name"><strong>' + esc(r.p.name) + '</strong><span>Came to ' + r.came + ' of ' + r.logged + ' · ' + n + ' photo' + (n === 1 ? '' : 's') + '</span></span>' +
          '<span class="swatch" style="background:' + r.p.color + '" aria-hidden="true"></span><span class="chev" aria-hidden="true">›</span></button>' +
          '<div class="crew-meta">' +
          (r.org.length ? '<span class="pill" style="background:#FFE9C2;color:#5C3A06">Organised ' + r.org.join(', ') + '</span>' : '') +
          (r.missed.length ? '<span class="pill" style="background:#EFECF2;color:#5B576B">Missed ' + r.missed.join(', ') + '</span>' : '<span class="pill" style="background:#D8EEEA;color:#17635E">Perfect attendance</span>') +
          '</div></li>';
      }).join('') + '</ul>' +
      (Object.keys(guests).length ? '<h3 class="crew-sub">Guests</h3><ul class="crew-list">' + Object.keys(guests).map(function (g) {
        return '<li><button type="button" class="crew-top crew-open" data-name="' + esc(g) + '">' + avatarHTML(g, 40) + '<span class="crew-name"><strong>' + esc(g) + '</strong><span>Came to ' + guests[g].join(', ') + ' · ' + photosOf(g).length + ' photos</span></span><span class="chev" aria-hidden="true">›</span></button></li>';
      }).join('') + '</ul>' : '') +
      '<div class="crew-foot"><p>Tag who\'s in a photo: open any photo and tap <strong>Tag people</strong>. Your tags show on this device straight away; send them to Nick to share them with everyone.</p>' +
      '<button type="button" class="crew-copy" id="copyTags">Copy my tags (' + Object.keys(localTags).length + ' photos)</button></div>';
    crewPerson = null;
    Array.prototype.forEach.call(crew.querySelectorAll('.crew-open'), function (b) {
      b.addEventListener('click', function () { showPerson(b.getAttribute('data-name')); });
    });
    var copy = crew.querySelector('#copyTags');
    copy.addEventListener('click', function () {
      var text = 'GBLC photo tags\n' + JSON.stringify(localTags, null, 1);
      var done = function () { copy.textContent = 'Copied. Paste it to Nick'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy these tags:', text); });
      else window.prompt('Copy these tags:', text);
    });
    if (crew.hidden) lastFocus = document.activeElement;
    crew.hidden = false; scrim.hidden = false;
    crew.scrollTop = 0;
    crew.querySelector('.close').addEventListener('click', closeCrew);
    crew.querySelector('.close').focus();
  }
  // One person's photos, drawn inside the crew panel.
  var crewPerson = null;
  function showPerson(name) {
    crewPerson = name;
    var list = photosOf(name), p = person(name);
    crew.innerHTML =
      '<div class="crew-head"><span class="grab" aria-hidden="true"></span><div class="sheet-row">' +
      '<button type="button" class="crew-back" aria-label="Back to the crew">‹ Crew</button>' +
      '<button type="button" class="close" aria-label="Close the crew"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="crew-person">' + avatarHTML(name, 56) + '<div><h2 id="crew-h">' + esc(name) + '</h2><p>' + list.length + ' photo' + (list.length === 1 ? '' : 's') + ' tagged</p></div></div></div>' +
      (list.length
        ? '<div class="person-grid">' + list.map(function (ph) {
            return '<button type="button" class="person-ph" data-media="' + esc(ph.src) + '" data-label="' + esc(ph.label) + '" aria-label="' + esc(ph.label || 'Photo') + ', ' + MONTHS_LONG[ph.month] + '">' +
              '<img alt="" hidden><span class="person-month">' + MONTHS[ph.month] + '</span></button>';
          }).join('') + '</div>'
        : '<p class="empty crew-empty">No photos of ' + esc(name) + ' tagged yet. Open any photo from a month and tap <strong>Tag people</strong>.</p>');
    Array.prototype.forEach.call(crew.querySelectorAll('.person-ph'), function (b) {
      window.GBLC_MEDIA(b.getAttribute('data-media')).then(function (url) { var im = b.querySelector('img'); im.src = url; im.hidden = false; }).catch(function () {});
      b.addEventListener('click', function () { openPhoto(b.getAttribute('data-media'), b.getAttribute('data-label'), list.map(function (ph) { return { src: ph.src, label: ph.label + ' · ' + MONTHS[ph.month] }; })); });
    });
    crew.querySelector('.crew-back').addEventListener('click', openCrew);
    crew.querySelector('.close').addEventListener('click', closeCrew);
    crew.hidden = false; scrim.hidden = false; crew.scrollTop = 0;
    if (p) crew.style.setProperty('--person', p.color);
    crew.querySelector('.crew-back').focus();
  }
  function closeCrew() {
    if (crew.hidden) return false;
    crewPerson = null;
    crew.hidden = true; if (sheet.hidden) scrim.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    return true;
  }
  crewBtn.addEventListener('click', openCrew);

  scrim.addEventListener('click', function () { if (!closeCrew()) closeEpisode(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!closePhoto() && !closeCrew()) closeEpisode(); } });

  // Switch maps when the screen turns (phone ↔ landscape tablet or desktop).
  var artImg = document.querySelector('.map .art');
  function applyMode() {
    var m = MODES[MODE];
    W = m.W; H = m.H; S = m.S; START = m.START;
    document.body.classList.toggle('wide', MODE === 'wide');
    artImg.src = m.art; artImg.width = W; artImg.height = H;
    buildTrails();
    stopEls.forEach(function (st, i) { st.btn.style.left = pctX(S[i][0]); st.btn.style.top = pctY(S[i][1]); st.minted = null; });
    avEls.forEach(function (a) { a.size = -1; });
    tickEls.forEach(function (t, n) { t.textContent = n === 0 ? '·' : (MODE === 'wide' ? MONTHS[n - 1] : MONTHS[n - 1].charAt(0)); });
    render();
  }
  var onMode = function () { var next = WIDE_QUERY.matches ? 'wide' : 'tall'; if (next !== MODE) { MODE = next; applyMode(); } };
  if (WIDE_QUERY.addEventListener) WIDE_QUERY.addEventListener('change', onMode); else WIDE_QUERY.addListener(onMode);
  applyMode();
})();
