/* glass.js - صفحات وتنقل الشكل "زجاج ملوّن" (بيتحمّل آخر ملف، والألوان في glass.css)
   5 أزرار تحت: الرئيسية / الجولة / الكبتنة / المقارنة / المزيد، وتبويبات كل قسم فوق.
   كله عرض: الأرقام من دوال التطبيق نفسها، ومفيش هنا حساب جديد ولا طلب للسيرفر.
   القايمة الجانبية القديمة موجودة مخفية، و"المزيد" بيدوس على زرايرها، فأي زرار تضيفه أو تخفيه بالصلاحيات بيتظبط هنا لوحده.
   شعارات التيمات: أول حرف بلون ثابت. الشعار الحقيقي بيترفع من صفحة "شعارات التيمات" (crests.js)، أو من config.js:  CRESTS: { "اسم التيم": "crests/file.png" } */
(function () {
  "use strict";
  var F = window.__fc; if (!F) return;
  var R = F.R, S = F.S, $ = F.$, $$ = F.$$, esc = F.esc, act = F.act, root = document.documentElement;
  function on() { return root.getAttribute("data-skin") === "glass"; }
  function prof() { try { var p = JSON.parse(localStorage.getItem("fc_profile") || "null"); return p && p.team && p.entryId ? p : null; } catch (e) { return null; } }
  function myM() { var p = prof(); return p && S.D ? S.D.members.filter(function (x) { return String(x.entryId) === String(p.entryId); })[0] : null; }
  function n1(x) { return Math.round((Number(x) || 0) * 10) / 10; }
  function pts(n) { n = n1(n); return n === 1 ? "نقطة" : n === 2 ? "نقطتين" : n + " " + (n >= 3 && n <= 10 ? "نقاط" : "نقطة"); }
  function cnt(n, a, b, c) { return !n ? "" : n === 1 ? a : n === 2 ? b : n + " " + (n <= 10 ? c : a); }
  function svg(d, s) { return '<svg width="' + (s || 23) + '" height="' + (s || 23) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var I = { home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z", gw: "M4 20V11M10 20V4M16 20v-6M21 20H3", cap: "M4 8l4 4 4-7 4 7 4-4-2 11H6z", vs: "M8 4L4 8l4 4M4 8h12M16 12l4 4-4 4M20 16H8", more: "M5 6h5v5H5zM14 6h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z", s: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4", f: "M4 7h16M7 12h10M10 17h4", l: "M15 6l-6 6 6 6", r: "M9 6l6 6-6 6", me: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c1-4 4-6 8-6s7 2 8 6" };

  /* ---------- الشعارات ---------- */
  var PAL = [["#C8102E", "#7A0A1C"], ["#1D6FE0", "#0E3F87"], ["#B87900", "#7A5000"], ["#7B3FE4", "#47208C"], ["#0B8A5F", "#075E41"], ["#5B6472", "#333A45"], ["#C2417C", "#7F1F4C"], ["#0E7F99", "#075063"], ["#B4530F", "#733207"], ["#4A5BD0", "#2A3685"], ["#6B7A12", "#444E08"], ["#8A4B2F", "#58301D"]];
  var CI = { d: null, m: {} };
  function crest(team, s) {
    s = s || 30; var u = (window.__crests && window.__crests.get(team)) || ((F.CFG && F.CFG.CRESTS) || {})[team];
    if (u) return '<img class="crs" src="' + esc(u) + '" alt="" width="' + s + '" height="' + Math.round(s * 1.12) + '">';
    if (CI.d !== S.D) { CI.d = S.D; CI.m = {}; var L = {}; ((S.D && S.D.members) || []).forEach(function (m) { L[m.team] = 1; }); Object.keys(L).sort().forEach(function (t, i) { CI.m[t] = i; }); }
    var i = CI.m[team]; if (i == null) { i = 0; for (var k = 0; k < String(team).length; k++) i = (i * 31 + String(team).charCodeAt(k)) >>> 0; }
    var c = PAL[i % PAL.length], nm = String(team).trim(), l = nm.replace(/^ال(?=\S{2})/, "").charAt(0) || "؟", P = "M25 2l21 6v20c0 13-9 21-21 26C13 49 4 41 4 28V8z";
    return '<svg class="crs" width="' + s + '" height="' + Math.round(s * 1.12) + '" viewBox="0 0 50 56" aria-hidden="true"><path d="' + P + '" fill="' + c[0] + '"/><path d="M25 2l21 6v20c0 13-9 21-21 26z" fill="' + c[1] + '"/><path d="' + P + '" fill="none" stroke="#fff" stroke-width="2.5"/><text x="25" y="35" text-anchor="middle" font-size="22" font-weight="700" font-family="IBM Plex Sans Arabic,sans-serif" fill="#fff">' + esc(l) + "</text></svg>";
  }

  F.crest = crest;

  /* ---------- الأقسام ---------- */
  var HUBS = [
    { id: "home", n: "الرئيسية", i: I.home, t: [["overview", "الرئيسية"]] },
    { id: "gw", n: "الجولة", i: I.gw, f: 1, t: [["teams", "التيمات"], ["members", "الأعضاء"], ["players", "اللاعيبة"], ["round", "الملخص"], ["transfers", "التحويلات"], ["plus", "التحليلات"]] },
    { id: "cap", n: "الكبتنة", i: I.cap, t: [["captain", "الكبتنة"]] },
    { id: "vs", n: "المقارنة", i: I.vs, t: [["cmp", "المقارنة"], ["tournaments", "البطولات"]] },
    { id: "more", n: "المزيد", i: I.more, f: 1, t: [["season_t", "تيمات الموسم"], ["season_m", "أفراد الموسم"]] }
  ];
  function dBtn(id) { return $$("#drawer [data-tab]").filter(function (b) { return b.getAttribute("data-tab") === id; })[0]; }
  function hid(b) { return !b || b.hidden || b.style.display === "none"; }
  function ok(id) { return id === "round" || id === "overview" || !hid(dBtn(id)); }
  function tabsOf(h) {
    var L = h.t.filter(function (x) { return ok(x[0]); }).map(function (x) { return { id: x[0], n: x[1] }; });
    if (h.id === "vs") {
      R.main.forEach(function (m) { if (m.id !== "cmp" && ok(m.id)) L.push({ id: m.id, n: m.name, x: m.id.indexOf("tmcmp:") === 0 ? m.id.slice(6) : "" }); });
      ((F.CFG && F.CFG.TABS) || []).forEach(function (t) { if (ok("x:" + t.id)) L.push({ id: "x:" + t.id, n: t.name }); });
    }
    return L;
  }
  function hubOf(tab) { return HUBS.filter(function (h) { return tabsOf(h).some(function (t) { return t.id === tab; }); })[0] || null; }
  var LAST = {};

  var hd = document.createElement("header"); hd.id = "ghd"; document.body.insertBefore(hd, $("body>.bar"));
  var dk = document.createElement("nav"); dk.id = "gdk"; dk.setAttribute("aria-label", "الأقسام");
  dk.innerHTML = HUBS.map(function (h) { return '<button type="button" data-ghub="' + h.id + '">' + svg(h.i) + "<span>" + h.n + "</span></button>"; }).join("");
  document.body.appendChild(dk);

  function paint() {
    if (!on()) return;
    root.setAttribute("data-ftab", S.tab);
    var h = hubOf(S.tab), L = h ? tabsOf(h) : [], p = prof(), live = S.D && S.D.live, cur = L.filter(function (t) { return t.id === S.tab; })[0];
    if (h) LAST[h.id] = S.tab;
    var emb = String(S.tab).indexOf("x:") === 0, noGw = emb || (R.noCtx && R.noCtx(S.tab)), fb = $("#flt .fbd");
    var ttl = S.tab === "overview" ? (p ? "أهلاً يا " + String(p.person || p.team).trim().split(/\s+/)[0] : "أهلاً بيك") : S.tab === "captain" ? "كبتنة التيمات" : cur ? cur.n : ($("#ttl") || {}).textContent || "";
    var a = '<div class="gh"><div class="gh1"><h1>' + esc(ttl) + "</h1>" + (h && h.f ? '<button type="button" class="c" data-gpx="flt" aria-label="الفلاتر">' + svg(I.f, 21) + (fb ? "<b>" + esc(fb.textContent) + "</b>" : "") + "</button>" : "") + '<button type="button" class="c" data-gpx="sr" aria-label="بحث">' + svg(I.s, 21) + "</button></div>" +
      '<div class="gh2">' + (noGw ? '<span></span>' : '<div class="g"><button type="button" class="a" data-gws="-1" aria-label="الجولة السابقة">' + svg(I.r, 17) + '</button><button type="button" class="t" data-gwp>الجولة ' + (S.gw || "–") + '</button><button type="button" class="a" data-gws="1" aria-label="الجولة التالية">' + svg(I.l, 17) + "</button></div>") +
      '<button type="button" class="l' + (live ? "" : " off") + '" data-gpx="rf" aria-label="تحديث اللايف"><i></i>' + (live ? "لايف " + new Date(S.D.live.updatedAt).toLocaleTimeString("ar-EG-u-nu-latn", { hour: "numeric", minute: "2-digit" }) : "حدّث اللايف") + "</button></div>";
    if (L.length > 1) a += '<div class="gh3"><nav aria-label="' + h.n + '">' + L.map(function (t) { return '<span><button type="button" data-tab="' + esc(t.id) + '"' + (t.id === S.tab ? ' class="on" aria-current="page"' : "") + ">" + esc(t.n) + "</button>" + (t.x ? '<span class="tm-x" data-tmx="' + esc(t.x) + '" role="button" aria-label="شيل المقارنة دي">✕</span>' : "") + "</span>"; }).join("") + "</nav></div>";
    a += "</div>";
    if (hd._h !== a) {
      var sl = $(".gh3 nav"), x = sl ? sl.scrollLeft : 0; hd._h = a; hd.innerHTML = a; sl = $(".gh3 nav");
      if (sl) { sl.scrollLeft = x; var o = sl.querySelector(".on"); if (o) { var ob = o.getBoundingClientRect(), nb = sl.getBoundingClientRect(); if (ob.left < nb.left || ob.right > nb.right) sl.scrollLeft += ob.left < nb.left ? ob.left - nb.left - 40 : ob.right - nb.right + 40; } }
    }
    $$("[data-ghub]", dk).forEach(function (b) {
      var q = HUBS.filter(function (z) { return z.id === b.getAttribute("data-ghub"); })[0], me = q.id === "more" ? !h || h === q : h === q;
      b.hidden = q.id !== "more" && !tabsOf(q).length; b.classList.toggle("on", me); if (me) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
  }

  /* ---------- الرئيسية ---------- */
  function rankOf(T, t) { return 1 + T.filter(function (o) { return o.net > t.net; }).length; }
  function listHtml(T, i) {
    /* أول 6، ولو تيمك بعدهم بيتضاف في الآخر */
    var idx = T.map(function (x, j) { return j; }).slice(0, 6); if (i > 5) idx.push(i);
    return '<div class="cd gl" data-t="ترتيب التيمات">' + idx.map(function (j) { return '<button type="button"' + act("t", T[j].team) + '><span class="n">' + rankOf(T, T[j]) + "</span>" + crest(T[j].team, 29) + "<b>" + esc(T[j].team) + '</b><b class="n">' + n1(T[j].net) + "</b></button>"; }).join("") +
      (idx.length < T.length ? '<button type="button" class="all" data-tab="teams">كل التيمات (' + T.length + ")</button>" : "") + "</div>";
  }
  function home() {
    if (!S.D) return '<div class="cd" style="margin-top:6px">بيحمّل الجولة...</div>';
    var wm = F.WM(), T = F.teamAgg(wm), p = prof(), m = myM(), h = "", i = p ? T.map(function (t) { return t.team; }).indexOf(p.team) : -1;
    if (!T.length) return '<div class="empty">مفيش أعضاء بالفلاتر دي. غيّرها من زرار الفلاتر في صفحة الجولة.</div>';
    var me = T[i > -1 ? i : 0], lead = T[0], r = rankOf(T, me), sec = T.filter(function (t) { return t !== me; })[0], w = lead.net > 0 ? Math.max(0, Math.min(1, me.net / lead.net)) : 0;
    var line = r > 1 ? "المركز " + r + " من " + T.length + "، وفاضل " + (i > -1 ? "لكم " : "") + pts(lead.net - me.net) + " على الصدارة" : !sec ? "المركز الأول" : sec.net === me.net ? "متعادلين في الصدارة مع " + sec.team : "في الصدارة بفرق " + pts(me.net - sec.net) + " عن " + sec.team;
    h += '<div class="cd hr1" data-t="' + esc(me.team) + '"' + act("t", me.team) + '><div class="hrr"><svg width="168" height="168" viewBox="0 0 168 168" aria-hidden="true"><circle cx="84" cy="84" r="72" fill="none" style="stroke:var(--trk)" stroke-width="16"/><circle cx="84" cy="84" r="72" fill="none" style="stroke:var(--ring)" stroke-width="16" stroke-linecap="round" stroke-dasharray="' + (w * 452.4).toFixed(1) + ' 460" transform="rotate(-90 84 84)"/></svg><div><b class="n">' + n1(me.net) + "</b>" + (r > 1 ? "من " + n1(lead.net) : "نقطة") + '</div></div><div class="hrt">' + crest(me.team, 44) + "<b>" + esc(me.team) + "</b><span>" + esc(line) + "</span></div></div>";
    var st = F.ownership(wm), tc = Object.keys(st).map(function (k) { return st[k]; }).filter(function (s) { return s.cap; }).sort(function (a, b) { return b.cap - a.cap; })[0], cn = tc ? F.P(tc.id).n : "-";
    var capT = '<button type="button"' + (tc ? act("p", tc.id) : "") + '><b class="' + (cn.length > 6 ? "sm" : "") + '">' + esc(cn) + "</b>أكتر كابتن</button>";
    if (m) h += '<div class="h3t"><button type="button" class="p1"' + act("m", m.uid) + '><b class="n">' + n1(m.d.net) + '</b>نقاطك وتشكيلتك</button><button type="button" data-tab="members"><b class="n">' + (1 + S.D.members.filter(function (x) { return x.d.net > m.d.net; }).length) + "</b>ترتيبك من " + S.D.members.length + "</button>" + capT + "</div>";
    else h += '<button type="button" class="hcp" data-gpx="profb"><i>' + svg(I.me, 26) + "</i><span><b>اختار تيمك واسمك</b><small>عشان تشوف نقاطك وتشكيلتك هنا</small></span></button>";
    h += listHtml(T, i);
    if (ok("captain")) {
      var ms = S.D.nextDeadline ? S.D.nextDeadline - Date.now() : 0, d = Math.floor(ms / 864e5), hh = Math.floor(ms % 864e5 / 36e5);
      h += '<button type="button" class="hcp" data-tab="captain"><i>' + svg(I.cap, 27) + "</i><span><b>كابتن التيم" + (S.D.nextGw ? " للجولة " + S.D.nextGw : "") + "</b><small>" + (ms > 0 ? "الديدلاين بعد " + ([cnt(d, "يوم", "يومين", "أيام"), cnt(hh, "ساعة", "ساعتين", "ساعات")].filter(Boolean).join(" و") || "أقل من ساعة") : "اختاروا أو راجعوا اختياركم") + "</small></span></button>";
    }
    return h;
  }
  var _ov = R.views.overview;
  R.views.overview = function () { return on() ? home() : S.D ? (_ov ? _ov() : F.vOverview()) : '<div class="empty">بيحمّل البيانات...</div>'; };
  R.views.round = function () { return S.D ? F.vOverview() : '<div class="empty">بيحمّل البيانات...</div>'; };
  var _tt = R.title; R.title = function (t) { return t === "round" ? "ملخص الجولة" : _tt ? _tt(t) : null; };

  /* ---------- لمسات على الصفحات الموجودة ---------- */
  function deco() {
    /* شعار جنب كل تيم أو عضو في القوايم */
    var U = {}; ((S.D && S.D.members) || []).forEach(function (m) { U[m.uid] = m; });
    var teamOf = function (el) { var a = el.getAttribute("data-act"), g = el.getAttribute("data-arg"); return a === "t" ? g : a === "m" && U[g] ? U[g].team : ""; };
    $$('#view .cd.act[data-act="t"],#view .cd.act[data-act="m"],#view .row[data-act="t"]').forEach(function (c) {
      if (c.querySelector(".crs")) return; var rk = c.querySelector(".rk"), t = teamOf(c); if (!rk || !t) return;
      if (rk.parentNode.style.gridTemplateColumns) rk.parentNode.style.gridTemplateColumns = "26px 32px minmax(0,1fr) auto";
      rk.insertAdjacentHTML("afterend", crest(t, c.classList.contains("row") ? 27 : 32));
    });
    if (S.tab === "members" || S.tab === "teams") {
      var L = $$('#view .cd.act[data-act="' + (S.tab === "members" ? "m" : "t") + '"]'), m = myM(), p = prof(), id = S.tab === "members" ? m && String(m.uid) : p && p.team;
      var c = id && L.filter(function (x) { return x.getAttribute("data-arg") === id; })[0];
      /* كارتك أول واحد */
      if (c && !c.classList.contains("fmine")) { c.classList.add("fmine"); if (L[0] !== c) L[0].parentNode.insertBefore(c, L[0]); }
      L = L.filter(function (x) { return x !== c; });
      L.forEach(function (x, i) { x.classList.add("jn"); x.classList.toggle("j1", !i); x.classList.toggle("j9", i === L.length - 1); });
    }
    $$("#view .vsr .tm").forEach(function (t) {
      if (t.querySelector(".crs")) return; var e = t.querySelector(".nm3"); if (!e) return;
      var nm = e.textContent, k = ((S.D && S.D.members) || []).filter(function (x) { return x.team === nm || x.person === nm; })[0];
      t.insertAdjacentHTML("afterbegin", crest(k ? k.team : nm, 58));
    });
  }
  R.cmpDuel = function (r, Q) {
    if (!on()) return "";
    var g = n1(Q.net1 - Q.net2), h = '<div class="gap1">' + (g ? esc(g > 0 ? r.team1Name : r.team2Name) + "&nbsp;قدام بـ " + pts(Math.abs(g)) : "متعادلين") + "</div>";
    var val = function (p) { return p.netWeight * p.points; }, side = function (L) { return (L || []).slice().sort(function (a, b) { return val(b) - val(a) || b.netWeight - a.netWeight; }); };
    var A = side(Q.D.a), Z = side(Q.D.z); if (!A.length && !Z.length) return h;
    var a5 = A.slice(0, 5), z5 = Z.slice(0, 5), mx = Math.max.apply(null, [1].concat(a5.map(val), z5.map(val))), sum = function (L) { return n1(L.reduce(function (s, p) { return s + val(p); }, 0)); };
    var col = function (L, z) { return '<div class="fd-c' + (z ? " z" : "") + '">' + L.map(function (p) { var nm = "<b>" + esc(p.name) + "</b>", v = '<b class="n">' + n1(val(p)) + "</b>"; return '<div class="fd-r"><span>' + (z ? v + nm : nm + v) + '</span><div class="fd-b"><i style="width:' + Math.max(0, val(p) / mx * 100) + '%"></i></div></div>'; }).join("") + "</div>"; };
    return h + '<div class="cd fd" data-t="الأسلحة">' + F.cam("الأسلحة") + "<h4>الأسلحة</h4><p>أعلى اللاعيبة الزيادة عند كل طرف، ونقاطهم × الفارق</p>" + '<div class="fd-g">' + col(a5) + col(z5, 1) + '<button type="button" class="fd-s" data-ctab="a"><span>كل الأسلحة (' + A.length + ')</span><b class="n">' + sum(A) + '</b></button><button type="button" class="fd-s z" data-ctab="z"><span>كل الأسلحة (' + Z.length + ')</span><b class="n">' + sum(Z) + "</b></button></div></div>";
  };
  function cams() {
    $$("#view .cd>.cam").forEach(function (c) {
      var cd = c.parentNode, s = cd.previousElementSibling, n = cd.nextElementSibling;
      if (!s || !s.classList.contains("sec") || (n && !n.classList.contains("sec")) || cd.querySelector(":scope>.ct,:scope>.k") || getComputedStyle(cd).overflow !== "visible") return;
      c.classList.add("up1"); s.classList.add("hascam"); if (s.querySelector("button")) c.classList.add("sh");
    });
  }

  /* ---------- الصفحات الطويلة: قسم قسم ---------- */
  var PAGED = { round: 1, plus: 1, season_t: 1, season_m: 1 }, SEL = {}, mo = null;
  function nameOf(s) { var c = s.cloneNode(true); $$("button", c).forEach(function (b) { b.remove(); }); return c.textContent.replace(/\([^)]*\)/g, "").replace(/[^\u0600-\u06FFa-zA-Z0-9 ]/g, "").trim(); }
  function applyPage() {
    var v = $("#view"); if (!v || !on() || !PAGED[S.tab]) return; var cur = null, sel = SEL[S.tab];
    [].forEach.call(v.children, function (el) { if (el.classList.contains("fpg")) return; if (el.classList.contains("sec")) cur = nameOf(el); var hide = cur !== null && cur !== sel; if (el.classList.contains("fsx") !== hide) el.classList.toggle("fsx", hide); });
  }
  function pager() {
    var v = $("#view"); if (mo) { mo.disconnect(); mo = null; }
    if (!v || !PAGED[S.tab] || !S.D) return;
    var secs = [].filter.call(v.children, function (e) { return e.classList.contains("sec"); }); if (secs.length < 2) return;
    var N = secs.map(nameOf); if (N.indexOf(SEL[S.tab]) < 0) SEL[S.tab] = N[0];
    secs[0].insertAdjacentHTML("beforebegin", '<div class="fpg">' + N.map(function (n) { return '<button type="button" data-fpg="' + esc(n) + '" class="' + (n === SEL[S.tab] ? "on" : "") + '">' + esc(n) + "</button>"; }).join("") + "</div>");
    applyPage();
    if (window.MutationObserver) { mo = new MutationObserver(applyPage); mo.observe(v, { childList: true }); }
  }

  /* ---------- المزيد ---------- */
  function moreHtml() {
    var p = prof(), used = {}, row = function (a, n, s) { return '<button type="button" ' + a + "><span>" + esc(n) + (s ? "<small>" + esc(s) + "</small>" : "") + "</span>" + svg(I.l, 18) + "</button>"; };
    HUBS.forEach(function (h) { h.t.forEach(function (t) { used[t[0]] = 1; }); });
    var h = '<button type="button" class="ac1" data-ggo="profb">' + (p ? crest(p.team, 50) : svg(I.me, 40)) + "<span><b>" + esc(p ? p.person : "زائر") + "</b><small>" + (p ? "تيم " + esc(p.team) + "، دوس للتغيير" : "دوس واختار تيمك واسمك") + "</small></span></button>";
    var big = tabsOf(HUBS[4]).map(function (t) { return [t.id, t.n, I.gw]; }).concat(ok("tournaments") ? [["tournaments", "البطولات", "M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3 5M17 6h3c0 3-1 5-3 5M12 15v4M8 20h8"]] : [], ok("plus") ? [["plus", "التحليلات", "M4 17l5-6 4 3 7-9M20 5v5M20 5h-5"]] : []);
    h += '<div class="ac2">' + big.map(function (t) { return '<button type="button" data-ggt="' + t[0] + '">' + svg(t[2], 25) + esc(t[1]) + "</button>"; }).join("") + "</div>";
    h += '<div class="sec">الإضاءة</div><div class="sg"><button type="button" data-gth="light" class="' + (S.theme !== "dark" ? "on" : "") + '">فاتح</button><button type="button" data-gth="dark" class="' + (S.theme === "dark" ? "on" : "") + '">غامق</button></div>';
    var more = R.tabs.filter(function (t) { return !used[t.id] && ok(t.id); });
    if (more.length) h += '<div class="sec">صفحات تانية</div><div class="acg">' + more.map(function (t) { return row('data-ggt="' + esc(t.id) + '"', t.name); }).join("") + "</div>";
    h += '<div class="sec">أدوات سريعة</div><div class="acg">' + [["cam", "تصوير الصفحة"], ["cmp2", "مقارنة عضوين"], ["wi", "ماذا لو"], ["wa", "ملخص للواتساب"]].map(function (x) { return row('data-lact="' + x[0] + '"', x[1]); }).join("") + "</div>";
    var tl = $$("#drawer .tl[id]").filter(function (b) { return b.id !== "profb" && !hid(b); });
    if (tl.length) h += '<div class="sec">الإعدادات</div><div class="acg">' + tl.map(function (b) { var t = b.textContent.replace(/[⛶]/g, "").trim(), k = t.match(/^([^(]+)\(([^)]*)\)?/); return row('data-ggo="' + esc(b.id) + '"', k ? k[1].trim() : t, k ? k[2] : ""); }).join("") + "</div>";
    return h;
  }
  function closeAll() { S.stack.length = 0; F.paintSheet(); }
  function hit(id) { if (id === "profb" && F.openProfile) { F.openProfile(); return; } var b = document.getElementById(id); if (b) b.click(); }

  var _click = R.click;
  R.click = function (e) {
    var t = e.target, b; if (!t.closest) return _click ? _click(e) : false;
    if (t.closest("[data-ttg]")) { root.classList.toggle("ttopen"); return true; }
    if ((b = t.closest("[data-ghub]"))) {
      var id = b.getAttribute("data-ghub"); if (id === "more") { F.push("المزيد", moreHtml(), "more"); return true; }
      var h = HUBS.filter(function (z) { return z.id === id; })[0], L = tabsOf(h).map(function (x) { return x.id; }), g = L.indexOf(LAST[id]) > -1 ? LAST[id] : L[0];
      if (g === S.tab) window.scrollTo({ top: 0, behavior: "smooth" }); else if (g) F.setTab(g);
      return true;
    }
    if ((b = t.closest("[data-gpx]"))) { hit(b.getAttribute("data-gpx")); return true; }
    if ((b = t.closest("[data-ggo]"))) { var go = b.getAttribute("data-ggo"); closeAll(); setTimeout(function () { hit(go); }, 40); return true; }
    if ((b = t.closest("[data-ggt]"))) { var tb = b.getAttribute("data-ggt"); closeAll(); F.setTab(tb); return true; }
    if ((b = t.closest("[data-gth]"))) { if (b.getAttribute("data-gth") !== S.theme) hit("th"); $$("[data-gth]").forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-gth") === S.theme); }); return true; }
    if ((b = t.closest("[data-fpg]"))) {
      SEL[S.tab] = b.getAttribute("data-fpg"); $$("[data-fpg]").forEach(function (x) { x.classList.toggle("on", x === b); }); applyPage();
      var y = $(".fpg").getBoundingClientRect().top + window.scrollY - hd.offsetHeight + 50; if (window.scrollY > y) window.scrollTo(0, Math.max(0, y));
      return true;
    }
    return _click ? _click(e) : false;
  };
  var _ra = R.afterRender;
  R.afterRender = function () {
    if (_ra) _ra();
    try {
      if (on()) { if (S.tab === "overview") { var o = $("#vhero"); if (o) o.remove(); } deco(); pager(); paint(); }
      else { root.removeAttribute("data-ftab"); if (S.tab === "round") setTimeout(function () { F.setTab("overview"); }, 0); }
      cams();
    } catch (e) { console.error(e); }
  };
  if (window.MutationObserver) {
    new MutationObserver(function () { F.render(); }).observe(root, { attributes: true, attributeFilter: ["data-skin"] });
    var w8 = 0; new MutationObserver(function () { if (!w8) w8 = setTimeout(function () { w8 = 0; paint(); }, 60); }).observe($("#drawer"), { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "hidden"] });
  }
  F.render();
})();
