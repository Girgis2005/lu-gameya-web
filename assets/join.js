// Lu Gameya invite page. Reads ?c=<CODE> and ?l=ar|en. No network calls, no storage, no trackers.
// Everything is written with textContent; nothing from the URL is ever parsed as HTML.
(function () {
  'use strict';
  // Same alphabet as the app: no 0/O, 1/I/L.
  var PKG = 'com.lugameya.app';
  var PLAY = 'https://play.google.com/store/apps/details?id=' + PKG;
  var S = {
    ar: {
      app: 'جمعيتي', h: 'اتدعيت لجمعية', sub: 'على تطبيق جمعيتي. هتختار اسمك، والمنظّم هيوافق على طلبك.',
      lbl: 'كود الجمعية', copy: 'انسخ الكود', copied: 'اتنسخ', open: 'افتح في جمعيتي', or: 'مش عندك التطبيق؟',
      get: 'نزّل التطبيق', badT: 'اللينك ده ناقص', badB: 'مالقيناش كود جمعية فيه. اطلب من المنظّم يبعتلك الـ QR أو الكود تاني.',
      howT: 'لو أول مرة', s1: 'نزّل جمعيتي من Google Play، واعمل حساب.',
      s1ios: 'على موبايل أندرويد: نزّل جمعيتي من Google Play، واعمل حساب.',
      s2: ['دوس ', 'معايا كود', '، واكتب الكود اللي فوق أو الصقه.'],
      s2bad: ['دوس ', 'معايا كود', '، واكتب الكود اللي المنظّم هيبعتهولك.'],
      s3: 'اختار اسمك، واستنى موافقة المنظّم.',
      priv: 'الصفحة دي فيها الكود بس. مش بتعرف أي حاجة تانية عن الجمعية، ومش بتسجّل حاجة.',
      ios: 'جمعيتي على أندرويد بس دلوقتي. تقدر تنسخ الكود وتبعته لحد عنده أندرويد.',
      pp: 'سياسة الخصوصية', other: 'English', title: 'انضم لجمعية · جمعيتي'
    },
    en: {
      app: 'Lu Gameya', h: 'You’re invited to a gameya', sub: 'On the Lu Gameya app. You pick your name, and the organiser approves your request.',
      lbl: 'Gameya code', copy: 'Copy code', copied: 'Copied', open: 'Open in Lu Gameya', or: 'Don’t have the app?',
      get: 'Get the app', badT: 'This link is incomplete', badB: 'There’s no gameya code in it. Ask the organiser to send you the QR or the code again.',
      howT: 'First time?', s1: 'Get Lu Gameya on Google Play and make an account.',
      s1ios: 'On an Android phone, get Lu Gameya on Google Play and make an account.',
      s2: ['Tap ', 'I have a code', ', then type or paste the code above.'],
      s2bad: ['Tap ', 'I have a code', ', then type the code the organiser sends you.'],
      s3: 'Pick your name and wait for the organiser to approve.',
      priv: 'This page only has the code. It knows nothing else about the gameya and records nothing.',
      ios: 'Lu Gameya is on Android only for now. You can copy the code and send it to someone with an Android phone.',
      pp: 'Privacy policy', other: 'العربية', title: 'Join a gameya · Lu Gameya'
    }
  };

  // Same rules as the app (lib/cloud/join_link.dart, _strict): exactly one c=, upper-cased,
  // only space, no-break space and tab dropped, Arabic-Indic digits turned into Latin ones.
  // Anything else (a dash, a second c=, a banned letter) means no code.
  // Upper-casing is one character to one character, like Dart: ß or ﬀ stay as they are
  // (JS alone would turn them into SS and FF), so they make it not a code.
  function upper(s) {
    var out = '';
    for (var ch of s) {
      var u = ch.toUpperCase();
      out += Array.from(u).length === 1 ? u : ch;
    }
    return out;
  }
  function strict(s) {
    var up = upper(s), out = '';
    for (var i = 0; i < up.length; i++) {
      var c = up.charCodeAt(i);
      if (c === 0x20 || c === 0xA0 || c === 0x09) continue;
      if (c >= 0x0660 && c <= 0x0669) c = 0x30 + c - 0x0660; // ٠-٩
      else if (c >= 0x06F0 && c <= 0x06F9) c = 0x30 + c - 0x06F0; // ۰-۹
      out += String.fromCharCode(c);
    }
    return /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/.test(out) ? out : '';
  }

  var q = new URLSearchParams(location.search);
  var cs = q.getAll('c');
  var code = cs.length === 1 ? strict(cs[0]) : '';
  // The app is on Android only. iPadOS reports itself as a Mac with touch.
  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var lang = q.get('l');
  if (lang !== 'ar' && lang !== 'en') lang = (navigator.language || '').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
  var t = S[lang];
  var $ = function (id) { return document.getElementById(id); };

  var root = document.documentElement;
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t.title;
  Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
    el.textContent = t[el.getAttribute('data-t')];
  });

  function setSteps(parts) {
    var li = $('s2'), ui = document.createElement('span');
    ui.className = 'ui';
    ui.textContent = parts[1];
    li.textContent = '';
    li.appendChild(document.createTextNode(parts[0]));
    li.appendChild(ui);
    li.appendChild(document.createTextNode(parts[2]));
  }

  // Language pill keeps the code and flips ?l.
  var other = lang === 'ar' ? 'en' : 'ar', lk = $('lang'), u = new URLSearchParams();
  if (code) u.set('c', code);
  u.set('l', other);
  lk.href = '?' + u.toString();
  lk.textContent = t.other;
  lk.lang = other;
  lk.hreflang = other;
  $('pp').href = lang === 'en' ? 'index.html#en' : 'index.html';

  if (ios) {
    $('ios').hidden = false;
    $('get').hidden = true;
    $('open').hidden = true;
    $('or').hidden = true;
    $('s1').textContent = t.s1ios;
  }

  if (!code) { setSteps(t.s2bad); return; }

  $('bad').hidden = true;
  $('ok').hidden = false;
  setSteps(t.s2);

  var box = $('tiles');
  box.setAttribute('aria-label', t.lbl + ': ' + code.split('').join(' '));
  code.split('').forEach(function (ch) {
    var s = document.createElement('span');
    s.textContent = ch;
    s.setAttribute('aria-hidden', 'true');
    box.appendChild(s);
  });

  // Android: the intent URL opens the app if it is installed, Play if not. Elsewhere: the custom scheme.
  $('open').href = /android/i.test(ua)
    ? 'intent://join/' + code + '#Intent;scheme=lugameya;package=' + PKG + ';S.browser_fallback_url=' + encodeURIComponent(PLAY) + ';end'
    : 'lugameya://join/' + code;

  var cp = $('copy'), lab = cp.querySelector('span'), text = code.slice(0, 3) + ' ' + code.slice(3);
  function done() {
    lab.textContent = t.copied;
    setTimeout(function () { lab.textContent = t.copy; }, 2000);
  }
  function fallback() {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { if (document.execCommand('copy')) done(); } catch (e) { /* nothing to do */ }
    document.body.removeChild(ta);
  }
  cp.addEventListener('click', function () {
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  });
})();
