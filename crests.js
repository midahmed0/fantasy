/* crests.js - شعارات التيمات: الأدمن بيرفع الصور من التطبيق وبتظهر عند كل الناس (الباك إند: Crests.gs)
   الصورة بتتصغّر على الجهاز قبل الرفع. آخر نسخة بتتخزن على الجهاز، والسيرفر بيبعتها تاني لو اتغيّرت بس.
   "كذا صورة مرة واحدة": كل صورة بتروح للتيم اللي اسمه زي اسم الملف، واللي مش معروف بتختارله من قايمة. */
(function () {
  "use strict";
  var F = window.__fc, R = F.R, S = F.S, esc = F.esc, OKS = /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+\/=]+$/;
  var C = { v: -1, m: {} }, names = null, un = [], busy = false, target = "", note = "";
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function clean(m) { var o = {}; Object.keys(m || {}).forEach(function (t) { if (OKS.test(m[t])) o[t] = m[t]; }); return o; }
  try { var c0 = JSON.parse(ls("fc_crests") || "null"); if (c0) C = { v: c0.v, m: clean(c0.m) }; } catch (e) {}
  function keep() { ls("fc_crests", JSON.stringify(C)); }
  function fetchAll() {
    return F.api({ api: "crestGet", v: C.v }).then(function (r) {
      if (!r || !r.success || r.same) return;
      var had = Object.keys(C.m).length; C = { v: r.v, m: clean(r.items) }; keep();
      if (had || Object.keys(C.m).length) { F.render(); paint(); }
    }).catch(function () {});
  }

  var st = document.createElement("style");
  st.textContent = ".cr-r{display:flex;align-items:center;gap:12px;min-height:66px;border-bottom:1px solid var(--ln)}.cr-r b{flex:1;min-width:0;font-size:15.5px;font-weight:600;overflow-wrap:anywhere}.cr-r .chip{border:1px solid var(--ln);min-height:40px;padding:0 16px;font:inherit;font-size:14px;color:var(--tx);cursor:pointer}.cr-r .no{color:var(--ng)}.cr-r img.nw{width:44px;height:44px;object-fit:contain;flex:none}.cr-r select.sr{flex:1;min-width:0}.cr-n{margin:10px 2px;font-size:14px;line-height:1.75;color:var(--mu)}.cr-n:empty{display:none}.cr-k{display:grid;gap:10px;margin-top:12px}";
  document.head.appendChild(st);
  function pickFile(multi) {
    var i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.multiple = !!multi;
    i.onchange = function () { files([].slice.call(i.files || []), multi); }; i.click();
  }

  function nz(s) { return String(s || "").toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^a-z0-9\u0600-\u06FF]+/g, " ").trim(); }
  function teams() {
    var o = {}; (names || []).forEach(function (t) { o[t] = 1; }); ((S.D && S.D.members) || []).forEach(function (m) { if (m.team) o[m.team] = 1; }); Object.keys(C.m).forEach(function (t) { o[t] = 1; });
    return Object.keys(o).sort(function (a, b) { return a.localeCompare(b, "ar"); });
  }
  /* تصغير: 128 بكسل، ولو لسه كبيرة على خلية الشيت بنصغّر أكتر. الشفافية بتفضل زي ما هي */
  function shrink(file) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error("img")); };
      im.onload = function () {
        var w = im.naturalWidth || 256, h = im.naturalHeight || 256, out = "";
        [128, 96, 72, 48].some(function (mx) {
          var k = Math.min(1, mx / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
          var x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, c.width, c.height); out = c.toDataURL("image/webp", 0.9); return out.length < 44000;
        });
        URL.revokeObjectURL(u); if (OKS.test(out) && out.length < 45000) ok(out); else no(new Error("big"));
      };
      im.src = u;
    });
  }
  function files(L, multi) {
    if (!L.length || busy) return; var got = {}, bad = [], T = teams(), tm = target; say("بيجهّز الصور...");
    Promise.all(L.map(function (f) {
      return shrink(f).then(function (d) {
        if (!multi) { got[tm] = d; return; }
        var n = nz(f.name.replace(/\.[^.]+$/, "")), hit = T.filter(function (t) { return nz(t) === n; });
        if (hit.length === 1) got[hit[0]] = d; else un.push({ n: f.name, d: d });
      }, function () { bad.push(f.name); });
    })).then(function () {
      var tail = bad.length ? "الصور دي ماتفتحتش: " + bad.join("، ") : "";
      if (Object.keys(got).length) send(got, tail); else { note = tail; paint(); }
    });
  }
  function send(items, tail) {
    busy = true; say("بيحفظ...");
    return fetch(F.CFG.API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ api: "crestSave", key: ls("fc_key") || "", items: items }) }).then(function (r) { return r.json(); }).then(function (r) {
      busy = false;
      if (!r || !r.success) { var m = (r && r.message) || "تعذّر الحفظ"; note = m.indexOf("غير معروف") > -1 ? "السيرفر لسه على النسخة القديمة: ضيف Crests.gs وبدّل Api.gs في Apps Script، وبعدها Deploy ثم New version." : m; if (m.indexOf("ADMIN_KEY") > -1) ls("fc_key", null); paint(); return false; }
      Object.keys(items).forEach(function (t) { if (items[t]) C.m[t] = items[t]; else delete C.m[t]; });
      /* v = -1: الفتحة الجاية بتجيب النسخة الكاملة من السيرفر (ممكن أدمن تاني يكون رفع حاجة) */
      C.v = -1; keep(); note = tail || ""; F.toast("اتحفظ"); F.render(); paint(); return true;
    }).catch(function () { busy = false; note = "فشل الاتصال بالسيرفر"; paint(); return false; });
  }
  function say(t) { note = t; var n = document.getElementById("crNote"); if (n) n.textContent = t; }

  function html() {
    if (!ls("fc_key")) return '<div class="cr-k"><label for="crKey">مفتاح الأدمن (ADMIN_KEY)</label><input class="sr" id="crKey" type="password" autocomplete="off"><button type="button" class="btn b1" data-cr="login">دخول</button></div><p class="cr-n" id="crNote" aria-live="polite">' + esc(note) + "</p>";
    var T = teams(), n = T.filter(function (t) { return C.m[t]; }).length;
    return '<div class="cr-k"><button type="button" class="btn b1" data-cr="multi">رفع كذا صورة مرة واحدة</button></div><p class="cr-n">سمّي كل صورة باسم التيم وهتروح لمكانها لوحدها، أو ارفع لكل تيم من تحت. ' + n + " من " + T.length + ' ليهم شعار.</p><p class="cr-n" id="crNote" aria-live="polite">' + esc(note) + "</p>" +
      un.map(function (u, i) { return '<div class="cr-r"><img class="nw" src="' + u.d + '" alt="' + esc(u.n) + '"><select class="sr" data-crun="' + i + '" aria-label="الشعار ده لأنهي تيم"><option value="">الشعار ده لمين؟</option>' + T.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + "</option>"; }).join("") + '</select><button type="button" class="chip" data-cr="skip" data-v="' + i + '">تجاهل</button></div>'; }).join("") +
      T.map(function (t) { return '<div class="cr-r">' + (F.crest ? F.crest(t, 42) : "") + "<b>" + esc(t) + "</b>" + (C.m[t] ? '<button type="button" class="chip no" data-cr="del" data-v="' + esc(t) + '">مسح</button>' : "") + '<button type="button" class="chip" data-cr="one" data-v="' + esc(t) + '">' + (C.m[t] ? "تغيير" : "رفع") + "</button></div>"; }).join("");
  }
  function entry() { return S.stack.filter(function (x) { return x.kind === "crests"; })[0]; }
  function paint() { var e = entry(); if (!e) return; e.html = html(); if (S.stack[S.stack.length - 1] !== e) return; var sh = document.getElementById("sheet"), y = sh.scrollTop; F.paintSheet(); sh.scrollTop = y; }
  function open() {
    note = ""; un = []; F.push("شعارات التيمات", html(), "crests");
    if (!names) F.api({ api: "capInfo" }).then(function (r) { names = ((r && r.teams) || []).map(function (e) { return e.team; }); if (!busy) paint(); }).catch(function () {});
  }
  function login() {
    var i = document.getElementById("crKey"), k = i ? i.value.trim() : ""; if (!k) { say("اكتب المفتاح الأول"); return; } say("بيتأكد...");
    F.api({ api: "tmCheck", key: k }).then(function (r) { if (r && r.success) { ls("fc_key", k); note = ""; paint(); } else say((r && r.message) || "المفتاح غلط"); }).catch(function () { say("فشل الاتصال بالسيرفر"); });
  }

  var _c = R.click;
  R.click = function (e) {
    var t = e.target, b = t.closest && t.closest("[data-cr]");
    if (t.closest && t.closest("#crestb")) { document.body.classList.remove("dro"); open(); return true; }
    if (b) {
      var a = b.getAttribute("data-cr"), v = b.getAttribute("data-v"); if (busy) return true;
      if (a === "login") login();
      else if (a === "multi") pickFile(true);
      else if (a === "one") { target = v; pickFile(false); }
      else if (a === "skip") { un.splice(Number(v), 1); paint(); }
      else if (a === "del") { if (b._arm) { var o = {}; o[v] = ""; send(o); } else { b._arm = 1; b.textContent = "تأكيد المسح"; } }
      return true;
    }
    return _c ? _c(e) : false;
  };
  var _h = R.change;
  R.change = function (e) {
    var i = e.target.getAttribute && e.target.getAttribute("data-crun");
    if (i != null && e.target.value && !busy) { var u = un[Number(i)], o = {}; o[e.target.value] = u.d; send(o).then(function (ok) { if (ok) { un.splice(un.indexOf(u), 1); paint(); } }); return; }
    if (_h) _h(e);
  };
  /* الزرار في "المزيد" بيظهر للأدمن بس (اللي مفتاحه محفوظ على الجهاز) */
  var _a = R.afterRender;
  R.afterRender = function () {
    if (_a) _a(); var ns = document.querySelector("#drawer .ns"), b = document.getElementById("crestb");
    if (!ls("fc_key")) { if (b) b.remove(); } else if (ns && !b) { b = document.createElement("button"); b.className = "tl"; b.id = "crestb"; b.textContent = "شعارات التيمات"; ns.appendChild(b); }
  };
  window.__crests = { get: function (t) { return C.m[t] || ""; }, open: open };
  fetchAll();
})();
