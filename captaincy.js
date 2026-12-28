/* captaincy.js - تبويب "كبتنة التيمات" (كل تبويب سكربت مستقل)
   الطريقة من سكربت Costa Fantasy: التيم يختار نفسه ويختار الكابتن ويكتب الباسورد ويأكد، ولوحة الكباتن بالمجموعات
   والتيمات اللي لسه ماكبتنتش. الإضافة هنا: الكبتنة جولة بجولة وبتتحسب تلقائي ×2/×3 في نقاط التيم.
   الباك إند: Captain.gs (?api=capInfo / capSave / capLock / capInit / capClear) و CaptainBulk.gs (capGw / capBulkAll / capBulk). الأدمن بيستخدم ADMIN_KEY. */
(function () {
  "use strict";
  var F = window.__fc, R = F.R, S = F.S, esc = F.esc;
  var ROOT = document.createElement("div"); ROOT.id = "capRoot";
  var ST = { info: null, err: "", loading: false, team: "", sel: {}, pwd: "", show: false, grp: "__all", sk: "team", sd: 1, admin: "", busy: false, off: 0, vg: 0, hp: false, hist: {}, hbusy: 0 };
  var wasCap = false, tmr = 0;
  /* بيفتكر آخر تيم وآخر مجموعة اتفتحت وآخر اختيارات كابتن (حتى لو لسه ماتأكدتش) */
  try {
    var _ui = JSON.parse(localStorage.getItem("fc_capui") || "null");
    if (_ui) { if (_ui.team) ST.team = _ui.team; if (_ui.grp) ST.grp = _ui.grp; if (_ui.sk) ST.sk = _ui.sk; if (_ui.sd) ST.sd = _ui.sd; }
  } catch (e) {}
  function persistUI() {
    try {
      localStorage.setItem("fc_capui", JSON.stringify({ team: ST.team, grp: ST.grp, sk: ST.sk, sd: ST.sd }));
      var gw = ST.info && ST.info.gw;
      if (ST.team && gw) localStorage.setItem("fc_capdraft", JSON.stringify({ gw: gw, team: ST.team, sel: ST.sel }));
    } catch (e) {}
  }
  /* أعمدة لوحة الكباتن: تشيك بوكس لكل عمود، واختيارك بيتحفظ في الجهاز */
  var COLS = [{ k: "team", l: "التيم" }, { k: "contest", l: "المسابقة" }, { k: "cap", l: "الكابتن" }, { k: "time", l: "التوقيت" }];
  var CV = { team: 1, contest: 1, cap: 1, time: 1 };
  try { var _cv = JSON.parse(localStorage.getItem("fc_capcols") || "null"); if (_cv) COLS.forEach(function (c) { if (_cv[c.k] != null) CV[c.k] = _cv[c.k] ? 1 : 0; }); } catch (e) {}
  function saveCols() { try { localStorage.setItem("fc_capcols", JSON.stringify(CV)); } catch (e) {} }
  function when(ts, fallback) { return (F.when && ts ? F.when(ts) : "") || fallback || ""; }

  (function () {
    var st = document.createElement("style"); st.id = "capCss";
    st.textContent =
      "#capRoot .cp-st{position:relative;overflow:hidden;padding:20px;border:0;color:#0B0F19;background:linear-gradient(135deg,color-mix(in srgb,var(--ac) 92%,#fff),color-mix(in srgb,var(--ac) 45%,#6D5BF0))}" +
      "#capRoot .cp-st:after{content:'';position:absolute;inset:auto -40px -60px auto;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.22)}" +
      "#capRoot .cp-st .k{font-size:13px;font-weight:500;color:rgba(11,15,25,.72)}" +
      "#capRoot .cp-hr{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px;position:relative;z-index:1}" +
      "#capRoot .cp-hn{font-size:28px;font-weight:700}" +
      "#capRoot .cp-chip{display:inline-flex;align-items:center;padding:5px 12px;border-radius:99px;font-size:12.5px;font-weight:600}" +
      "#capRoot .cp-chip.ok{background:rgba(11,15,25,.85);color:#B8F34B}#capRoot .cp-chip.no{background:rgba(11,15,25,.85);color:#FF8A8A}" +
      "#capRoot .cp-chip.ac{background:color-mix(in srgb,var(--ac) 22%,transparent);color:var(--act)}" +
      "#capRoot .cp-cd{display:inline-block;margin-top:10px;padding:5px 12px;border-radius:99px;background:rgba(11,15,25,.14);font-size:13px;font-weight:500;position:relative;z-index:1}" +
      "#capRoot .cp-adm{position:absolute;top:14px;inset-inline-end:14px;z-index:2}" +
      "#capRoot .cp-step{font-size:13px;font-weight:600;color:var(--act);margin:16px 0 8px;display:flex;align-items:center;gap:8px}" +
      "#capRoot .cp-step i{width:22px;height:22px;border-radius:7px;background:var(--ac);color:var(--on,#0B0F19);display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:700}" +
      "#capRoot .cp-in{width:100%;height:48px;padding:0 14px;border-radius:14px;border:1.5px solid var(--ln);background:var(--s1);color:var(--tx);font:inherit;font-size:15px;outline:none}" +
      "#capRoot .cp-in:focus{border-color:var(--ac)}" +
      "#capRoot .cp-pw{position:relative}#capRoot .cp-pw .cp-in{padding-inline-end:48px}" +
      "#capRoot .cp-eye{position:absolute;top:50%;inset-inline-end:8px;transform:translateY(-50%);width:34px;height:34px;border:0;border-radius:10px;background:transparent;color:var(--mu);display:grid;place-items:center;cursor:pointer}" +
      "#capRoot .cp-blk{margin-top:12px;padding:12px;border-radius:16px;border:1px solid var(--ln);background:var(--s2)}" +
      "#capRoot .cp-bh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}" +
      "#capRoot .cp-note{font-size:12.5px;color:var(--mu);margin-bottom:8px}#capRoot .cp-note b{color:var(--tx)}" +
      "#capRoot .cp-mem{display:flex;flex-wrap:wrap;gap:8px}" +
      "#capRoot .cp-m{min-height:42px;padding:8px 14px;border-radius:12px;border:1.5px solid var(--ln);background:var(--s1);color:var(--tx);font:inherit;font-size:14px;cursor:pointer;transition:transform .15s,background-color .2s,border-color .2s}" +
      "#capRoot .cp-m:active{transform:scale(.96)}#capRoot .cp-m.on{background:var(--ac);border-color:var(--ac);color:var(--on,#0B0F19);font-weight:600}" +
      "#capRoot .cp-msg{margin-top:14px;padding:11px 14px;border-radius:12px;font-size:13.5px;font-weight:500}" +
      "#capRoot .cp-msg.ok{background:color-mix(in srgb,#17d67e 16%,transparent);border:1px solid #17d67e}" +
      "#capRoot .cp-msg.no{background:color-mix(in srgb,#ff3b5c 14%,transparent);border:1px solid #ff3b5c}" +
      "#capRoot .cp-tabs{display:flex;gap:8px;overflow-x:auto;padding:2px 0 10px;scrollbar-width:none}#capRoot .cp-tabs::-webkit-scrollbar{display:none}" +
      "#capRoot .cp-tab{flex:none;padding:8px 16px;border-radius:99px;border:1.5px solid var(--ln);background:var(--s1);color:var(--tx);font:inherit;font-size:13px;font-weight:500;cursor:pointer}" +
      "#capRoot .cp-tab.on{background:var(--ac);border-color:var(--ac);color:var(--on,#0B0F19);font-weight:600}" +
      "#capRoot .cp-tb th{cursor:pointer;white-space:nowrap}#capRoot .cp-tb td.cp-c{font-weight:600;color:var(--act)}" +
      "#capRoot .cp-hint{font-size:12px;color:var(--mu);margin-top:8px}" +
      "#capRoot .cp-past{margin:12px 2px 0}#capRoot .cp-past .cp-tabs{padding-top:8px}" +
      "#capRoot .cp-old{margin:0 0 10px;padding:9px 12px;border-radius:12px;background:color-mix(in srgb,var(--ac) 12%,transparent);border:1px solid color-mix(in srgb,var(--ac) 40%,transparent);font-size:12.5px}" +
      "#capRoot .cp-cols{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 2px 0;font-size:13px;color:var(--mu)}" +
      "#capRoot .cp-ck{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:99px;border:1.5px solid var(--ln);background:var(--s1);color:var(--tx);font-size:13px;font-weight:500;cursor:pointer;user-select:none}" +
      "#capRoot .cp-ck input{width:17px;height:17px;margin:0;accent-color:var(--ac);cursor:pointer}" +
      "#capRoot .cp-ck:has(input:checked){border-color:var(--ac);background:color-mix(in srgb,var(--ac) 14%,var(--s1))}" +
      /* لوحة الأدمن */
      "#capAdm{position:fixed;inset:0;z-index:95;display:flex;align-items:flex-end;justify-content:center;background:rgba(4,6,12,.6)}" +
      "#capAdm .tc{box-sizing:border-box;width:min(560px,100%);height:min(780px,94vh);height:min(780px,94dvh);display:flex;flex-direction:column;overflow:hidden;border-radius:26px 26px 0 0!important;background:var(--s1);border:1px solid var(--ln);color:var(--tx)}" +
      "@media(min-width:700px){#capAdm{align-items:center}#capAdm .tc{border-radius:26px!important}}" +
      "#capAdm [hidden]{display:none!important}#capAdm button{font-family:inherit;cursor:pointer}#capAdm button:disabled{opacity:.45;cursor:default}" +
      "#capAdm .ca-h{display:flex;align-items:center;gap:8px;padding:14px 18px 8px}#capAdm h3{margin:0;font-size:20px;font-weight:600}" +
      "#capAdm .ca-x{margin-inline-start:auto;width:44px;height:44px;border:0;border-radius:50%;background:none;color:var(--tx);display:grid;place-items:center}" +
      "#capAdm .ca-b{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 18px 18px}" +
      "#capAdm .ca-f{display:flex;flex-wrap:wrap;gap:8px;padding:12px 18px calc(12px + env(safe-area-inset-bottom));border-top:1px solid var(--ln)}#capAdm .ca-f p{flex:1 0 100%;margin:0;font-size:14px;font-weight:500}#capAdm .ca-f .b1{flex:1}#capAdm .btn{color:var(--tx);white-space:nowrap}#capAdm .btn.b1{color:var(--on,#0B0F19)}" +
      "#capAdm .cp-in{box-sizing:border-box;width:100%;height:48px;padding:0 16px;border-radius:16px;border:1.5px solid var(--ln);background:var(--s1);color:var(--tx);font:inherit;font-size:16px;outline:none}#capAdm .cp-in:focus{border-color:var(--ac)}" +
      "#capAdm textarea.cp-in{height:auto;min-height:150px;padding:12px 16px;line-height:1.8;resize:vertical;direction:rtl}" +
      "#capAdm .ca-l{display:block;margin:10px 0 6px;font-size:14px}#capAdm .ca-w{width:100%;margin-top:12px}#capAdm .ca-m{margin:12px 0 0;font-size:14px;color:var(--mu);min-height:20px}" +
      "#capAdm .ca-r{display:flex;align-items:center;gap:10px;min-height:60px;border-bottom:1px solid var(--ln)}#capAdm .ca-r b{flex:1;font-size:15.5px;font-weight:600}#capAdm .ca-r small,#capAdm .ca-tb small,#capAdm .ca-p small{display:block;font-size:13px;font-weight:400;color:var(--mu)}" +
      "#capAdm .ca-r .chip{border:1px solid var(--ln);min-height:40px;padding:0 16px;font-size:14px;color:var(--tx)}#capAdm .ca-r .ca-d{color:var(--ng)}" +
      "#capAdm .ca-i{flex:none;position:relative;width:26px;height:26px;border-radius:50%;border:1.5px solid var(--mu);background:none;color:var(--mu);font:italic 600 14px/1 Georgia,serif;padding:0}#capAdm .ca-i:after{content:'';position:absolute;inset:-10px}#capAdm .ca-i.on{background:var(--ac);border-color:var(--ac);color:var(--on,#0B0F19)}" +
      "#capAdm .ca-tip{margin:8px 0;padding:11px 14px;border-radius:14px;background:var(--s2);font-size:14px;line-height:1.75}" +
      "#capAdm .ca-t{margin:12px 0}" +
      "#capAdm .ca-g{display:flex;align-items:center;gap:8px}#capAdm .ca-g select{flex:1;min-width:0;padding:0 12px}#capAdm .ca-g .btn{padding:0 14px;font-size:14px}" +
      "#capAdm .ca-a{flex:none;width:40px;height:48px;border:0;background:none;color:var(--tx);font-size:28px;line-height:1;padding:0}" +
      "#capAdm .ca-q{display:flex;gap:8px;margin:10px 0 6px}#capAdm .ca-q .cp-in{flex:1;min-width:0}" +
      "#capAdm .cp-tab{flex:none;min-height:44px;padding:8px 16px;border-radius:99px;border:1.5px solid var(--ln);background:var(--s1);color:var(--tx);font-size:14.5px;font-weight:500}#capAdm .cp-tab.on{background:var(--ac);border-color:var(--ac);color:var(--on,#0B0F19);font-weight:600}" +
      "#capAdm .ca-tm{border-bottom:1px solid var(--ln)}#capAdm .ca-tb{width:100%;min-height:58px;display:flex;align-items:center;gap:12px;padding:6px 0;border:0;background:none;color:var(--tx);text-align:start}" +
      "#capAdm .ca-tb span{flex:1;min-width:0}#capAdm .ca-tb b{font-size:15.5px;font-weight:600;overflow-wrap:anywhere}#capAdm .ca-tb em{max-width:48%;font-style:normal;font-size:15px;font-weight:500;text-align:end;overflow-wrap:anywhere}#capAdm .ca-tb em.mut{color:var(--mu);font-weight:400}" +
      "#capAdm .ca-tm.nw em{padding:4px 12px;border-radius:99px;background:var(--ac);color:var(--on,#0B0F19);font-weight:600}" +
      "#capAdm .ca-ms{display:flex;flex-wrap:wrap;gap:8px;padding:2px 0 14px}" +
      "#capAdm .ca-e{padding:34px 10px;text-align:center;color:var(--mu);font-size:15px}" +
      "#capAdm .ca-s{margin:16px 0 4px;font-size:14px;font-weight:600}#capAdm .ca-s.no,#capAdm .ca-p.no small{color:var(--ng)}" +
      "#capAdm .ca-p{display:flex;align-items:center;gap:10px;min-height:44px;padding:5px 0;border-bottom:1px solid var(--ln);font-size:15px}#capAdm .ca-p span{flex:1;min-width:0}#capAdm .ca-p b{font-weight:600;overflow-wrap:anywhere}#capAdm .ca-p.no{display:block}";
    document.head.appendChild(st);
  })();

  /* ---------- أدوات ---------- */
  function q(sel) { return ROOT.querySelector(sel); }
  function eyeSvg(off) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (off ? '<path d="M3 3l18 18M10.6 6.2A9.8 9.8 0 0 1 12 6c5 0 8.5 4.5 9.5 6a14 14 0 0 1-3 3.4M6.5 7.6C4.4 9 3 11 2.5 12c1 1.5 4.5 6 9.5 6 1.4 0 2.700-.3 3.800-.9"/>' : '<path d="M2.5 12C3.500 10.500 7 6 12 6s8.500 4.500 9.500 6c-1 1.500-4.500 6-9.500 6S3.500 13.500 2.500 12z"/><circle cx="12" cy="12" r="3"/>') + "</svg>";
  }
  function teamsList() {
    var seen = {}, out = [];
    ((ST.info && ST.info.teams) || []).forEach(function (e) { if (!seen[e.team]) { seen[e.team] = 1; out.push(e.team); } });
    return out.sort(function (a, b) { return a.localeCompare(b, "ar"); });
  }
  function teamEls() { return ((ST.info && ST.info.teams) || []).filter(function (e) { return e.team === ST.team; }); }
  function pickMap() { var m = {}; ((ST.info && ST.info.picks) || []).forEach(function (x) { m[x.team + "|" + x.contest] = x; }); return m; }
  function findTeam(txt) {
    txt = (txt || "").trim().toLowerCase(); if (!txt) return "";
    var L = teamsList(), hit = "", part = [];
    L.forEach(function (t) { var l = t.toLowerCase(); if (l === txt) hit = t; else if (l.indexOf(txt) > -1) part.push(t); });
    return hit || (part.length === 1 ? part[0] : "");
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function now() { return Date.now() + ST.off; }

  /* ---------- الرسم ---------- */
  function statusHtml() {
    var I = ST.info;
    var open = I.gw && !I.locked;
    return '<div class="cd cp-st"><div class="k">كبتنة التيمات</div><div class="cp-hr"><b class="cp-hn">' + (I.gw ? "الجولة " + I.gw : "مفيش جولة جاية") + '</b><span class="cp-chip ' + (open ? "ok" : "no") + '">' + (open ? "مفتوحة" : "مقفولة") + '</span></div><div class="cp-cd" id="capCd"></div><button class="chip cp-adm" data-capact="admin">إدارة</button></div>';
  }
  function formHtml() {
    var I = ST.info, dis = I.locked || !I.gw;
    return '<div class="cd" style="margin-top:12px"><div class="ct">اكبتن تيمك</div>' +
      (I.locked ? '<div class="cp-msg no" style="margin:0 0 6px">الكبتنة مقفولة حاليًا. هتتفتح لما الأدمن يفتحها للجولة الجاية.</div>' : "") +
      (I.autoFrom > 0 && I.gw >= I.autoFrom ? '<div class="cp-hint" style="margin:0 0 4px">التيم اللي مايكبتنش قبل الديدلاين، كابتنه بيبقى تلقائي أضعف عضو عنده في الجولة.</div>' : "") +
      '<div class="cp-step"><i>1</i>اختار تيمك</div>' + teamPicker() +
      '<div class="cp-step"><i>2</i>اختار الكابتن</div><div id="capBlocks">' + blocksHtml() + "</div>" +
      '<div class="cp-step"><i>3</i>باسورد التيم</div><div class="cp-pw"><input class="cp-in" id="capPwd" type="' + (ST.show ? "text" : "password") + '" placeholder="اكتب باسورد التيم" autocomplete="off"><button type="button" class="cp-eye" data-capeye aria-label="إظهار أو إخفاء الباسورد">' + eyeSvg(ST.show) + "</button></div>" +
      '<button class="btn b1" id="capSave" data-capsave style="width:100%;margin-top:16px"' + (dis ? " disabled" : "") + ">تأكيد الكبتنة</button>" +
      '<div id="capMsg"></div>' + (I.noPassword ? '<div class="cp-hint">فيه ' + I.noPassword + " تيم لسه ملوش باسورد (الأدمن يضغط إدارة ثم الإعدادات ثم تجهيز الباسوردات).</div>" : "") + "</div>";
  }
  /* اختيار التيم: قايمة منسدلة فيها بحث (من welcome.js)، ولو مش موجودة بنرجع للحقل العادي */
  function teamPicker() {
    var SD = window.__sdrop;
    if (!SD) return '<input class="cp-in" id="capTeamIn" list="capTeams" placeholder="ابحث عن اسم التيم..." autocomplete="off"><datalist id="capTeams">' + teamsList().map(function (t) { return '<option value="' + esc(t) + '"></option>'; }).join("") + "</datalist>";
    return SD.html("capTeam", {
      ph: "ابحث واختار تيمك...", value: ST.team,
      options: function () {
        var seen = {}, L = [];
        ((ST.info && ST.info.teams) || []).forEach(function (e) { if (!seen[e.team]) { seen[e.team] = 1; L.push({ v: e.team, l: e.team, t: e.group || "" }); } });
        return L.sort(function (a, b) { return a.l.localeCompare(b.l, "ar"); });
      },
      onPick: function (v) { ST.team = v; seedSel(); drawBlocks(); msg("", true); }
    });
  }
  function blocksHtml() {
    if (!ST.team) return '<p class="mut" style="margin:0">اختار تيمك الأول.</p>';
    var els = teamEls(), P = pickMap();
    if (!els.length) return '<p class="mut" style="margin:0">التيم ده مفيهوش مسابقة فيها كابتن.</p>';
    return els.map(function (e) {
      var saved = P[e.team + "|" + e.contest], cur = ST.sel[e.contest];
      return '<div class="cp-blk"><div class="cp-bh"><b>' + esc(e.contest || "المسابقة") + '</b><span class="cp-chip ac">' + esc(e.capType) + " ×" + e.capMult + "</span></div>" +
        (saved ? '<div class="cp-note">الكابتن الحالي: <b>' + esc(saved.person) + "</b> · " + esc(when(saved.ts, saved.time)) + "</div>" : '<div class="cp-note">لسه ماكبتنتش في المسابقة دي.</div>') +
        '<div class="cp-mem">' + e.members.map(function (m) {
          return '<button type="button" class="cp-m' + (cur === m.entryId ? " on" : "") + '" data-capc="' + esc(e.contest) + '" data-cape="' + esc(m.entryId) + '">' + esc(m.person) + "</button>";
        }).join("") + "</div></div>";
    }).join("");
  }
  /* الجولة اللي اللوحة بتعرضها: الجاية (الافتراضي) أو أي جولة فاتت */
  function viewGw() { var I = ST.info || {}; return ST.vg && ST.vg !== I.gw ? ST.vg : I.gw; }
  function isPast() { var I = ST.info || {}; return !!(ST.vg && ST.vg !== I.gw); }
  function memberName(team, contest, entryId) {
    var hit = ((ST.info && ST.info.teams) || []).filter(function (e) { return e.team === team && (e.contest || "") === (contest || ""); })[0], nm = "";
    ((hit && hit.members) || []).forEach(function (m) { if (String(m.entryId) === String(entryId)) nm = m.person; });
    if (!nm) ((ST.info && ST.info.teams) || []).forEach(function (e) { if (e.team === team) (e.members || []).forEach(function (m) { if (!nm && String(m.entryId) === String(entryId)) nm = m.person; }); });
    return nm;
  }
  function normPicks(list) {
    return (list || []).map(function (x) {
      return { team: x.team, contest: x.contest || "", entryId: x.entryId, person: x.person || memberName(x.team, x.contest, x.entryId) || (x.entryId != null ? "#" + x.entryId : ""), time: x.time || "", ts: x.ts || 0 };
    });
  }
  /* كباتن جولة فاتت: من capGw، ولو السيرفر مش عارفه بنرجع لسجل الكباتن (capHistory) */
  function fetchHist(g) {
    return F.api({ api: "capGw", gw: g }).then(function (r) {
      if (r && r.success !== false && r.picks) return normPicks(r.picks);
      throw new Error("capGw");
    }).catch(function () {
      return F.api({ api: "capHistory" }).then(function (r) {
        if (!r || r.success === false) throw new Error("capHistory");
        var G = (r.caps || {})[g] || {}, out = [];
        ((ST.info && ST.info.teams) || []).forEach(function (e) {
          var id = G[e.team + "|" + (e.contest || "")];
          if (id === undefined) id = G[e.team + "|" + e.contest];
          if (id !== undefined && id !== null && id !== "") out.push({ team: e.team, contest: e.contest || "", entryId: id });
        });
        return normPicks(out);
      });
    });
  }
  function pickView(g) {
    var I = ST.info || {}; g = Math.floor(Number(g));
    if (!g || g === I.gw) { ST.vg = 0; ST.hbusy = 0; drawBoard(); return; }
    ST.vg = g;
    if (ST.hist[g]) { ST.hbusy = 0; drawBoard(); return; }
    ST.hbusy = g; drawBoard();
    fetchHist(g).then(function (picks) {
      ST.hist[g] = picks; if (ST.hbusy === g) ST.hbusy = 0; drawBoard();
    }).catch(function () {
      if (ST.hbusy === g) { ST.hbusy = 0; ST.vg = 0; }
      F.toast("تعذّر تحميل كباتن الجولة " + g); drawBoard();
    });
  }
  function viewMap() {
    if (!isPast()) return pickMap();
    var m = {}; (ST.hist[ST.vg] || []).forEach(function (x) { m[x.team + "|" + (x.contest || "")] = x; }); return m;
  }
  function boardRows() {
    var P = viewMap(), past = isPast();
    return ST.info.teams.map(function (e) {
      var p = past ? P[e.team + "|" + (e.contest || "")] : (P[e.team + "|" + e.contest] || P[e.team + "|" + (e.contest || "")]);
      return { team: e.team, group: e.group || "", contest: e.contest || "", cap: p ? p.person : "", time: p ? p.time : "", ts: p ? p.ts : 0 };
    });
  }
  function boardHtml() {
    var rows = boardRows(), groups = [], seen = {}, vgw = viewGw(), past = isPast(), I0 = ST.info || {};
    rows.forEach(function (r) { if (!seen[r.group]) { seen[r.group] = 1; groups.push(r.group); } });
    var left = rows.filter(function (r) { return !r.cap; }).length;
    var tabs = '<button class="cp-tab' + (ST.grp === "__all" ? " on" : "") + '" data-capg="__all">الكل</button>' +
      groups.map(function (g) { return '<button class="cp-tab' + (ST.grp === g ? " on" : "") + '" data-capg="' + esc(g) + '">' + esc(g || "بدون مجموعة") + "</button>"; }).join("") +
      '<button class="cp-tab' + (ST.grp === "__left" ? " on" : "") + '" data-capg="__left">لسه ماكبتنوش (' + left + ")</button>";
    var L = rows.filter(function (r) { return ST.grp === "__all" ? true : ST.grp === "__left" ? !r.cap : r.group === ST.grp; });
    L.sort(function (a, b) {
      var k = ST.sk, x = a[k], y = b[k];
      if (k === "ts") return (x - y) * ST.sd;
      return String(x).localeCompare(String(y), "ar") * ST.sd;
    });
    var arr = function (k) { return ST.sk === k ? (ST.sd > 0 ? " ▲" : " ▼") : ""; };
    var vis = COLS.filter(function (c) { return CV[c.k]; });
    var cell = {
      team: function (r) { return "<td><b>" + esc(r.team) + "</b></td>"; },
      contest: function (r) { return "<td>" + esc(r.contest) + "</td>"; },
      cap: function (r) { return '<td class="cp-c">' + (r.cap ? esc(r.cap) : '<span class="mut">–</span>') + "</td>"; },
      time: function (r) { return "<td>" + (r.ts ? esc(when(r.ts, r.time)) : '<span class="mut">–</span>') + "</td>"; }
    };
    var body = L.map(function (r, i) {
      return "<tr><td>" + (i + 1) + "</td>" + vis.map(function (c) { return cell[c.k](r); }).join("") + "</tr>";
    }).join("");
    var colsBar = '<div class="cp-cols"><span>الأعمدة:</span>' + COLS.map(function (c) {
      return '<label class="cp-ck"><input type="checkbox" data-capcol="' + c.k + '"' + (CV[c.k] ? " checked" : "") + "><span>" + c.l + "</span></label>";
    }).join("") + "</div>";
    var last = (I0.gw || S.cur || S.gw || 1) - 1, gwChips = "";
    if (I0.gw) gwChips += '<button class="cp-tab' + (past ? "" : " on") + '" data-capvg="' + I0.gw + '">الجولة ' + I0.gw + "" + "</button>";
    for (var gi = last; gi >= 1; gi--) gwChips += '<button class="cp-tab' + (past && ST.vg === gi ? " on" : "") + '" data-capvg="' + gi + '">الجولة ' + gi + "</button>";
    var pastBar = '<div class="cp-cols cp-past" style="margin-top:6px;display:block"><button type="button" class="chip" data-capvg="toggle">📅 كباتن الجولات السابقة' + (past ? " · الجولة " + vgw : "") + (ST.hp ? " ▲" : " ▼") + "</button>" +
      (ST.hp || past ? '<div class="cp-tabs">' + gwChips + "</div>" : "") + "</div>";
    var oldNote = past ? '<div class="cp-old">' + (ST.hbusy ? "بيجيب كباتن الجولة " + vgw + " ..." : "بتشوف كباتن الجولة " + vgw + " (جولة فاتت)." + (I0.autoFrom > 0 && vgw >= I0.autoFrom ? " التيم اللي ماكبتنش فيها اتحسب له أضعف عضو تلقائي." : "")) + "</div>" : "";
    return colsBar + '<div class="cp-cols" style="margin-top:6px"><button type="button" class="chip" data-capcopy>📋 نسخ اللوحة</button></div>' + pastBar + F.card("كباتن الجولة " + vgw,
      '<div class="ct">لوحة الكباتن - الجولة ' + (vgw || "–") + "</div>" + oldNote + '<div class="cp-tabs">' + tabs + "</div>" +
      '<div class="tbl-sc"><table class="mini-t cp-tb"><thead><tr><th>#</th>' + vis.map(function (c) { var sk = c.k === "time" ? "ts" : c.k; return '<th data-caps="' + sk + '">' + c.l + arr(sk) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      (body || '<tr><td colspan="' + (vis.length + 1) + '" class="mut">مفيش نتايج</td></tr>') + "</tbody></table></div>", "plus ov-full");
  }
  function draw() {
    if (ST.err) { ROOT.innerHTML = '<div class="empty">' + esc(ST.err) + '<br><button class="btn b2" data-capact="retry" style="margin-top:12px">حاول تاني</button></div>'; return; }
    if (!ST.info) { ROOT.innerHTML = '<div class="plz" style="min-height:160px"></div><div class="plz" style="min-height:260px"></div>'; return; }
    ROOT.innerHTML = '<div id="capStatus">' + statusHtml() + "</div>" + formHtml() + '<div id="capBoard" style="margin-top:12px">' + boardHtml() + "</div>";
    var ti = q("#capTeamIn"); if (ti) ti.value = ST.team;
    var pw = q("#capPwd"); if (pw) pw.value = ST.pwd;
    tick();
  }
  function drawBoard() { var b = q("#capBoard"); if (b) b.innerHTML = boardHtml(); }
  function drawBlocks() { var b = q("#capBlocks"); if (b) b.innerHTML = blocksHtml(); }
  function drawStatus() { var b = q("#capStatus"); if (b) { b.innerHTML = statusHtml(); tick(); } }
  function msg(text, ok) { var m = q("#capMsg"); if (m) m.innerHTML = text ? '<div class="cp-msg ' + (ok ? "ok" : "no") + '">' + esc(text) + "</div>" : ""; }

  function tick() {
    var el = q("#capCd"), I = ST.info; if (!el || !I) return;
    if (!I.deadline) { el.textContent = ""; return; }
    var left = I.deadline - now();
    if (left <= 0) { el.textContent = "الديدلاين عدّى"; if (!I.locked) { I.locked = true; drawStatus(); var s = q("#capSave"); if (s) s.disabled = true; } return; }
    var d = Math.floor(left / 864e5), h = Math.floor(left % 864e5 / 36e5), m = Math.floor(left % 36e5 / 6e4), s2 = Math.floor(left % 6e4 / 1e3);
    el.textContent = "باقي على الديدلاين " + (d ? d + " يوم " : "") + pad(h) + ":" + pad(m) + ":" + pad(s2);
  }

  /* ---------- بيانات ---------- */
  function load(silent) {
    if (!silent) { ST.loading = true; ST.err = ""; if (!ST.info) draw(); }
    return F.api({ api: "capInfo" }).then(function (r) {
      ST.loading = false;
      if (!r || r.success === false) { ST.err = (r && r.message) || "تعذّر تحميل الكبتنة"; if (!ST.info) draw(); return; }
      ST.err = ""; ST.info = r; ST.off = (r.now || Date.now()) - Date.now();
      if (ST.team && !teamsList().some(function (t) { return t === ST.team; })) ST.team = "";
      if (ST.team && !Object.keys(ST.sel).length) seedSel();
      draw();
    }).catch(function () { ST.loading = false; if (!ST.info) { ST.err = "تعذّر الاتصال بالسيرفر"; draw(); } });
  }
  function seedSel() {
    ST.sel = {}; var P = pickMap();
    teamEls().forEach(function (e) { var p = P[e.team + "|" + e.contest]; if (p) ST.sel[e.contest] = String(p.entryId); });
    try {
      var d = JSON.parse(localStorage.getItem("fc_capdraft") || "null"), gw = ST.info && ST.info.gw;
      if (d && gw && d.gw === gw && d.team === ST.team && d.sel) {
        teamEls().forEach(function (e) { var v = d.sel[e.contest]; if (v && !P[e.team + "|" + e.contest] && (e.members || []).some(function (m) { return String(m.entryId) === String(v); })) ST.sel[e.contest] = String(v); });
      }
    } catch (x) {}
  }
  function ping() {
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      var c = new C(), t0 = c.currentTime;
      [660, 880, 1320].forEach(function (f, i) {
        var o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.value = f;
        var t = t0 + i * 0.09; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.3);
      });
      setTimeout(function () { c.close(); }, 700);
    } catch (e) {}
  }
  function save() {
    if (ST.busy) return;
    if (!ST.team) { msg("اختار تيمك الأول", false); return; }
    var picks = teamEls().filter(function (e) { return ST.sel[e.contest]; }).map(function (e) { return { contest: e.contest, entryId: ST.sel[e.contest] }; });
    if (!picks.length) { msg("اختار الكابتن", false); return; }
    if (!ST.pwd) { msg("اكتب باسورد التيم", false); return; }
    ST.busy = true; var b = q("#capSave"); if (b) { b.disabled = true; b.textContent = "جاري التأكيد..."; }
    F.api({ api: "capSave", team: ST.team, password: ST.pwd, picks: JSON.stringify(picks) }).then(function (r) {
      ST.busy = false;
      if (r && r.success) {
        ST.pwd = ""; ping(); if (window.__capPicks) window.__capPicks.fresh(); F.toast(r.message);
        if (F.load && r.gw === S.gw) F.load();
        return load(true).then(function () { seedSel(); drawBlocks(); drawBoard(); var pw = q("#capPwd"); if (pw) pw.value = ""; var bb = q("#capSave"); if (bb) { bb.disabled = !!(ST.info && ST.info.locked); bb.textContent = "تأكيد الكبتنة"; } msg(r.message, true); });
      }
      var bb = q("#capSave"); if (bb) { bb.disabled = false; bb.textContent = "تأكيد الكبتنة"; }
      msg((r && r.message) || "تعذّر التأكيد", false);
    }).catch(function () { ST.busy = false; var bb = q("#capSave"); if (bb) { bb.disabled = false; bb.textContent = "تأكيد الكبتنة"; } msg("فشل الاتصال بالسيرفر", false); });
  }

  /* ---------- الكابتن التلقائي ----------
     التيم اللي ماكبتنش في الجولة بيبقى كابتنه أضعف عضو عنده (أقل صافي نقاط، ولو اتساووا بالأقل في الأيدي).
     السيرفر بيعلّم الأعضاء (capAuto) والتطبيق بيختار الأضعف بعد حساب النقاط اللايف، فبيتحدّث مع اللايف. */
  R.afterDerive = function () {
    var D = S.D; if (!D || !D.members) return;
    var G = {};
    D.members.forEach(function (m) {
      if (!m.capAuto) return;
      (G[m.team + "|" + m.contest] = G[m.team + "|" + m.contest] || []).push(m);
      m.isCaptain = false;
    });
    Object.keys(G).forEach(function (k) {
      var L = G[k].filter(function (m) { return m.ok !== false; });
      if (!L.length) L = G[k];
      var low = L[0];
      L.forEach(function (m) {
        var a = Number(m.d && m.d.net) || 0, b = Number(low.d && low.d.net) || 0;
        if (a < b || (a === b && String(m.entryId) < String(low.entryId))) low = m;
      });
      low.isCaptain = true;
    });
  };

  /* ---------- نسخ ---------- */
  function copyText(txt, okMsg) {
    var done = function () { F.toast(okMsg || "اتنسخ"); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { legacyCopy(txt); done(); });
    else { legacyCopy(txt); done(); }
  }
  function legacyCopy(txt) { var a = document.createElement("textarea"); a.value = txt; a.style.cssText = "position:fixed;left:-9999px"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); } catch (e) {} a.remove(); }
  function rowsText(rows) {
    return ["التيم\tالمسابقة\tالكابتن\tالوقت"].concat(rows.map(function (r) { return [r.team, r.contest, r.cap || "", r.ts ? when(r.ts, r.time) : ""].join("\t"); })).join("\n");
  }
  function copyBoard() { if (!ST.info) return; copyText(rowsText(boardRows()), "اتنسخت لوحة الكباتن (تلصقها في إكسيل/واتساب)"); }

  /* ---------- قراءة القايمة الملصوقة ---------- */
  function nz(s) {
    return String(s == null ? "" : s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function pickOne(list, txt, key) {
    var n = nz(txt); if (!n) return null;
    var ex = list.filter(function (x) { return nz(key(x)) === n; });
    if (ex.length === 1) return ex[0];
    if (ex.length > 1) return null;
    var part = list.filter(function (x) { var k = nz(key(x)); return k.indexOf(n) > -1 || (k && n.indexOf(k) > -1); });
    return part.length === 1 ? part[0] : null;
  }
  /* كل سطر: { raw, team, picks:[{contest,entryId,person}] } أو { raw, err }. السطور الفاضية وعناوين الجدول بتتساب من غير غلط. */
  function parseBulk(text) {
    var byTeam = {}, out = [];
    ((ST.info && ST.info.teams) || []).forEach(function (e) { (byTeam[e.team] = byTeam[e.team] || []).push(e); });
    var teamsL = Object.keys(byTeam), NONE = { "": 1, "لسه": 1 };
    String(text || "").split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim(); if (!line) return;
      var tab = line.indexOf("\t") > -1;
      var parts = (tab ? line.split("\t") : line.replace(/^[\d٠-٩]+\s*[.)]\s*/, "").split(/\s*[|=:؛;→←]+\s*|\s*->\s*|\s*[،,]\s*|\s+[-–—]+\s*|\s*[-–—]+\s+/)).map(function (x) { return x.trim(); });
      if (!tab) parts = parts.filter(Boolean);
      if (nz(parts[0]) === "التيم") return;
      if (parts.length < 2) { out.push({ raw: line, err: "محتاج اسم التيم وبعده اسم الكابتن" }); return; }
      var team = pickOne(teamsL, parts[0], function (x) { return x; });
      if (!team) { out.push({ raw: line, err: "مش لاقي تيم باسم \"" + parts[0] + "\"" }); return; }
      var els = byTeam[team], who = parts[1], cn = parts[2] || "";
      /* الجدول المنسوخ من التطبيق: التيم ثم المسابقة ثم الكابتن */
      var isC = els.filter(function (e) { return e.contest && nz(e.contest) === nz(who); })[0];
      if (isC || (tab && !who && parts.length > 2)) { cn = who; who = parts[2] || ""; }
      if (NONE[nz(who)]) return;
      if (cn) { var cf = els.filter(function (e) { return nz(e.contest) === nz(cn); }); if (!cf.length) cf = els.filter(function (e) { return nz(e.contest).indexOf(nz(cn)) > -1; }); if (cf.length) els = cf; }
      var picks = [];
      els.forEach(function (e) {
        var mem = e.members || [], m = null;
        if (/^\d+$/.test(who)) m = mem.filter(function (x) { return String(x.entryId) === who; })[0] || mem[Number(who) - 1] || null;
        if (!m) m = pickOne(mem, who, function (x) { return x.person; });
        if (m) picks.push({ contest: e.contest || "", entryId: String(m.entryId), person: m.person });
      });
      if (!picks.length) { out.push({ raw: line, err: "\"" + who + "\" مش لاقيه في " + team }); return; }
      out.push({ raw: line, team: team, picks: picks });
    });
    return out;
  }

  /* ---------- لوحة الأدمن ----------
     تبويبين: "الكباتن" (اختار الجولة، دوس على التيم واختار كابتنه، أو الصق قايمة) و"الإعدادات".
     الاختيارات بتتجمّع وبتتسجّل مرة واحدة. مفتاح الأدمن بيتكتب مرة واحدة ويتحفظ على الجهاز (fc_key، نفس مفتاح البطولات). */
  var AD = null, UNK = "غير معروف";
  var KEYS = { get: function () { try { return localStorage.getItem("fc_key") || ""; } catch (e) { return ""; } }, set: function (v) { try { if (v) localStorage.setItem("fc_key", v); else localStorage.removeItem("fc_key"); } catch (e) {} } };
  var TIP = {
    lock: "لما تكون مفتوحة التيمات تقدر تكبتن بالباسورد. بتقفل لوحدها مع ديدلاين كل جولة، وانت اللي بتفتحها للجولة اللي بعدها. القفل مش بيأثر على تسجيلك انت من هنا.",
    list: "دوس على أي تيم واختار كابتنه، وبعد ما تخلص دوس تسجيل مرة واحدة. تقدر ترجع لأي جولة فاتت وتعدّلها. التسجيل الجديد بيحل محل القديم.",
    paste: "كل تيم في سطر: اسم التيم - اسم الكابتن. بينفع كمان : أو | أو عمودين من إكسيل. جزء من الاسم أو رقم الـ entry يكفي. لو التيم في أكتر من مسابقة زوّد اسم المسابقة في الآخر.",
    auto: "التيم اللي مايكبتنش قبل الديدلاين، كابتنه بيبقى أضعف عضو عنده في الجولة.",
    init: "بيضيف التيمات الناقصة في ورقة \"كبتنة - الباسوردات\" ويملى الفاضي بأرقام عشوائية. الباسوردات الموجودة مش بتتغيّر.",
    clear: "بيمسح كل كباتن الجولة المختارة وبينقلهم لورقة \"أرشيف كبتنة\"."
  };
  function aEl() { return document.getElementById("capAdm"); }
  function aq(s) { var d = aEl(); return d && d.querySelector(s); }
  function maxGw() { var I = ST.info || {}; return I.gw || S.cur || S.gw || 38; }
  function ek(e) { return e.team + "|" + (e.contest || ""); }
  function tipB(k) { return '<button type="button" class="ca-i' + (AD.tip === k ? " on" : "") + '" data-ca="tip" data-v="' + k + '" aria-label="توضيح" aria-expanded="' + (AD.tip === k) + '">i</button>'; }
  function tipT(k) { return AD.tip === k ? '<p class="ca-tip">' + esc(TIP[k]) + "</p>" : ""; }
  function crest(t, s) { return F.crest ? F.crest(t, s) : ""; }
  function pendN() { return AD ? Object.keys(AD.pend).length : 0; }

  function adminOpen() {
    if (!ST.info) { F.toast("استنى لحد ما الكبتنة تتحمّل"); return; }
    AD = { v: "caps", gw: maxGw(), picks: null, pend: {}, open: "", f: "all", q: "", tip: "", text: "", arm: "", leave: false, busy: false, key: KEYS.get() || ST.admin };
    var d = aEl(); if (!d) { d = document.createElement("div"); d.id = "capAdm"; document.body.appendChild(d); bindAdmin(d); }
    if (!AD.key) AD.v = "login";
    aDraw();
    if (AD.key) {
      aLoad();
      F.api({ api: "tmCheck", key: AD.key }).then(function (r) {
        if (AD && r && r.success === false && String(r.message).indexOf(UNK) < 0) { KEYS.set(""); AD.key = ""; AD.v = "login"; aDraw(); aMsg("المفتاح المحفوظ مابقاش شغال، اكتبه تاني"); }
      }).catch(function () {});
    }
  }
  function adminClose(force) {
    if (!AD) return false;
    if (!force && AD.busy) { F.toast("استنى لحد ما التسجيل يخلص"); return true; }
    if (!force && pendN()) { AD.leave = true; aFoot(); return true; }
    AD = null; var d = aEl(); if (d) d.remove(); return true;
  }
  /* زرار الرجوع في الموبايل: من اللصق للقايمة، وبعدها بيقفل اللوحة */
  (window.__backLayers = window.__backLayers || []).push(function () {
    if (!AD) return false;
    if (AD.v === "paste" && !AD.busy) { AD.v = "caps"; aDraw(); return true; }
    return adminClose();
  });

  function aLoad() {
    var g = AD.gw, I = ST.info || {};
    var put = function (L) { if (!AD || AD.gw !== g) return; AD.picks = {}; L.forEach(function (x) { AD.picks[ek(x)] = x; }); aList(); };
    if (g === I.gw) { put(normPicks(I.picks)); return; }
    if (ST.hist[g]) { put(ST.hist[g]); return; }
    AD.picks = null; aList();
    fetchHist(g).then(function (L) { ST.hist[g] = L; put(L); }).catch(function () {
      if (AD && AD.gw === g) { var l = aq("#caList"); if (l) l.innerHTML = '<div class="ca-e">تعذّر تحميل كباتن الجولة ' + g + '<br><button type="button" class="btn b2" data-ca="reload" style="margin-top:10px">حاول تاني</button></div>'; }
    });
  }
  function aRows() {
    return ((ST.info && ST.info.teams) || []).map(function (e) {
      var k = ek(e), s = AD.picks && AD.picks[k];
      return { k: k, e: e, team: e.team, contest: e.contest || "", cap: s ? s.person : "", id: s ? String(s.entryId) : "", ts: s ? s.ts : 0, time: s ? s.time : "", nw: AD.pend[k] || null };
    }).sort(function (a, b) { return a.team.localeCompare(b.team, "ar") || a.contest.localeCompare(b.contest, "ar"); });
  }
  function aMsg(t) { var m = aq("#caMsg"); if (m) m.textContent = t || ""; }

  function aDraw() {
    var d = aEl(); if (!d || !AD) return;
    var I = ST.info || {}, X = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    var h = '<div class="tc" role="dialog" aria-modal="true" aria-label="إدارة الكبتنة"><div class="ca-h"><h3>' + (AD.v === "paste" ? "لصق كباتن الجولة " + AD.gw : "إدارة الكبتنة") + "</h3>" + (AD.v === "paste" ? tipB("paste") : "") + '<button type="button" class="ca-x" data-ca="' + (AD.v === "paste" ? "back" : "close") + '" aria-label="' + (AD.v === "paste" ? "رجوع" : "إغلاق") + '">' + X + '</button></div><div class="ca-b">';
    if (AD.v === "login") {
      h += '<label class="ca-l" for="caKey">مفتاح الأدمن (ADMIN_KEY)</label><input class="cp-in" id="caKey" type="password" autocomplete="off"><button type="button" class="btn b1 ca-w" data-ca="login">دخول</button><p class="ca-m" id="caMsg" aria-live="polite"></p>';
    } else if (AD.v === "paste") {
      h += tipT("paste") + '<textarea class="cp-in" id="caText" rows="7" aria-label="قايمة الكباتن" placeholder="ذئاب الجبل - محمد أحمد&#10;النسور - علي">' + esc(AD.text) + '</textarea><div id="caOut"></div>';
    } else {
      var open = I.gw && !I.locked;
      if (I.gw) h += '<div class="ca-r"><b>' + (open ? "الكبتنة مفتوحة" : "الكبتنة مقفولة") + "<small>الجولة " + I.gw + "</small></b>" + tipB("lock") + swB("lock", open, "فتح الكبتنة للتيمات") + "</div>" + tipT("lock");
      h += '<div class="sg ca-t"><button type="button" data-ca="tab" data-v="caps" class="' + (AD.v === "caps" ? "on" : "") + '">الكباتن</button><button type="button" data-ca="tab" data-v="set" class="' + (AD.v === "set" ? "on" : "") + '">الإعدادات</button></div>';
      if (AD.v === "caps") {
        var o = ""; for (var g = maxGw(); g >= 1; g--) o += '<option value="' + g + '"' + (g === AD.gw ? " selected" : "") + ">الجولة " + g + "</option>";
        h += '<div class="ca-g"><button type="button" class="ca-a" data-ca="gw" data-v="-1" aria-label="الجولة السابقة"' + (AD.gw <= 1 ? " disabled" : "") + '>›</button><select id="caGw" class="cp-in" aria-label="الجولة">' + o + '</select><button type="button" class="ca-a" data-ca="gw" data-v="1" aria-label="الجولة التالية"' + (AD.gw >= maxGw() ? " disabled" : "") + '>‹</button><button type="button" class="btn b2" data-ca="paste">لصق قايمة</button>' + tipB("list") + "</div>" + tipT("list") +
          '<div class="ca-q"><input class="cp-in" id="caQ" type="search" placeholder="ابحث عن تيم" aria-label="ابحث عن تيم" value="' + esc(AD.q) + '" autocomplete="off"><button type="button" class="cp-tab" id="caLeft" data-ca="left"></button></div><div id="caList"></div>';
      } else {
        h += '<div class="ca-r"><b>الكابتن التلقائي<small>' + (I.autoFrom > 0 ? "شغال من الجولة " + I.autoFrom : "موقوف") + "</small></b>" + tipB("auto") + swB("auto", I.autoFrom > 0, "الكابتن التلقائي") + "</div>" + tipT("auto") +
          '<div class="ca-r"><b>باسوردات التيمات<small>' + (I.noPassword ? I.noPassword + " تيم ملوش باسورد" : "كل التيمات ليها باسورد") + "</small></b>" + tipB("init") + '<button type="button" class="chip" data-ca="init">تجهيز</button></div>' + tipT("init") +
          (window.__crests ? '<div class="ca-r"><b>شعارات التيمات</b><button type="button" class="chip" data-ca="crests">فتح</button></div>' : "") +
          '<div class="ca-r"><b>نسخ كباتن الجولة ' + AD.gw + '</b><button type="button" class="chip" data-ca="copy">نسخ</button></div>' +
          '<div class="ca-r"><b>تصفير كباتن الجولة ' + AD.gw + "</b>" + tipB("clear") + '<button type="button" class="chip ca-d" data-ca="clear">' + (AD.arm === "clear" ? "اضغط تاني للتأكيد" : "تصفير") + "</button></div>" + tipT("clear") +
          '<div class="ca-r"><b>وضع الأدمن على الجهاز ده</b><button type="button" class="chip" data-ca="logout">خروج</button></div><p class="ca-m" id="caMsg" aria-live="polite"></p>';
      }
    }
    var b0 = aq(".ca-b"), sc = b0 && d._v === AD.v ? b0.scrollTop : 0;
    d.innerHTML = h + '</div><div class="ca-f" id="caFoot"></div></div>';
    d._v = AD.v; aq(".ca-b").scrollTop = sc;
    if (AD.v === "caps") aList(); else if (AD.v === "paste") aPaste(); else aFoot();
  }
  function swB(k, on, l) { return '<button type="button" class="sw' + (on ? " on" : "") + '" role="switch" aria-checked="' + !!on + '" aria-label="' + l + '" data-ca="' + k + '"' + (AD.busy ? " disabled" : "") + "></button>"; }

  function aList() {
    var l = aq("#caList"); if (!l || !AD) return;
    if (!AD.picks) { l.innerHTML = '<div class="ca-e">بيجيب كباتن الجولة ' + AD.gw + " ...</div>"; aFoot(); return; }
    var all = aRows(), left = all.filter(function (r) { return !r.cap; }), q0 = nz(AD.q), I = ST.info || {};
    var lf = aq("#caLeft"); if (lf) { lf.textContent = "لسه (" + left.length + ")"; lf.classList.toggle("on", AD.f === "left"); }
    var L = (AD.f === "left" ? left : all).filter(function (r) { return !q0 || nz(r.team).indexOf(q0) > -1; });
    var auto = I.autoFrom > 0 && AD.gw >= I.autoFrom && AD.gw !== I.gw;
    l.innerHTML = L.length ? L.map(function (r) {
      var on = AD.open === r.k, cur = r.nw ? r.nw.entryId : r.id;
      return '<div class="ca-tm' + (on ? " op" : "") + (r.nw ? " nw" : "") + '"><button type="button" class="ca-tb" data-ca="team" data-v="' + esc(r.k) + '" aria-expanded="' + on + '">' + crest(r.team, 30) + "<span><b>" + esc(r.team) + "</b>" + (r.contest ? "<small>" + esc(r.contest) + "</small>" : "") + '</span><em class="' + (r.nw || r.cap ? "" : "mut") + '">' + esc(r.nw ? r.nw.person : r.cap || (auto ? "تلقائي" : "لسه")) + "</em></button>" +
        (on ? '<div class="ca-ms">' + (r.e.members || []).map(function (m) { return '<button type="button" class="cp-tab' + (String(m.entryId) === cur ? " on" : "") + '" data-ca="pick" data-v="' + esc(m.entryId) + '">' + esc(m.person) + "</button>"; }).join("") + "</div>" : "") + "</div>";
    }).join("") : '<div class="ca-e">' + (q0 ? "مفيش تيم بالاسم ده" : AD.f === "left" ? "كل التيمات كبتنت" : "مفيش تيمات ليها كبتنة") + "</div>";
    aFoot();
  }
  function aFoot() {
    var f = aq("#caFoot"); if (!f || !AD) return; var n = pendN(), h = "";
    if (AD.v === "paste") { var ok = AD.ok || 0; h = '<button type="button" class="btn b1" data-ca="psave"' + (ok && !AD.busy ? "" : " disabled") + ">" + (AD.busy ? esc(AD.prog || "بيسجّل...") : ok ? "تسجيل " + ok + " كابتن" : "تسجيل") + '</button><button type="button" class="btn b2" data-ca="back">رجوع</button>'; }
    else if (AD.v !== "login" && n) h = (AD.leave ? "<p>فيه " + n + " كابتن لسه ماتسجلوش</p>" : "") + '<button type="button" class="btn b1" data-ca="save"' + (AD.busy ? " disabled" : "") + ">" + (AD.busy ? esc(AD.prog || "بيسجّل...") : "تسجيل " + n + " كابتن للجولة " + AD.gw) + "</button>" + (AD.busy ? "" : AD.leave ? '<button type="button" class="btn b2" data-ca="drop">خروج من غير تسجيل</button>' : '<button type="button" class="btn b2" data-ca="undo">تراجع</button>');
    f.innerHTML = h; f.hidden = !h;
  }
  function aPaste() {
    var out = aq("#caOut"); if (!out || !AD) return;
    var R0 = parseBulk(AD.text), bad = R0.filter(function (r) { return r.err; }), map = {};
    R0.forEach(function (r) { if (r.picks) r.picks.forEach(function (p) { map[r.team + "|" + p.contest] = { team: r.team, contest: p.contest, entryId: p.entryId, person: p.person }; }); });
    AD.bad = bad; AD.map = map; var ks = Object.keys(map); AD.ok = ks.length;
    out.innerHTML = (bad.length ? '<div class="ca-s no">' + "سطور محتاجة تعديل: " + bad.length + "</div>" + bad.map(function (r) { return '<div class="ca-p no"><b>' + esc(r.raw) + "</b><small>" + esc(r.err) + "</small></div>"; }).join("") : "") +
      (ks.length ? '<div class="ca-s">هيتسجل</div>' + ks.map(function (k) { var p = map[k]; return '<div class="ca-p">' + crest(p.team, 24) + "<span>" + esc(p.team) + (p.contest ? "<small>" + esc(p.contest) + "</small>" : "") + "</span><b>" + esc(p.person) + "</b></div>"; }).join("") : "");
    aFoot();
  }

  function postApi(o) { return fetch(F.CFG.API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(o) }).then(function (r) { return r.json(); }); }
  /* تسجيل مرة واحدة (capBulkAll). لو السيرفر لسه على النسخة القديمة بيسجّل تيم تيم بـ capBulk. بيرجّع { saved:{key:1}, bad:[] } */
  function sendCaps(gw, map) {
    var ks = Object.keys(map), key = AD.key;
    return postApi({ api: "capBulkAll", key: key, gw: gw, items: ks.map(function (k) { var p = map[k]; return { team: p.team, contest: p.contest, entryId: p.entryId }; }) }).then(function (r) {
      if (r && r.success) { var bk = {}, sv = {}; (r.bad || []).forEach(function (b) { bk[b.team + "|" + (b.contest || "")] = 1; }); ks.forEach(function (k) { if (!bk[k]) sv[k] = 1; }); return { saved: sv, bad: (r.bad || []).map(function (b) { return b.team + ": " + b.message; }) }; }
      if (!r || String(r.message).indexOf(UNK) < 0) return { saved: {}, bad: [(r && r.message) || "تعذّر التسجيل"] };
      var T = {}, sv2 = {}, bad = []; ks.forEach(function (k) { (T[map[k].team] = T[map[k].team] || []).push(k); });
      var names = Object.keys(T), i = 0;
      return (function next() {
        if (i >= names.length) return { saved: sv2, bad: bad };
        var t = names[i++]; if (AD) { AD.prog = "بيسجّل " + i + " من " + names.length; aFoot(); }
        return F.api({ api: "capBulk", key: key, team: t, gw: gw, picks: JSON.stringify(T[t].map(function (k) { return { contest: map[k].contest, entryId: map[k].entryId }; })) }).then(function (x) {
          if (x && x.success) T[t].forEach(function (k) { sv2[k] = 1; }); else bad.push(t + ": " + ((x && x.message) || "فشل"));
        }, function () { bad.push(t + ": فشل الاتصال"); }).then(next);
      })();
    });
  }
  function aSave(map, after) {
    if (AD.busy || !Object.keys(map).length) return;
    var me = AD, gw = AD.gw; AD.busy = true; AD.prog = ""; AD.leave = false; aFoot();
    sendCaps(gw, map).catch(function () { return { saved: {}, bad: ["فشل الاتصال بالسيرفر"] }; }).then(function (r) {
      var n = Object.keys(r.saved).length, ts = Date.now(); me.busy = false; me.prog = "";
      if (n) {
        ST.hist = {}; ping(); if (window.__capPicks) window.__capPicks.fresh();
        if (me.picks) Object.keys(r.saved).forEach(function (k) { var p = map[k]; me.picks[k] = { team: p.team, contest: p.contest, entryId: p.entryId, person: p.person, ts: ts, time: "" }; });
        load(true); if (F.load && gw === S.gw) F.load();
      }
      F.toast(r.bad.length ? (n ? "اتسجّل " + n + "، و" : "") + "ماتسجلش: " + r.bad.slice(0, 2).join("، ") + (r.bad.length > 2 ? " و" + (r.bad.length - 2) + " كمان" : "") : "اتسجّل " + n + " كابتن للجولة " + gw);
      if (AD === me) after(r);
    });
  }
  function aRun(btn, p) {
    if (AD.busy) return; var me = AD; AD.busy = true; AD.arm = ""; btn.disabled = true; p.key = AD.key; aMsg("جاري التنفيذ...");
    return F.api(p).then(function (r) { return load(true).then(function () { return (r && r.message) || "تم"; }); }, function () { return "فشل الاتصال بالسيرفر"; }).then(function (m) {
      me.busy = false; if (AD !== me) return; aDraw(); if (aq("#caMsg")) aMsg(m); else F.toast(m); return true;
    });
  }
  function aGw(g) {
    g = Math.floor(Number(g)); if (AD.busy || !(g >= 1 && g <= maxGw()) || g === AD.gw) { aDraw(); return; }
    if (pendN()) { F.toast("سجّل الكباتن اللي اخترتهم الأول، أو دوس تراجع"); aDraw(); return; }
    AD.gw = g; AD.open = ""; AD.arm = ""; AD.picks = null; aDraw(); aLoad();
  }
  function aLogin() {
    var i = aq("#caKey"), k = i ? i.value.trim() : ""; if (!k) { aMsg("اكتب المفتاح الأول"); return; }
    aMsg("بيتأكد..."); var me = AD;
    F.api({ api: "tmCheck", key: k }).then(function (r) {
      if (AD !== me) return;
      if (!r || !r.success) { aMsg((r && r.message) || "المفتاح غلط"); return; }
      KEYS.set(k); AD.key = k; AD.v = "caps"; aDraw(); aLoad();
    }).catch(function () { if (AD === me) aMsg("فشل الاتصال بالسيرفر"); });
  }
  function aPick(id) {
    var rows = aRows(), r = rows.filter(function (x) { return x.k === AD.open; })[0]; if (!r) return;
    var m = r.e.members.filter(function (x) { return String(x.entryId) === String(id); })[0]; if (!m) return;
    AD.leave = false;
    if (String(id) === r.id) delete AD.pend[r.k]; else AD.pend[r.k] = { team: r.team, contest: r.contest, entryId: String(id), person: m.person };
    /* تيم كان فاضي: نفتح اللي بعده الفاضي على طول. تعديل: نقفله */
    var nx = null, q0 = nz(AD.q); if (!r.cap && !q0) nx = rows.slice(rows.indexOf(r) + 1).filter(function (x) { return !x.cap && !AD.pend[x.k]; })[0];
    AD.open = nx ? nx.k : ""; aList();
    var op = aq(".ca-tm.op"); if (op && op.scrollIntoView) op.scrollIntoView({ block: "nearest" });
  }
  function bindAdmin(d) {
    d.addEventListener("click", function (e) {
      if (!AD) return; if (e.target === d) { adminClose(); return; }
      var b = e.target.closest("[data-ca]"); if (!b || b.disabled) return; var a = b.getAttribute("data-ca"), v = b.getAttribute("data-v"), I = ST.info || {};
      if (a === "close") adminClose();
      else if (a === "drop") adminClose(true);
      else if (a === "login") aLogin();
      else if (a === "tip") { AD.tip = AD.tip === v ? "" : v; aDraw(); }
      else if (AD.busy) return;
      else if (a === "tab") { AD.v = v; AD.arm = ""; AD.tip = ""; aDraw(); }
      else if (a === "gw") aGw(AD.gw + Number(v));
      else if (a === "reload") aLoad();
      else if (a === "left") { AD.f = AD.f === "left" ? "all" : "left"; AD.open = ""; aList(); }
      else if (a === "team") { AD.open = AD.open === v ? "" : v; aList(); }
      else if (a === "pick") aPick(v);
      else if (a === "undo") { AD.pend = {}; AD.leave = false; aList(); if (AD.v !== "caps") aFoot(); }
      else if (a === "paste") { if (pendN()) { F.toast("سجّل الكباتن اللي اخترتهم الأول، أو دوس تراجع"); return; } AD.v = "paste"; AD.tip = ""; aDraw(); var tx = aq("#caText"); if (tx) tx.focus(); }
      else if (a === "back") { AD.v = "caps"; AD.tip = ""; aDraw(); }
      else if (a === "save") aSave(AD.pend, function (r) { Object.keys(r.saved).forEach(function (k) { delete AD.pend[k]; }); AD.open = ""; if (AD.v === "caps") aList(); else aFoot(); });
      else if (a === "psave") aSave(AD.map, function (r) {
        /* اللي اتسجل بيخرج من الصندوق، واللي فيه مشكلة بيفضل عشان يتصلّح */
        var keep = parseBulk(AD.text).filter(function (x) { return x.err || x.picks.some(function (p) { return !r.saved[x.team + "|" + p.contest]; }); }).map(function (x) { return x.raw; });
        AD.text = keep.join("\n"); if (!keep.length) AD.v = "caps"; aDraw();
      });
      else if (a === "lock") aRun(b, { api: "capLock", locked: I.locked ? 0 : 1 });
      else if (a === "auto") aRun(b, { api: "capAuto", from: I.autoFrom > 0 ? "off" : "" });
      else if (a === "init") aRun(b, { api: "capInit" });
      else if (a === "copy") { if (AD.picks) copyText(rowsText(aRows()), "اتنسخ (تلصقه في إكسيل/واتساب)"); else F.toast("استنى لحد ما الكباتن تتحمّل"); }
      else if (a === "clear") {
        if (AD.arm !== "clear") { AD.arm = "clear"; aDraw(); return; }
        var g = AD.gw; aRun(b, { api: "capClear", gw: g }).then(function (ok) { ST.hist = {}; if (window.__capPicks) window.__capPicks.fresh(); if (ok && AD) { AD.pend = {}; aLoad(); aFoot(); } if (F.load && g === S.gw) F.load(); });
      }
      else if (a === "logout") { KEYS.set(""); ST.admin = ""; adminClose(true); F.toast("خرجت من وضع الأدمن"); }
      else if (a === "crests") { if (!pendN()) { adminClose(true); window.__crests.open(); } else adminClose(); }
    });
    d.addEventListener("input", function (e) { if (!AD) return; if (e.target.id === "caText") { AD.text = e.target.value; aPaste(); } else if (e.target.id === "caQ") { AD.q = e.target.value; AD.open = ""; aList(); } });
    d.addEventListener("change", function (e) { if (AD && e.target.id === "caGw") aGw(e.target.value); });
    d.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "caKey") aLogin(); else if (e.key === "Escape") adminClose(); });
  }

  /* ---------- الأحداث ---------- */
  ROOT.addEventListener("click", function (e) {
    var t = e.target, b;
    if ((b = t.closest("[data-capc]"))) { ST.sel[b.getAttribute("data-capc")] = b.getAttribute("data-cape"); persistUI(); drawBlocks(); return; }
    if ((b = t.closest("[data-capvg]"))) { var vv = b.getAttribute("data-capvg"); if (vv === "toggle") { ST.hp = !ST.hp; drawBoard(); } else pickView(vv); return; }
    if ((b = t.closest("[data-capg]"))) { ST.grp = b.getAttribute("data-capg"); persistUI(); drawBoard(); return; }
    if ((b = t.closest("[data-caps]"))) { var k = b.getAttribute("data-caps"); if (ST.sk === k) ST.sd = -ST.sd; else { ST.sk = k; ST.sd = 1; } persistUI(); drawBoard(); return; }
    if (t.closest("[data-capcopy]")) { copyBoard(); return; }
    if (t.closest("[data-capeye]")) { ST.show = !ST.show; var pw = q("#capPwd"); if (pw) pw.type = ST.show ? "text" : "password"; var ey = t.closest("[data-capeye]"); ey.innerHTML = eyeSvg(ST.show); return; }
    if (t.closest("[data-capsave]")) { save(); return; }
    if ((b = t.closest("[data-capact]"))) { var a = b.getAttribute("data-capact"); if (a === "admin") adminOpen(); else if (a === "retry") { ST.err = ""; ST.info = null; load(); } return; }
  });
  ROOT.addEventListener("change", function (e) {
    var t = e.target, k = t.getAttribute && t.getAttribute("data-capcol");
    if (!k) return;
    var left = COLS.filter(function (c) { return c.k !== k && CV[c.k]; }).length;
    if (!t.checked && !left) { t.checked = true; F.toast("لازم يفضل عمود واحد على الأقل ظاهر"); return; }
    CV[k] = t.checked ? 1 : 0; saveCols(); drawBoard();
  });
  ROOT.addEventListener("input", function (e) {
    var t = e.target;
    if (t.id === "capPwd") ST.pwd = t.value;
    else if (t.id === "capTeamIn") {
      var f = findTeam(t.value);
      if (f && f !== ST.team) { ST.team = f; seedSel(); persistUI(); drawBlocks(); msg("", true); }
      else if (!f && ST.team && !t.value.trim()) { ST.team = ""; ST.sel = {}; persistUI(); drawBlocks(); }
    }
  });
  ROOT.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "capPwd") save(); });

  /* ---------- اختيارات الكباتن لباقي التطبيق ----------
     window.__capPicks.get(gw) -> Promise<{ "اسم التيم": [{ entryId, mult, contest }] }>
     بتستخدمها المقارنة في البطولات علشان الكابتن يبقى اللي التيم اختاره فعلًا (مش أقل لاعب). */
  var PK = { t: 0, caps: null, p: null }, PI = { t: 0, info: null, p: null };
  function pkCaps() {
    if (PK.caps && Date.now() - PK.t < 40000) return Promise.resolve(PK.caps);
    if (PK.p) return PK.p;
    PK.p = F.api({ api: "capHistory" }).then(function (r) { PK.p = null; if (r && r.success) { PK.caps = r.caps || {}; PK.t = Date.now(); } return PK.caps || {}; }).catch(function () { PK.p = null; return PK.caps || {}; });
    return PK.p;
  }
  function pkInfo() {
    if (ST.info) return Promise.resolve(ST.info);
    if (PI.info && Date.now() - PI.t < 120000) return Promise.resolve(PI.info);
    if (PI.p) return PI.p;
    PI.p = F.api({ api: "capInfo" }).then(function (r) { PI.p = null; if (r && r.success !== false) { PI.info = r; PI.t = Date.now(); } return PI.info || { teams: [] }; }).catch(function () { PI.p = null; return PI.info || { teams: [] }; });
    return PI.p;
  }
  window.__capPicks = {
    get: function (gw) {
      return Promise.all([pkCaps(), pkInfo()]).then(function (a) {
        var G = a[0][gw] || {}, info = a[1] || {}, out = {}, seen = {};
        (info.teams || []).forEach(function (e) {
          var k1 = e.team + "|" + (e.contest || ""), id = G[k1];
          if (id === undefined) id = G[e.team + "|" + e.contest];
          if (id === undefined || id === null || id === "") return;
          seen[k1] = 1; (out[e.team] = out[e.team] || []).push({ entryId: String(id), mult: Number(e.capMult) === 3 ? 3 : 2, contest: e.contest || "" });
        });
        Object.keys(G).forEach(function (k) {
          if (seen[k] || G[k] === "" || G[k] == null) return;
          var i = k.lastIndexOf("|"), team = i > -1 ? k.slice(0, i) : k;
          (out[team] = out[team] || []).push({ entryId: String(G[k]), mult: 2, contest: i > -1 ? k.slice(i + 1) : "" });
        });
        return out;
      });
    },
    fresh: function () { PK.t = 0; PI.t = 0; }
  };

  /* ---------- ربطها بالتطبيق ---------- */
  R.tabs.push({ id: "captain", name: "كبتنة التيمات" });
  var _title = R.title;
  R.title = function (t) { return t === "captain" ? "كبتنة التيمات" : (_title ? _title(t) : null); };
  R.views.captain = function () { return '<div id="capHost"></div>'; };
  var _ra = R.afterRender;
  R.afterRender = function () {
    if (_ra) _ra();
    var on = S.tab === "captain";
    if (on) {
      var host = F.$("#capHost");
      if (host) { host.appendChild(ROOT); if (!wasCap) { if (ST.info) { draw(); load(true); } else load(); } }
      if (!tmr) tmr = setInterval(function () { if (S.tab === "captain") tick(); }, 1000);
    }
    wasCap = on;
  };
})();
