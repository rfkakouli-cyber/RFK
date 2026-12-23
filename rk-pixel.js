/* RK Pixel — تتبّع زوار rfkakouli.com وضغطات الواتساب
   التركيب: قبل </body>  →  <script src="/rk-pixel.js" defer></script>
   أي خانة فاضية = المنصة ما تشتغل. */
(function () {
  "use strict";
  var IDS = {
    meta: "",     // رقم Meta Pixel (أرقام فقط)
    ga4: "",      // G-XXXXXXXXXX
    tiktok: "",   // رقم TikTok Pixel
    snapchat: ""  // رقم Snap Pixel
  };
  var CURRENCY = "KWD";
  var WA_REF = true; // يضيف كود مصدر لرسالة الواتساب إذا الزائر جاي من إعلان أو رابط حملة

  if (window.__rkPixel) return; // حماية من التركيب مرتين
  window.__rkPixel = true;

  function load(src) {
    var s = document.createElement("script");
    s.async = true; s.src = src;
    document.head.appendChild(s);
  }

  /* ---------- تشغيل المنصات ---------- */
  if (IDS.meta) {
    if (!window.fbq) {
      var n = window.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!window._fbq) window._fbq = n;
      n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      load("https://connect.facebook.net/en_US/fbevents.js");
    }
    fbq("set", "autoConfig", false, IDS.meta); // نرسل أحداثنا فقط، بدون التقاط تلقائي للأزرار
    fbq("init", IDS.meta);
    fbq("track", "PageView");
  }
  if (IDS.ga4) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", IDS.ga4);
    load("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(IDS.ga4));
  }
  if (IDS.tiktok) {
    window.TiktokAnalyticsObject = "ttq";
    var t = window.ttq = window.ttq || [];
    t.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready",
      "alias", "group", "enableCookie", "disableCookie"];
    t.setAndDefer = function (o, m) {
      o[m] = function () { o.push([m].concat([].slice.call(arguments))); };
    };
    t.methods.forEach(function (m) { t.setAndDefer(t, m); });
    var ttUrl = "https://analytics.tiktok.com/i18n/pixel/events.js";
    t._i = {}; t._i[IDS.tiktok] = []; t._i[IDS.tiktok]._u = ttUrl;
    t._t = {}; t._t[IDS.tiktok] = +new Date();
    t._o = {}; t._o[IDS.tiktok] = {};
    load(ttUrl + "?sdkid=" + encodeURIComponent(IDS.tiktok) + "&lib=ttq");
    t.page();
  }
  if (IDS.snapchat) {
    if (!window.snaptr) {
      var q = window.snaptr = function () {
        q.handleRequest ? q.handleRequest.apply(q, arguments) : q.queue.push(arguments);
      };
      q.queue = [];
      load("https://sc-static.net/scevent.min.js");
    }
    snaptr("init", IDS.snapchat);
    snaptr("track", "PAGE_VIEW");
  }

  /* ---------- أسماء الأحداث: [Meta, GA4, TikTok, Snapchat] ---------- */
  var MAP = {
    view:      ["ViewContent", "view_item", "ViewContent", "VIEW_CONTENT"],
    customize: ["CustomizeProduct", "customize_product", "CustomizeProduct", "CUSTOM_EVENT_1"],
    basket:    ["AddToCart", "add_to_cart", "AddToCart", "ADD_CART"],
    checkout:  ["InitiateCheckout", "begin_checkout", "InitiateCheckout", "START_CHECKOUT"],
    whatsapp:  ["Contact", "whatsapp_click", "Contact", "CUSTOM_EVENT_2"],
    signup:    ["Lead", "generate_lead", "SubmitForm", "SIGN_UP"],
    map:       ["FindLocation", "get_directions", "FindLocation", "CUSTOM_EVENT_3"]
  };
  function send(key, item, value) {
    var e = MAP[key], hasValue = value > 0;
    var m = {}, g = { transport_type: "beacon" }, tt = {}, sn = {};
    if (item) {
      m.content_name = item;
      g.items = [{ item_id: item, item_name: item }];
      tt.contents = [{ content_id: item, content_name: item, content_type: "product" }];
      sn.item_ids = [item];
    }
    if (hasValue) {
      m.value = g.value = tt.value = sn.price = value;
      m.currency = g.currency = tt.currency = sn.currency = CURRENCY;
    }
    if (IDS.meta) fbq("track", e[0], m);
    if (IDS.ga4) gtag("event", e[1], g);
    if (IDS.tiktok) ttq.track(e[2], tt);
    if (IDS.snapchat) snaptr("track", e[3], sn);
  }

  /* ---------- مصدر الزائر ← كود قصير مثل RK-IG-4821 ---------- */
  function visitorRef() {
    var KEY = "rk_ref", saved = "";
    try { saved = sessionStorage.getItem(KEY) || ""; } catch (x) {}
    var p = new URLSearchParams(location.search);
    var src = (p.get("utm_source") || "").toLowerCase(), code = "";
    if (/^(ig|insta)/.test(src)) code = "IG";
    else if (/^(fb|facebook|meta)/.test(src)) code = "FB";
    else if (/tiktok/.test(src) || p.get("ttclid")) code = "TT";
    else if (/snap/.test(src) || p.get("ScCid")) code = "SC";
    else if (/google/.test(src) || p.get("gclid")) code = "GG";
    else if (p.get("fbclid")) code = "META";
    else if (src) code = "WEB";
    if (!code) return saved;
    if (saved.indexOf("RK-" + code + "-") === 0) return saved;
    var ref = "RK-" + code + "-" + Math.floor(1000 + Math.random() * 9000);
    try { sessionStorage.setItem(KEY, ref); } catch (x) {}
    return ref;
  }
  var ref = WA_REF ? visitorRef() : "";
  function addRef(a) {
    if (!ref) return;
    var u = new URL(a.href), text = u.searchParams.get("text") || "السلام عليكم / Hello";
    if (text.indexOf(ref) > -1) return;
    a.href = u.origin + u.pathname + "?text=" + encodeURIComponent(text + "\n\nRef: " + ref);
  }

  /* ---------- ربط أزرار الموقع ---------- */
  var L_SHAPE = "FAISAL'S L Shape Sofa";
  function num(id) {
    var el = document.getElementById(id);
    return el ? parseFloat(el.textContent) || 0 : 0;
  }
  var customized = false;
  function customize() {
    if (customized) return;
    customized = true;
    send("customize", L_SHAPE);
  }
  var openPiece = "";

  document.addEventListener("click", function (ev) {
    var el = ev.target.closest && ev.target.closest("a,button");
    if (!el) return;
    var href = el.href || "";

    if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) {
      var item = "", value = 0;
      if (el.id === "waOrder") { item = L_SHAPE; value = num("totalAmt"); }
      else if (el.id === "basketWa") { value = num("basketTotal"); if (value) item = L_SHAPE; }
      else if (el.id === "pmWa") item = openPiece;
      else {
        // زر داخل بطاقة قطعة واحدة = نعرف القطعة. غيره (مثل الزر العائم) = استفسار عام
        var near = el.parentElement ? el.parentElement.querySelectorAll("[data-piece]") : [];
        if (near.length === 1) item = near[0].getAttribute("data-piece");
      }
      if (value) send("checkout", item, value);
      send("whatsapp", item, value);
      addRef(el);
      return;
    }
    if (/^https:\/\/maps\.app\.goo\.gl\//.test(href)) { send("map"); return; }
    if (el.id === "addBasket") { send("basket", L_SHAPE, num("totalAmt")); return; }
    if (el.hasAttribute("data-piece")) {
      openPiece = el.getAttribute("data-piece");
      send("view", openPiece);
      return;
    }
    if (el.hasAttribute("data-step") || el.hasAttribute("data-fabric") || el.hasAttribute("data-colour")) customize();
  }, true);

  document.addEventListener("input", function (ev) {
    if (/^(sideA|sideB|shadeText|shadePicker)$/.test(ev.target.id)) customize();
  }, true);

  /* الاشتراك: نحسبه فقط إذا الموقع قبل البيانات، وما نرسل الاسم ولا الإيميل */
  document.addEventListener("submit", function (ev) {
    var f = ev.target;
    if (!f.classList.contains("subscribe-form") || f.classList.contains("done")) return;
    var on = f.querySelector("[data-set-mode].on");
    var isSignup = !on || on.getAttribute("data-set-mode") === "signup";
    setTimeout(function () {
      if (isSignup && f.classList.contains("done")) send("signup");
    }, 0);
  }, true);
})();
