/* fresh.js - الشكل "عصري" (بيتحمّل آخر ملف، بعد ui.js)
   بلوكات ألوان كبيرة + شريط تنقل تحت + ملخص بيبدأ بتيمك + "قصاد بعض" في المقارنة + كارتك أول واحد في الأعضاء.
   كله عرض بس: الأرقام كلها جاية من دوال التطبيق نفسها، ومفيش حساب ولا طلب للسيرفر هنا.
   بيشتغل لما الشكل المختار يبقى "عصري"؛ لو رجعت لأي شكل تاني من القايمة بيختفي لوحده. */
(function () {
  "use strict";
  var F = window.__fc; if (!F) return;
  var R = F.R, S = F.S, $ = F.$, $$ = F.$$, esc = F.esc, act = F.act, root = document.documentElement;
  function on() { return root.getAttribute("data-skin") === "fresh"; }
  function prof() { try { var p = JSON.parse(localStorage.getItem("fc_profile") || "null"); return p && p.team && p.entryId ? p : null; } catch (e) { return null; } }
  function n1(x) { return Math.round((Number(x) || 0) * 10) / 10; }
  /* "34 نقطة" / "5 نقاط" / "نقطة" */
  function pts(n) { n = n1(n); if (n === 1) return "نقطة"; if (n === 2) return "نقطتين"; return '<span class="n">' + n + "</span> " + (n >= 3 && n <= 10 ? "نقاط" : "نقطة"); }

  var X = "html[data-skin=fresh]";
  var CSS = [
    /* ---------- إصلاحات لكل الأشكال ---------- */
    /* زرار الكاميرا كان راكب على أول رقم في الكارت: بيطلع جنب عنوان القسم */
    ".cd>.cam.up1{top:-42px;inset-inline-end:0}.cd>.cam.up1.sh{inset-inline-end:58px}.sec.hascam{min-height:34px}",
    ".cd.hero .hr{padding-inline-end:0}.cd.hero>.k{padding-inline-end:44px}",
    /* اسم التطبيق كان مكتوب مرتين في القايمة */
    "#drawer .dh{position:absolute;top:calc(8px + var(--safe-t));inset-inline-end:10px;padding:0;z-index:2}#drawer .dh>.mk,#drawer .dh>span{display:none}#drawer .fc-brand{padding-top:12px}",
    "@media(min-width:1000px){#drawer .dh{display:none}}",
    "#fnav{display:none}.ttg{display:none!important}",

    /* ---------- الألوان ---------- */
    X + "{--ac:#5B3DF5!important;--on:#fff;--or:#FF9B71;--sky:#B9DDFF;--ink:#17142A;--r:28px;--sh:none}",
    X + "[data-theme=light]{--bg:#EFEEF5;--s1:#fff;--s2:#F6F5FB;--s3:#E9E6F6;--ln:#E4E1F0;--tx:#17142A;--mu:#5E5974;--act:#5B3DF5!important;--ng:#B93815;--dr:#fff;--scrim:rgba(23,20,42,.5);--lil:#DCD6FA;--nav:#17142A;--pitch:#1F7A4A}",
    X + "[data-theme=dark]{--bg:#14112A;--s1:#231F3D;--s2:#2B2649;--s3:#363059;--ln:#37315A;--tx:#F5F3FF;--mu:#B3ADCB;--act:#B9AAFF!important;--ng:#FF9B71;--dr:#1C1833;--scrim:rgba(8,6,20,.72);--lil:#3B3560;--nav:#2C2748;--pitch:#17593A}",
    X + "," + X + " body{font-family:'Readex Pro','Rubik',system-ui,sans-serif}" + X + " body{letter-spacing:0}",

    /* ---------- الهيكل ---------- */
    X + " .bar{background:var(--bg);border-bottom:0;-webkit-backdrop-filter:none;backdrop-filter:none;padding-inline:14px;gap:8px}",
    X + " .bar h1{font-size:23px;font-weight:600}",
    X + " .bar .ib{background:var(--s1);border-radius:50%}",
    X + " .ctx{padding:8px 14px 2px}" + X + " main{padding-inline:14px}",
    X + " .gw{border:0;border-radius:99px;padding:2px}" + X + " .ctx>.ib{background:var(--s1);border-radius:50%;width:40px;height:40px}",
    X + " .cd{border:0}" + X + " .g2 .cd," + X + " .tile{border-radius:24px}" + X + " .cd.act{border-radius:24px}",
    X + " .sec{font-size:16px;font-weight:600;color:var(--tx);margin:22px 6px 10px}" + X + " .scam," + X + " .cam{border-radius:50%;background:var(--s3)}",
    X + " .sec .cam," + X + " .sec .scam," + X + " .cam.up1{background:var(--s1)}",
    X + " .btn," + X + " .pk," + X + " .sr," + X + " .tm-in," + X + " .sd-in,html[data-skin=fresh] #capRoot .cp-in{border-radius:99px}" + X + " textarea.tm-in{border-radius:22px}",
    X + " .sg{border:0;border-radius:99px}" + X + " .sg button{border-radius:99px;min-height:40px}" + X + " .sg button.on{background:var(--ink);color:#fff}" + X + "[data-theme=dark] .sg button.on{background:var(--ac)}",
    X + " .chips button{border:0;height:42px}" + X + " .chips button.on{background:var(--ink);color:#fff}" + X + "[data-theme=dark] .chips button.on{background:var(--ac)}",
    X + " .rk{width:36px;height:36px;border-radius:50%}" + X + " .f1 .rk{background:var(--or);color:var(--ink)}",
    X + " .bb{height:12px}" + X + " .tw{border:0;border-radius:24px}" + X + " .hs div{border:0;border-radius:20px}",
    X + " input[type=checkbox]:checked{background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E\")}",
    X + " .ls-t{border:0;border-radius:24px}" + X + " .tb{border-radius:18px}" + X + " .sub button{border-radius:99px}" + X + " .dots{visibility:hidden}",
    X + " .pitch{border-radius:28px}",
    X + " input[type=checkbox]:not(:checked){border-color:var(--mu)}#capRoot .sd{margin:0}" + X + " #capRoot .cp-st{margin-top:10px}",
    X + " .hero{color:#fff;background:#5B3DF5}" + X + " .hero:after{display:none}" + X + " .hero .k{color:#fff}" + X + " .hero .hg{background:#fff;color:#3A20C4}" + X + " .hero .cam," + X + " .fh .cam{background:#7258FF;color:#fff}",

    /* ---------- الجداول: الأدوات في زرار واحد ---------- */
    X + " .ttg{display:inline-block!important;min-height:36px;padding:0 14px}" + X + " .tt1{width:100%;align-items:center}" + X + " .tt1 .ttg{margin-inline-start:auto}" + X + " .tt2{display:none}" + X + ".ttopen .tt2{display:flex}",
    X + " .gt th{white-space:normal;line-height:1.35;padding:10px 7px}" + X + " .gt td{padding:9px 8px}" + X + " .gt .rk{margin-inline:auto}",
    X + " .tt2 .chip{min-height:36px;padding-inline:13px}" + X + " .chip.on{border-color:transparent;background:var(--ac);color:#fff}",

    /* ---------- الملخص ---------- */
    X + " .fh{background:#5B3DF5;color:#fff;border-radius:34px;padding:20px 22px;margin-top:10px}",
    ".fh-t{display:flex;align-items:center;gap:10px;padding-inline-end:44px}.fh-t b{font-size:22px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}.fh-t span{flex:none;padding:5px 13px;border-radius:99px;background:#fff;color:#3A20C4;font-weight:600;font-size:13px}",
    ".fh-v{font-size:88px;font-weight:600;line-height:1.08;letter-spacing:-3px;margin:8px 0 12px;text-align:start}.fh-v .n{display:inline-block}",
    ".fh-p{height:10px;border-radius:9px;background:#8A73FF;overflow:hidden}.fh-p i{display:block;height:100%;border-radius:9px;background:#fff}",
    ".fh-f{display:flex;justify-content:space-between;gap:10px;margin-top:8px;font-size:13.5px}",
    ".fq{display:grid;grid-template-columns:1.35fr 1fr;gap:10px;margin-top:10px}.fq button{border:0;border-radius:28px;padding:16px 18px;min-height:122px;display:flex;flex-direction:column;justify-content:space-between;text-align:start;color:#17142A;background:#FF9B71}.fq button+button{background:#B9DDFF}",
    ".fq em{font-style:normal;font-weight:500}.fq span{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;font-size:13px}.fq b{font-size:44px;font-weight:600;line-height:1}",
    X + " .fpd{border-radius:34px;margin-top:10px;padding:16px 16px 14px}.fpd-h{display:flex;align-items:center;gap:8px;padding-inline-end:42px}.fpd-h b{font-size:17px;font-weight:600;flex:1}.fpd-h button{border:0;background:none;color:var(--act);font-weight:600;min-height:40px;padding:0 6px}",
    ".fpd-c{display:grid;gap:7px;align-items:end;margin-top:8px}.fpd-c button{border:0;background:none;padding:0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px;color:var(--tx)}.fpd-c b{font-size:14px;font-weight:600}.fpd-c i{font-style:normal;width:100%;box-sizing:border-box;padding-top:8px;border-radius:16px;background:var(--lil);font-size:17px;font-weight:600;text-align:center}.fpd-c span{font-size:11.5px;line-height:1.3;height:2.6em;max-width:100%;overflow:hidden;overflow-wrap:anywhere;text-align:center}.fpd-c .me i{background:#5B3DF5;color:#fff}.fpd-c .me span{font-weight:600}",
    X + ' [data-act].mine-t{background:color-mix(in srgb,var(--ac) 12%,var(--s1))!important;box-shadow:none!important}' + X + " .cd .row.mine-t{margin-inline:-10px;padding-inline:10px;border-radius:18px;border-top-color:transparent}",
    X + " .fpd-c button.mine-t," + X + " .fq button.mine-t{background:none!important}" + X + " .fq button.mine-t{background:#FF9B71!important}" + X + " .fq button+button.mine-t{background:#B9DDFF!important}" + X + " .fh.mine-t{background:#5B3DF5!important}" + X + " .fh .fh-t.mine-t{background:none!important}",

    /* ---------- الأعضاء: كارتك الأول ---------- */
    X + " .cd.act.fmine{background:#5B3DF5!important;color:#fff;border-radius:34px;padding:20px;margin-bottom:12px;--mu:#E4DEFF;--act:#fff!important;--ng:#fff;--s3:#7258FF;--ln:#7E66FF;--ac:#fff!important}",
    X + " .cd.fmine:before{display:none!important}" + X + " .cd.fmine .rk{background:#fff;color:#3A20C4}" + X + " .cd.fmine b{font-size:18px}" + X + " .cd.fmine .pt{font-size:40px}" + X + " .cd.fmine .chip.ac{background:#7258FF;color:#fff}",
    X + " .cd.mine-me:before{color:#fff}",

    /* ---------- المقارنة ---------- */
    X + " .vsr{grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px}" + X + " .vsr .vsc{display:none}",
    X + " .vsr .cd+.cd{margin-top:0}" + X + " .vsr .cd.tm{border-radius:34px;padding:18px;text-align:start;min-width:0}" + X + " .tm:before{display:none}",
    X + " .vsr .cd.tm.b{background:#5B3DF5;color:#fff;--mu:#E9E4FF;--ln:#8A73FF;--ng:#fff}" + X + " .vsr .cd.tm:not(.b){background:#FF9B71;color:#17142A;--mu:#3B2A2E;--ln:#D97F58;--ng:#17142A}",
    X + " .vsr .tm .nm3{font-size:18px;font-weight:600;color:inherit;line-height:1.35;overflow-wrap:anywhere}" + X + " .vsr .tm .cp3{color:inherit}" + X + " .vsr .tm .sc," + X + " .vsr .tm.b .sc{color:inherit;font-size:54px;line-height:1.15;letter-spacing:-2px;text-align:right}",
    X + " .vsr .mini2{flex-wrap:wrap;gap:2px 10px;font-size:12px}",
    X + " .bb i.l{border-radius:99px}",
    X + " .fd{border-radius:34px;padding:18px 16px 16px;margin-bottom:10px}.fd h4{margin:0;font-size:18px;font-weight:600}.fd p{margin:2px 0 14px;font-size:13px;color:var(--mu)}",
    ".fd-g{display:grid;grid-template-columns:1fr 1fr;gap:12px 6px;align-items:start}.fd-c{display:grid;gap:13px;min-width:0}.fd-r>span{display:flex;justify-content:space-between;align-items:baseline;gap:6px;padding:0 4px 4px}.fd-r b{font-size:14.5px;font-weight:600;min-width:0;overflow-wrap:anywhere}.fd-r b.n{font-size:17px;overflow-wrap:normal}",
    ".fd-b{height:14px;border-radius:9px;background:var(--s3);display:flex;justify-content:flex-end}.fd-b i{display:block;height:100%;border-radius:9px;background:#5B3DF5}.fd-c.z .fd-b{justify-content:flex-start}.fd-c.z .fd-b i{background:#FF9B71}",
    X + "[data-theme=dark] .fd-c:not(.z) .fd-b i{background:#8A73FF}",
    ".fd-s{display:flex;justify-content:space-between;align-items:center;gap:6px;min-height:46px;padding:0 15px;border:0;border-radius:99px;background:#DCD6FA;color:#17142A;font-size:13px;width:100%}.fd-s b{font-size:19px;font-weight:600}.fd-s.z{background:#FFDCCB}",

    /* ---------- الكبتنة والبطولات ---------- */
    X + " #capRoot .cp-st{color:#fff;background:#5B3DF5;border-radius:34px}" + X + " #capRoot .cp-st:after{display:none}" + X + " #capRoot .cp-st .k{color:#fff}" + X + " #capRoot .cp-cd{background:#fff;color:#3A20C4}" + X + " #capRoot .cp-blk{border:0;border-radius:24px}" + X + " #capRoot .cp-m{border-radius:99px;min-height:46px}",
    X + " .tm-gph:not(.sm){background:#5B3DF5;color:#fff}" + X + " .tm-tie," + X + " .tm-rd," + X + " .tm-stg," + X + " .tm-adm," + X + " .tm-du{border-radius:22px}" + X + " .tm-dr{border-radius:18px}" + X + " .tm-champ{background:#FF9B71;color:#17142A;border-radius:28px}",

    /* ---------- شريط التنقل ---------- */
    "@media(max-width:999px){" + X + " #fnav{display:grid;position:fixed;z-index:35;left:12px;right:12px;bottom:calc(12px + var(--safe-b));max-width:560px;margin-inline:auto;height:68px;padding:6px;border-radius:99px;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);background:var(--nav)}" +
      X + " main{padding-bottom:calc(104px + var(--safe-b))}" + X + " .bar #all{display:none}" + X + " .sheet main{padding-bottom:calc(28px + var(--safe-b))}" +
      X + " #toasts{bottom:calc(92px + var(--safe-b))}" + X + " .tm-bar{bottom:calc(84px + var(--safe-b))}" + X + " .embed{height:calc(100vh - 150px - var(--safe-t))}" + X + " #trPill{bottom:calc(86px + var(--safe-b))!important}}",
    "#fnav button{border:0;padding:0;border-radius:99px;background:none;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11.5px;font-weight:500}#fnav button[hidden]{display:none}#fnav button.on{background:#5B3DF5}#fnav button:focus-visible{outline:2px solid #fff;outline-offset:-4px;border-radius:99px}",
    "body.kiosk #fnav,.kiosk #fnav{display:none!important}"
  ];
  var st = document.createElement("style"); st.id = "freshCss"; st.textContent = CSS.join("\n"); document.head.appendChild(st);

  /* ---------- شريط التنقل ---------- */
  var NAV = [["overview", "الملخص", "M4 11l8-7 8 7v9h-5v-6H9v6H4z"], ["cmp", "المقارنة", "M8 4L4 8l4 4M4 8h12M16 12l4 4-4 4M20 16H8"], ["captain", "الكبتنة", "M4 8l4 4 4-7 4 7 4-4-2 11H6z"], ["tournaments", "البطولات", "M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3 5M17 6h3c0 3-1 5-3 5M12 15v4M8 20h8"], ["", "المزيد", "M5 6h5v5H5zM14 6h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"]];
  var nav = document.createElement("nav"); nav.id = "fnav"; nav.setAttribute("aria-label", "الأقسام");
  nav.innerHTML = NAV.map(function (x) { return '<button type="button" ' + (x[0] ? 'data-tab="' + x[0] + '"' : "data-fmore") + '><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + x[2] + '"/></svg><span>' + x[1] + "</span></button>"; }).join("");
  document.body.appendChild(nav);
  function paintNav() {
    var hit = false;
    $$("[data-tab]", nav).forEach(function (b) {
      var id = b.getAttribute("data-tab"), d = $('#drawer [data-tab="' + id + '"]');
      /* لو الأدمن قافل التبويب (الصلاحيات) بيختفي من هنا كمان */
      b.hidden = !d || d.hidden || d.style.display === "none";
      var o = S.tab === id || (id === "cmp" && String(S.tab).indexOf("tmcmp:") === 0); if (o) hit = true;
      b.classList.toggle("on", o); if (o) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    $("[data-fmore]", nav).classList.toggle("on", !hit);
  }

  /* ---------- الملخص ---------- */
  function overview() {
    var v = $("#view"); if (!v || S.tab !== "overview" || !S.D || $("#ffh")) return;
    var wm = F.WM(), T = F.teamAgg(wm); if (!T.length) return;
    var p = prof(), i = p ? T.map(function (t) { return t.team; }).indexOf(p.team) : -1, mine = i > -1, me = T[mine ? i : 0], lead = T[0], sec = T[1];
    var rk = T.map(function (t) { return 1 + T.filter(function (o) { return o.net > t.net; }).length; }), k = mine ? i : 0, first = rk[k] === 1;
    var foot = !first ? "<span>فاضلك " + pts(lead.net - me.net) + "</span><span>" + esc(lead.team) + ' <span class="n">' + n1(lead.net) + "</span></span>"
      : sec ? "<span>" + (sec.net === me.net ? "متعادل في الصدارة" : "متقدم بـ " + pts(me.net - (k === 0 ? sec : lead).net)) + "</span><span>" + esc((k === 0 ? sec : lead).team) + ' <span class="n">' + n1((k === 0 ? sec : lead).net) + "</span></span>" : "";
    var w = lead.net > 0 ? Math.max(0, Math.min(100, me.net / lead.net * 100)) : 0;
    var h = '<div class="cd fh" id="ffh" data-t="' + esc(me.team) + '">' + F.cam(me.team) + '<div class="fh-t act"' + act("t", me.team) + "><b>" + esc(me.team) + "</b><span>" + (first ? "المتصدر" : 'المركز <span class="n" style="all:unset">' + rk[k] + "</span>") + '</span></div><div class="fh-v"><b class="n" style="font-weight:600">' + n1(me.net) + '</b></div><div class="fh-p"><i style="width:' + w + '%"></i></div><div class="fh-f">' + foot + "</div></div>";
    var m = p && wm.filter(function (x) { return String(x.entryId) === String(p.entryId); })[0];
    if (m) {
      var mr = 1 + wm.filter(function (x) { return x.d.net > m.d.net; }).length;
      h += '<div class="fq"><button type="button"' + act("m", m.uid) + '><em>نقاطك إنت</em><span><b class="n">' + n1(m.d.net) + '</b>المركز ' + mr + " من " + wm.length + '</span></button><button type="button"' + act("t", me.team) + "><em>لسه هيلعبوا لتيمك</em><span>" + (S.D.live ? '<b class="n">' + me.left + "</b>لاعب" : "حدّث اللايف") + "</span></button></div>";
    }
    /* أول 6 تيمات، ولو تيمك مش فيهم بياخد آخر عمود. الطول بيعبّر عن الترتيب */
    var idx = T.map(function (x, j) { return j; }).slice(0, 6); if (mine && i > 5) idx[5] = i;
    if (T.length > 1) h += '<div class="cd fpd" data-t="ترتيب التيمات">' + F.cam("ترتيب التيمات") + '<div class="fpd-h"><b>ترتيب التيمات</b><button type="button" data-tab="teams">الكل</button></div><div class="fpd-c" style="grid-template-columns:repeat(' + idx.length + ',minmax(0,1fr))">' + idx.map(function (j, c) {
      var tie = idx.map(function (q) { return rk[q]; }).indexOf(rk[j]);
      return '<button type="button" class="' + (mine && j === i ? "me" : "") + '"' + act("t", T[j].team) + '><b class="n">' + n1(T[j].net) + '</b><i style="height:' + (168 - tie * 22) + 'px" class="n">' + rk[j] + "</i><span>" + esc(T[j].team) + "</span></button>";
    }).join("") + "</div></div>";
    var old = $("#vhero"); if (old) old.remove();
    v.insertAdjacentHTML("afterbegin", h);
    /* القايمة القديمة تتشال بس لو كل التيمات ظاهرة فوق */
    if (T.length > 1 && T.length <= 6) $$('.cd[data-t="ترتيب التيمات"]', v).forEach(function (c) { if (c.classList.contains("fpd")) return; var s = c.previousElementSibling; if (s && s.classList.contains("sec")) s.remove(); c.remove(); });
  }

  /* ---------- الأعضاء (بطاقات): كارتك أول واحد ---------- */
  function mineFirst() {
    if (S.tab !== "members" || !S.D || $(".fmine")) return;
    var p = prof(); if (!p) return;
    var m = S.D.members.filter(function (x) { return String(x.entryId) === String(p.entryId); })[0]; if (!m) return;
    var L = $$('#view .cd.act[data-act="m"]'), c = L.filter(function (x) { return x.getAttribute("data-arg") === String(m.uid); })[0];
    if (!c) return;
    c.classList.add("fmine"); if (L[0] !== c) L[0].parentNode.insertBefore(c, L[0]);
  }

  /* ---------- المقارنة: الأسلحة قصاد بعض ---------- */
  R.cmpDuel = function (r, Q) {
    if (!on()) return "";
    var val = function (p) { return p.netWeight * p.points; };
    var side = function (L) { return (L || []).slice().sort(function (a, b) { return val(b) - val(a) || b.netWeight - a.netWeight; }); };
    var A = side(Q.D.a), Z = side(Q.D.z); if (!A.length && !Z.length) return "";
    var a5 = A.slice(0, 5), z5 = Z.slice(0, 5), mx = Math.max.apply(null, [1].concat(a5.map(val), z5.map(val)));
    var sum = function (L) { return n1(L.reduce(function (s, p) { return s + val(p); }, 0)); };
    var col = function (L, z) {
      return '<div class="fd-c' + (z ? " z" : "") + '">' + L.map(function (p) {
        var nm = "<b>" + esc(p.name) + "</b>", v = '<b class="n">' + n1(val(p)) + "</b>";
        return '<div class="fd-r"><span>' + (z ? v + nm : nm + v) + '</span><div class="fd-b"><i style="width:' + Math.max(0, val(p) / mx * 100) + '%"></i></div></div>';
      }).join("") + "</div>";
    };
    return '<div class="cd fd" data-t="الأسلحة">' + F.cam("الأسلحة") + "<h4>الأسلحة</h4><p>أعلى اللاعيبة الزيادة عند كل طرف، ونقاطهم × الفارق</p>" +
      '<div class="fd-g">' + col(a5) + col(z5, 1) +
      '<button type="button" class="fd-s" data-ctab="a"><span>كل الأسلحة (' + A.length + ')</span><b class="n">' + sum(A) + '</b></button><button type="button" class="fd-s z" data-ctab="z"><span>كل الأسلحة (' + Z.length + ')</span><b class="n">' + sum(Z) + "</b></button></div></div>";
  };

  /* ---------- الكاميرا جنب عنوان القسم ---------- */
  function cams() {
    $$("#view .cd>.cam").forEach(function (c) {
      var cd = c.parentNode, s = cd.previousElementSibling, n = cd.nextElementSibling;
      if (!s || !s.classList.contains("sec") || (n && !n.classList.contains("sec")) || cd.querySelector(":scope>.ct,:scope>.k") || getComputedStyle(cd).overflow !== "visible") return;
      c.classList.add("up1"); s.classList.add("hascam"); if (s.querySelector("button")) c.classList.add("sh");
    });
  }

  var _ra = R.afterRender;
  R.afterRender = function () {
    if (_ra) _ra();
    try { if (on()) { overview(); mineFirst(); } cams(); paintNav(); } catch (e) { console.error(e); }
  };
  var _click = R.click;
  R.click = function (e) {
    var t = e.target;
    if (t.closest && t.closest("[data-ttg]")) { root.classList.toggle("ttopen"); return true; }
    if (t.closest && t.closest("[data-fmore]")) { var a = $("#all"); if (a) a.click(); return true; }
    return _click ? _click(e) : false;
  };
  if (window.MutationObserver) {
    new MutationObserver(function () { F.render(); }).observe(root, { attributes: true, attributeFilter: ["data-skin"] });
    /* الصلاحيات بتيجي من السيرفر بعد الرسم: الشريط بيتظبط معاها */
    var dr = $("#drawer"), w8 = 0; if (dr) new MutationObserver(function () { if (!w8) w8 = setTimeout(function () { w8 = 0; paintNav(); }, 60); }).observe(dr, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "hidden"] });
  }
  F.render();
})();
