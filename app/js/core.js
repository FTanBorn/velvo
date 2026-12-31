/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Velvo — çekirdek: yardımcılar, Xtream API, kayıtlı veriler, odak motoru, yönlendirici.
 * Sadece ES5 (webOS 3.x / Chrome 38): let/const, ok fonksiyon, template string,
 * Object.assign, Array.find, String.includes/startsWith, Element.closest YOK.
 */
var App = (function () {
  'use strict';

  var A = {};

  // ---------------------------------------------------------------- yardımcılar

  A.$ = function (sel, root) { return (root || document).querySelector(sel); };
  A.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  A.h = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };

  A.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };

  A.extend = function (dst) {
    for (var i = 1; i < arguments.length; i++) {
      var src = arguments[i];
      if (!src) continue;
      for (var k in src) if (src.hasOwnProperty(k)) dst[k] = src[k];
    }
    return dst;
  };

  A.parentWith = function (el, cls, stop) {
    while (el && el !== stop && el !== document.body) {
      if (el.classList && el.classList.contains(cls)) return el;
      el = el.parentNode;
    }
    return null;
  };

  var logs = [];
  A.log = function (msg) {
    logs.push(new Date().toISOString().slice(11, 19) + ' ' + msg);
    if (logs.length > 400) logs.shift();
    if (window.console) console.log('[sahne] ' + msg);
  };
  window.__sahneLogs = logs;
  window.onerror = function (msg, src, line) { A.log('HATA: ' + msg + ' @' + String(src).split('/').pop() + ':' + line); };

  A.fmtTime = function (sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    var h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s;
  };

  A.fmtDuration = function (secOrHms) {
    var sec = secOrHms;
    if (typeof secOrHms === 'string') {
      var p = secOrHms.split(':');
      sec = p.length === 3 ? (+p[0]) * 3600 + (+p[1]) * 60 + (+p[2]) : +secOrHms;
    }
    sec = Math.round(sec || 0);
    if (!sec) return '';
    var h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60);
    return h ? h + ' sa ' + m + ' dk' : m + ' dk';
  };

  var toastTimer = null;
  A.toast = function (text) {
    var t = A.$('#toast');
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  };

  // ---------------------------------------------------------------- ikonlar

  A.icon = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/></svg>',
    series: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 3l4 4 4-4"/></svg>',
    live: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="2"/><path d="M7.8 16.2a6 6 0 010-8.4M16.2 7.8a6 6 0 010 8.4M5 19a10 10 0 010-14M19 5a10 10 0 010 14"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>',
    heartFill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 108-8H8"/><path d="M8 1L5 4l3 3"/></svg>',
    trailer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>'
  };

  // ---------------------------------------------------------------- başlık temizleme

  var PLATFORMS = { NF: 'Netflix', DSNP: 'Disney+', AMZN: 'Prime Video', 'TV+': 'Apple TV+', HBO: 'HBO Max', HMAX: 'HBO Max' };

  // "#001 | Esaretin Bedeli (1994)" / "Örümcek Adam | 2021 | 8.6 | IMAX" -> başlık, yıl, puan, rozetler
  A.clean = function (name) {
    var out = { title: String(name || ''), year: '', rating: '', badges: [], rank: '' };
    var s = out.title;
    var m = /^#0*(\d+)\s*\|\s*(.*)$/.exec(s);
    if (m) { out.rank = '#' + m[1]; s = m[2]; }
    var parts = s.split('|').map(function (p) { return p.trim(); }).filter(function (p) { return p; });
    var title = parts[0] || '';
    for (var i = 1; i < parts.length; i++) {
      var p = parts[i];
      if (/^(19|20)\d\d$/.test(p)) out.year = p;
      else if (/^\d+(\.\d+)?$/.test(p)) out.rating = p;
      else if (PLATFORMS[p]) out.badges.push(PLATFORMS[p]);
      else if (/^extended version$/i.test(p)) out.badges.push('Uzun versiyon');
      else out.badges.push(p);
    }
    m = /\s*\((\d{4})\)\s*$/.exec(title);
    if (m) { out.year = out.year || m[1]; title = title.slice(0, m.index); }
    out.title = title.trim();
    return out;
  };

  A.catName = function (n) { return String(n || '').replace(/^[A-Z]{2}\s*[^\w\s]\s*/, '').trim(); };

  // TMDB görsellerini istenen boyutta ister; bozuk/boş adresleri eler
  A.img = function (url, size) {
    if (!url || !/\.(jpe?g|png|webp)(\?|$)/i.test(url)) return '';
    if (/image\.tmdb\.org\/t\/p\//.test(url)) return url.replace(/\/t\/p\/[^\/]+\//, '/t/p/' + size + '/');
    return url;
  };

  A.resBadge = function (w) {
    w = +w || 0;
    return w >= 3800 ? '4K' : w >= 1900 ? '1080p' : w >= 1260 ? '720p' : w ? 'SD' : '';
  };

  // Türkçe büyük/küçük harf ve aksan duyarsız arama anahtarı
  A.norm = function (s) {
    return String(s || '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase()
      .replace(/[çğıöşüâîû]/g, function (c) { return { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' }[c]; });
  };

  // ---------------------------------------------------------------- kayıtlı veriler

  A.store = {
    get: function (k, def) {
      try { var v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch (e) { return def; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { A.log('kayıt hatası: ' + k); }
    }
  };

  // ---- profiller: her profilin kendi tercihleri, izleme geçmişi ve listesi var
  A.PROFILE_COLORS = ['#e6005c', '#1fc7a6', '#f5a623', '#3d7cff', '#8b5cf6', '#ff6b4a'];
  A.profiles = {
    list: function () { return A.store.get('sahne_profiles', []); },
    save: function (l) { A.store.set('sahne_profiles', l); },
    get: function (id) { return this.list().filter(function (p) { return p.id === id; })[0] || null; },
    current: function () { return this.get(A.profileId) || this.list()[0]; },
    add: function (name, color) {
      var l = this.list(), id = 'p' + Date.now().toString(36);
      l.push({ id: id, name: name, color: color });
      this.save(l);
      return id;
    },
    update: function (id, name, color) {
      var l = this.list();
      l.forEach(function (p) { if (p.id === id) { p.name = name; p.color = color; } });
      this.save(l);
    },
    remove: function (id) {
      this.save(this.list().filter(function (p) { return p.id !== id; }));
      ['sahne_prefs_', 'sahne_progress_', 'sahne_fav_', 'sahne_trackmem_', 'sahne_watched_'].forEach(function (k) { try { localStorage.removeItem(k + id); } catch (e) { /* yoksay */ } });
    }
  };

  // Profillerden önceki sürümün verilerini ilk profile taşı
  (function migrate() {
    if (A.store.get('sahne_profiles', null)) return;
    A.store.set('sahne_profiles', [{ id: 'p1', name: 'Profil 1', color: 0 }]);
    ['sahne_prefs', 'sahne_progress', 'sahne_fav'].forEach(function (k) {
      try {
        var v = localStorage.getItem(k);
        if (v != null) { localStorage.setItem(k + '_p1', v); localStorage.removeItem(k); }
      } catch (e) { /* yoksay */ }
    });
    A.store.set('sahne_active', 'p1');
  }());

  // Profile özel anahtar: 'sahne_fav' -> 'sahne_fav_p1'
  A.pk = function (base) { return base + '_' + A.profileId; };

  // TV'nin dili (ör. 'tr', 'de'); ses ve altyazı tercihinin varsayılanı
  A.homeLang = String(navigator.language || 'en').toLowerCase().split('-')[0] || 'en';
  var PREF_DEFAULTS = { uiLang: 'auto', audio: A.homeLang, sub: A.homeLang, subOffWithTrAudio: true, subSize: 2, subColor: 2, subBg: 'none', subPos: 0 };
  A.useProfile = function (id) {
    if (!A.profiles.get(id)) id = (A.profiles.list()[0] || {}).id;
    A.profileId = id;
    A.store.set('sahne_active', id);
    A.prefs = A.extend({}, PREF_DEFAULTS, A.store.get(A.pk('sahne_prefs'), {}));
    if (A.applyLang) A.applyLang();
  };
  A.savePrefs = function () { A.store.set(A.pk('sahne_prefs'), A.prefs); };
  A.useProfile(A.store.get('sahne_active', 'p1'));

  // İzleme ilerlemesi: 'm<id>' film, 'e<id>' bölüm, 's<id>' dizinin son izlenen bölümü
  A.progress = {
    all: function () { return A.store.get(A.pk('sahne_progress'), {}); },
    get: function (key) { return this.all()[key] || null; },
    put: function (key, val) {
      var all = this.all();
      if (val) all[key] = A.extend({}, all[key], val, { updated: Date.now() });
      else delete all[key];
      // en eski kayıtları buda
      var keys = Object.keys(all);
      if (keys.length > 400) {
        keys.sort(function (a, b) { return all[a].updated - all[b].updated; });
        keys.slice(0, keys.length - 400).forEach(function (k) { delete all[k]; });
      }
      A.store.set(A.pk('sahne_progress'), all);
    },
    continueList: function () {
      var all = this.all(), out = [];
      Object.keys(all).forEach(function (k) {
        var v = all[k];
        if (k.charAt(0) === 'm' && v.dur && v.t / v.dur < 0.95 && v.t > 30) out.push(A.extend({ key: k }, v));
        if (k.charAt(0) === 's' && !v.hidden) out.push(A.extend({ key: k }, v));
      });
      out.sort(function (a, b) { return b.updated - a.updated; });
      return out.slice(0, 20);
    }
  };

  // İzlenen bölümler (profile özel): { <dizi id>: { n: bölüm sayısı, u: son değişiklik, title, poster, backdrop, w: { <bölüm id>: 1 } } }
  // İlerleme kayıtları en eskiden budandığı için izlendi bilgisi ayrı tutulur.
  A.watched = (function () {
    var memo = null, memoKey = '';
    function key() { return A.pk('sahne_watched'); }
    function all() {
      if (memoKey !== key()) { memoKey = key(); memo = A.store.get(memoKey, {}); }
      return memo;
    }
    function save() {
      var ids = Object.keys(memo);
      if (ids.length > 400) {
        ids.sort(function (a, b) { return memo[a].u - memo[b].u; });
        ids.slice(0, ids.length - 400).forEach(function (k) { delete memo[k]; });
      }
      A.store.set(key(), memo);
    }
    function touch(s, n) {
      var a = all(), r = a[s.id] || (a[s.id] = { w: {} });
      if (n) r.n = n;
      r.u = Date.now();
      r.title = s.title;
      r.poster = s.poster || '';
      r.backdrop = s.backdrop || '';
      return r;
    }
    var W = {
      // Dizi sayfası için durum: { seen: { id: 1 }, pct: { id: yüzde }, left: { id: kalan sn }, count }
      view: function (s, q) {
        var prog = A.progress.all(), r = all()[s.id], st = { seen: {}, pct: {}, left: {}, count: 0 }, legacy = false;
        q.forEach(function (e) {
          var p = prog['e' + e.id], ratio = p && p.dur ? p.t / p.dur : 0;
          if ((r && r.w[e.id]) || ratio >= 0.95) {
            st.seen[e.id] = 1;
            st.count++;
            if (!r || !r.w[e.id]) legacy = true; // önceki sürümden kalan bitmiş bölüm
          }
          if (ratio > 0 && ratio < 0.95) { st.pct[e.id] = Math.max(2, Math.round(ratio * 100)); st.left[e.id] = p.dur - p.t; }
        });
        if (legacy || (r && (r.n !== q.length || Object.keys(r.w).length !== st.count))) {
          var u = r && r.u;
          r = touch(s, q.length);
          if (u) r.u = u;
          r.w = A.extend({}, st.seen);
          save();
        }
        return st;
      },
      // Bölümleri izlendi / izlenmedi yap
      mark: function (s, q, ids, on) {
        var r = touch(s, q.length);
        ids.forEach(function (id) {
          if (on) r.w[id] = 1; else delete r.w[id];
          if (A.progress.get('e' + id)) A.progress.put('e' + id, null); // yarım kalan süre de sıfırlanır
        });
        if (!Object.keys(r.w).length) delete all()[s.id];
        save();
      },
      // Oynatıcı: bölüm bitti
      finish: function (it, total) {
        var r = all()[it.seriesId];
        if (r && r.w[it.id]) return;
        touch({ id: it.seriesId, title: it.title, poster: it.poster, backdrop: it.backdrop }, total).w[it.id] = 1;
        save();
      },
      // Afiş üstü için: { done: izlenen, total } ya da null
      summary: function (id) {
        var r = all()[id], n = r ? Object.keys(r.w).length : 0;
        return n ? { done: n, total: r.n || 0 } : null;
      },
      // Bu profilin başladığı diziler, son izlenen önce
      series: function () {
        var a = all(), out = {}, prog = A.progress.all();
        Object.keys(a).forEach(function (id) { out[id] = { type: 'series', id: +id || id, title: a[id].title, poster: a[id].poster, backdrop: a[id].backdrop, u: a[id].u }; });
        Object.keys(prog).forEach(function (k) {
          var p = prog[k];
          if (k.charAt(0) !== 's' || p.type !== 'series') return;
          if (!out[p.id]) out[p.id] = { type: 'series', id: p.id, title: p.title, poster: p.poster, backdrop: p.backdrop, u: 0 };
          out[p.id].u = Math.max(out[p.id].u, p.updated || 0);
        });
        return Object.keys(out).map(function (k) { return out[k]; }).sort(function (x, y) { return y.u - x.u; });
      },
      // Sırada izlenecek bölüm: { ep, state: 'new' | 'cont' | 'done' }
      next: function (s, q, st) {
        var p = A.progress.get('s' + s.id), at = -1, i;
        if (p) for (i = 0; i < q.length; i++) if (String(q[i].id) === String(p.epId)) at = i;
        if (at >= 0 && !st.seen[q[at].id]) return { ep: q[at], state: 'cont' };
        if (at < 0) for (i = 0; i < q.length; i++) if (st.seen[q[i].id]) at = i;
        if (at < 0) return { ep: q[0], state: 'new' };
        for (i = at + 1; i < q.length; i++) if (!st.seen[q[i].id]) return { ep: q[i], state: 'cont' };
        for (i = 0; i < at; i++) if (!st.seen[q[i].id]) return { ep: q[i], state: 'cont' };
        return { ep: q[0], state: 'done' };
      }
    };
    return W;
  }());

  A.fav = {
    list: function () { return A.store.get(A.pk('sahne_fav'), []); },
    has: function (type, id) { return this.list().some(function (f) { return f.type === type && String(f.id) === String(id); }); },
    // Listeye ekler ya da çıkarır; eklendiyse true döner
    toggle: function (item) {
      var l = this.list(), idx = -1;
      for (var i = 0; i < l.length; i++) if (l[i].type === item.type && String(l[i].id) === String(item.id)) idx = i;
      if (idx >= 0) l.splice(idx, 1);
      else l.unshift({ type: item.type, id: item.id, title: item.title, poster: item.poster, year: item.year, rating: item.rating, badges: item.badges || [] });
      A.store.set(A.pk('sahne_fav'), l);
      return idx < 0;
    }
  };

  A.avatar = function (p, size) {
    p = p || { name: '?', color: 0 };
    var col = A.PROFILE_COLORS[p.color % A.PROFILE_COLORS.length];
    var ch = String(p.name || '?').charAt(0), letter = ch === 'i' ? 'İ' : ch === 'ı' ? 'I' : ch.toUpperCase();
    return '<span class="av" style="width:' + size + 'px; height:' + size + 'px; line-height:' + size + 'px; font-size:' + Math.round(size * 0.45) + 'px; background:' + col + '">' + A.esc(letter) + '</span>';
  };

  // ---------------------------------------------------------------- Xtream API

  A.creds = A.store.get('iptv_creds', null);
  var cache = {}, inflight = {};

  // ---------------------------------------------------------------- M3U listesi
  // Liste bir kez indirilip ayrıştırılır; yanıtlar Xtream API biçiminde üretilir, böylece
  // ekranlar iki kaynağı ayırt etmeden çalışır. Kimlik: { type: 'm3u', url: '...' }

  var M3U = { data: null, waiting: null };
  var EP_RE = /^(.*?)[\s\-–:._|]*S(\d{1,2})\s*[.\-_]?\s*E(\d{1,3})(?![0-9])[\s\-–:._|]*(.*)$/i;

  function parseAttrs(s) {
    var o = {}, re = /([\w-]+)="([^"]*)"/g, m;
    while ((m = re.exec(s))) o[m[1].toLowerCase()] = m[2];
    return o;
  }

  function classify(name, url) {
    var u = url.split('?')[0].toLowerCase();
    var ext = (/\.([a-z0-9]{2,4})$/.exec(u) || [])[1] || '';
    var file = /^(mkv|mp4|avi|mov|m4v|wmv|webm)$/.test(ext);
    if (/\/series\//.test(u) || (file && EP_RE.test(name))) return { type: 'series', ext: ext };
    if (/\/movie\//.test(u) || file) return { type: 'movie', ext: ext };
    return { type: 'live', ext: ext };
  }

  function parseM3U(text) {
    var lines = text.split(/\r?\n/), out = [], cur = null;
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i].trim();
      if (!l) continue;
      if (l.indexOf('#EXTINF') === 0) {
        // adı ayıran virgül: tırnak içindeki virgüller (group-title="A, B") sayılmaz
        var inQ = false, idx = -1;
        for (var k = 0; k < l.length; k++) {
          var ch = l.charAt(k);
          if (ch === '"') inQ = !inQ;
          else if (ch === ',' && !inQ) { idx = k; break; }
        }
        var attrs = parseAttrs(idx >= 0 ? l.slice(0, idx) : l);
        // tvg-backdrop ve tvg-plot standart dışı, isteğe bağlı Velvo alanları (yatay görsel ve özet)
        cur = { name: (idx >= 0 ? l.slice(idx + 1).trim() : '') || attrs['tvg-name'] || '', logo: attrs['tvg-logo'] || '', group: attrs['group-title'] || '',
          backdrop: attrs['tvg-backdrop'] || '', plot: attrs['tvg-plot'] || '' };
      } else if (l.indexOf('#EXTGRP:') === 0) {
        if (cur && !cur.group) cur.group = l.slice(8).trim();
      } else if (l.charAt(0) !== '#') {
        var e = cur || { name: decodeURIComponent(l.split('?')[0].split('/').pop() || l), logo: '', group: '', backdrop: '', plot: '' };
        var c = classify(e.name, l);
        e.url = l;
        e.type = c.type;
        e.ext = c.ext;
        e.id = out.length;
        out.push(e);
        cur = null;
      }
    }
    return out;
  }

  // Ayrıştırılmış listeden Xtream biçimli kategori/öğe listeleri kur
  function buildM3U(entries) {
    var D = { byId: {}, cats: { live: [], movie: [], series: [] }, live: [], movie: [], series: [], seriesInfo: {}, count: entries.length };
    var catIds = { live: {}, movie: {}, series: {} }, seriesByKey = {};
    function catOf(type, group) {
      var g = group || 'Diğer';
      if (catIds[type][g] == null) {
        catIds[type][g] = type.charAt(0) + D.cats[type].length;
        D.cats[type].push({ category_id: catIds[type][g], category_name: g });
      }
      return catIds[type][g];
    }
    entries.forEach(function (e) {
      D.byId[e.id] = e;
      var cat = catOf(e.type, e.group), order = entries.length - e.id; // liste sırası korunsun
      if (e.type === 'live') {
        D.live.push({ stream_id: e.id, name: e.name, stream_icon: e.logo, category_id: cat });
      } else if (e.type === 'movie') {
        D.movie.push({ stream_id: e.id, name: e.name, stream_icon: e.logo, category_id: cat, container_extension: e.ext, added: order });
      } else {
        var m = EP_RE.exec(e.name) || [e.name, e.name, '1', String(e.id), ''];
        var sname = (m[1] || e.name).trim(), season = +m[2], num = +m[3];
        var key = 's' + A.norm(sname + '|' + cat).replace(/[^a-z0-9]+/g, '-');
        if (!seriesByKey[key]) {
          seriesByKey[key] = { series_id: key, name: sname, cover: e.logo, category_id: cat, last_modified: order, backdrop_path: e.backdrop ? [e.backdrop] : [], plot: e.plot };
          D.series.push(seriesByKey[key]);
          D.seriesInfo[key] = { info: { name: sname, cover: e.logo, backdrop_path: e.backdrop ? [e.backdrop] : [], plot: e.plot }, episodes: {} };
        }
        var eps = D.seriesInfo[key].episodes;
        (eps[season] = eps[season] || []).push({ id: e.id, episode_num: num, title: 'S' + season + 'E' + num + ' - ' + (m[4] || 'Bölüm ' + num), container_extension: e.ext, info: {} });
      }
    });
    return D;
  }

  function loadM3U(cb) {
    if (M3U.data) { cb(null, M3U.data); return; }
    if (M3U.waiting) { M3U.waiting.push(cb); return; }
    M3U.waiting = [cb];
    var url = A.creds.url, xhr = new XMLHttpRequest();
    function done(err, data) {
      var w = M3U.waiting;
      M3U.waiting = null;
      if (!err) M3U.data = data;
      w.forEach(function (f) { f(err, data); });
    }
    xhr.open('GET', url, true);
    xhr.timeout = 120000;
    xhr.onload = function () {
      if ((xhr.status < 200 || xhr.status >= 300) && xhr.status !== 0) { done('HTTP ' + xhr.status); return; }
      var text = xhr.responseText || '';
      if (text.indexOf('#EXT') < 0 && !/^https?:\/\//m.test(text)) { done('Bu adres bir M3U listesi değil'); return; }
      var entries = parseM3U(text);
      A.log('m3u: ' + entries.length + ' kayıt');
      done(null, buildM3U(entries));
    };
    xhr.onerror = function () { done('Bağlantı hatası'); };
    xhr.ontimeout = function () { done('Zaman aşımı'); };
    xhr.send();
  }

  function m3uApi(params, cb) {
    loadM3U(function (err, D) {
      if (err) { cb(err); return; }
      var c = params.category_id;
      var byCat = function (list) { return c == null ? list : list.filter(function (x) { return String(x.category_id) === String(c); }); };
      var e;
      switch (params.action) {
        case undefined: cb(null, { user_info: { auth: D.count ? 1 : 0, status: 'Active' } }); return;
        case 'get_live_categories': cb(null, D.cats.live); return;
        case 'get_vod_categories': cb(null, D.cats.movie); return;
        case 'get_series_categories': cb(null, D.cats.series); return;
        case 'get_live_streams': cb(null, byCat(D.live)); return;
        case 'get_vod_streams': cb(null, byCat(D.movie)); return;
        case 'get_series': cb(null, byCat(D.series)); return;
        case 'get_vod_info':
          e = D.byId[params.vod_id];
          cb(e ? null : 'Bulunamadı', e && { info: { name: e.name, cover_big: e.logo, backdrop_path: e.backdrop ? [e.backdrop] : [], plot: e.plot }, movie_data: { stream_id: e.id, name: e.name, container_extension: e.ext, category_id: D.movie.filter(function (x) { return x.stream_id === e.id; })[0].category_id } });
          return;
        case 'get_series_info': cb(D.seriesInfo[params.series_id] ? null : 'Bulunamadı', D.seriesInfo[params.series_id]); return;
        default: cb('Desteklenmeyen işlem');
      }
    });
  }
  A.isM3U = function () { return !!(A.creds && A.creds.type === 'm3u'); };

  // ---- kalıcı önbellek (IndexedDB): listeler TV'de saklanır, uygulama açılışta bunları hemen gösterir.
  // Yalnızca içerik listeleri yazılır; hesap bilgisi ve yayın adresi yazılmaz. IndexedDB yoksa sessizce devre dışı kalır.
  var DAY = 86400000;
  A.disk = (function () {
    var db = null, state = 0, waiting = []; // 0 açılmadı, 1 açılıyor, 2 hazır, 3 yok

    function open(cb) {
      if (state > 1) { cb(db); return; }
      waiting.push(cb);
      if (state === 1) return;
      state = 1;
      var settled = false;
      function finish(d) {
        if (settled) { if (d) d.close(); return; }
        settled = true;
        db = d;
        state = d ? 2 : 3;
        if (!d) A.log('önbellek kullanılamıyor');
        var w = waiting;
        waiting = [];
        w.forEach(function (f) { f(db); });
      }
      setTimeout(function () { finish(null); }, 2000);
      try {
        var rq = (window.indexedDB || window.webkitIndexedDB).open('velvo_cache', 1);
        rq.onupgradeneeded = function () { rq.result.createObjectStore('kv', { keyPath: 'k' }).createIndex('t', 't'); };
        rq.onsuccess = function () { finish(rq.result); };
        rq.onerror = rq.onblocked = function () { finish(null); };
      } catch (e) { finish(null); }
    }

    function write(fn) {
      open(function (d) {
        if (!d) return;
        try {
          var tx = d.transaction('kv', 'readwrite');
          tx.onabort = function () {
            var quota = tx.error && tx.error.name === 'QuotaExceededError';
            A.log('önbellek yazılamadı: ' + (tx.error && tx.error.name));
            if (quota) D.clear(); // yer kalmadıysa sıfırdan başla
          };
          fn(tx.objectStore('kv'));
        } catch (e) { A.log('önbellek hatası: ' + e.name); }
      });
    }

    var D = {
      // cb({ k, t, v }) ya da cb(null)
      get: function (k, cb) {
        var done = false;
        function once(r) { if (!done) { done = true; cb(r || null); } }
        open(function (d) {
          if (!d) { once(null); return; }
          setTimeout(function () { once(null); }, 3000);
          try {
            var rq = d.transaction('kv').objectStore('kv').get(k);
            rq.onsuccess = function () { once(rq.result); };
            rq.onerror = function () { once(null); };
          } catch (e) { once(null); }
        });
      },
      put: function (k, v) { write(function (st) { st.put({ k: k, t: Date.now(), v: v }); }); },
      clear: function () { write(function (st) { st.clear(); }); },
      // Verilen önekle başlayan kayıtları siler
      drop: function (prefix) {
        write(function (st) {
          st.openCursor(IDBKeyRange.bound(prefix, prefix + '\uffff')).onsuccess = function (e) {
            var c = e.target.result;
            if (c) { c['delete'](); c['continue'](); }
          };
        });
      },
      // İki haftadır yenilenmeyen kayıtları siler
      prune: function () {
        write(function (st) {
          st.index('t').openCursor(IDBKeyRange.upperBound(Date.now() - 14 * DAY)).onsuccess = function (e) {
            var c = e.target.result;
            if (c) { c['delete'](); c['continue'](); }
          };
        });
      }
    };
    return D;
  }());

  // Önbellek anahtarı hesaba özeldir; adres ve kullanıcı adı yerine özetleri kullanılır
  A.acctKey = function (creds) {
    var c = creds || A.creds || {}, str = (c.base || c.url || '') + '|' + (c.user || ''), n = 5381;
    for (var i = 0; i < str.length; i++) n = ((n * 33) ^ str.charCodeAt(i)) >>> 0;
    return n.toString(36);
  };

  // Listelerden yalnızca kullanılan alanlar tutulur (bellek ve disk için)
  var FIELDS = {
    get_vod_streams: ['stream_id', 'name', 'rating', 'stream_icon', 'container_extension', 'added', 'category_id'],
    get_series: ['series_id', 'name', 'releaseDate', 'rating', 'cover', 'backdrop_path', 'plot', 'genre', 'last_modified', 'category_id'],
    get_live_streams: ['stream_id', 'name', 'stream_icon', 'category_id', 'epg_channel_id'],
    get_vod_categories: ['category_id', 'category_name'],
    get_series_categories: ['category_id', 'category_name'],
    get_live_categories: ['category_id', 'category_name']
  };
  function slim(action, list) {
    var f = FIELDS[action];
    if (!f || !(list instanceof Array)) return list;
    return list.map(function (x) {
      var o = {};
      for (var i = 0; i < f.length; i++) if (x[f[i]] != null && x[f[i]] !== '') o[f[i]] = x[f[i]];
      return o;
    });
  }
  // İki listenin aynı olup olmadığını anlamak için kısa özet
  function signature(list) {
    var n = list.length;
    for (var i = 0; i < list.length; i++) {
      var x = list[i], str = (x.stream_id || x.series_id || x.category_id) + '|' + (x.added || x.last_modified || '') + '|' + (x.name || x.category_name || '');
      for (var j = 0; j < str.length; j++) n = ((n * 31) + str.charCodeAt(j)) | 0;
    }
    return n;
  }

  var FRESH = 30 * 60000;   // bundan yeni kayıt yeniden istenmez
  var MEM_MAX = 40;         // bellekte tutulan yanıt sayısı
  var memKeys = [], gen = 0, refreshQueue = [], refreshing = false;
  A.onClear = [];           // hesap değişince çağrılır
  A.onRefresh = null;       // function (params): arka planda yenilenen liste değiştiyse çağrılır

  function remember(key, data) {
    if (!cache[key]) {
      memKeys.push(key);
      if (memKeys.length > MEM_MAX) delete cache[memKeys.shift()];
    }
    cache[key] = data;
  }

  function request(params, cb) {
    var q = 'username=' + encodeURIComponent(A.creds.user) + '&password=' + encodeURIComponent(A.creds.pass);
    for (var k in params) if (params.hasOwnProperty(k)) q += '&' + k + '=' + encodeURIComponent(params[k]);
    var xhr = new XMLHttpRequest();
    xhr.open('GET', A.creds.base + '/player_api.php?' + q, true);
    xhr.timeout = 60000;
    xhr.onload = function () {
      if (xhr.status < 200 || xhr.status >= 300) { cb('HTTP ' + xhr.status); return; }
      var data;
      try { data = JSON.parse(xhr.responseText); } catch (e) { cb('Sunucu yanıtı okunamadı'); return; }
      cb(null, slim(params.action, data));
    };
    xhr.onerror = function () { cb('Bağlantı hatası'); };
    xhr.ontimeout = function () { cb('Zaman aşımı'); };
    xhr.send();
  }

  // Eskiyen kayıtları tek tek, arayüz sakinken yeniler; film oynarken bekler
  function runRefresh() {
    if (refreshing || !refreshQueue.length) return;
    refreshing = true;
    setTimeout(function () {
      refreshing = false;
      if (A.router.top() && A.router.top().name === 'player') { setTimeout(runRefresh, 5000); return; }
      var job = refreshQueue.shift(), g = gen;
      if (!job) return;
      refreshing = true;
      request(job.params, function (err, data) {
        refreshing = false;
        if (g === gen && !err && data instanceof Array && data.length) {
          var changed = signature(data) !== signature(job.old);
          A.disk.put(job.dk, data);
          if (changed) {
            remember(job.key, data);
            if (A.onRefresh) A.onRefresh(job.params);
          }
        }
        runRefresh();
      });
    }, 1500);
  }

  A.api = function (params, cb) {
    if (A.isM3U()) { m3uApi(params, cb); return; }
    var key = '', g = gen, action = params.action;
    for (var k in params) if (params.hasOwnProperty(k)) key += k + '=' + params[k] + ';';
    if (key && cache[key]) { cb(null, cache[key]); return; }
    if (key && inflight[key]) { inflight[key].push(cb); return; }
    var cbs = [cb];
    if (key) inflight[key] = cbs;
    var isList = !!FIELDS[action], isCats = /_categories$/.test(action || '');
    var whole = isList && !isCats && params.category_id == null; // tüm arşiv: çok büyük, saklanmaz
    var dk = isList && !whole ? A.acctKey() + '|' + key : null;

    function done(err, data) {
      if (inflight[key] === cbs) delete inflight[key];
      if (!err && key && !whole && g === gen) remember(key, data);
      cbs.forEach(function (f) { f(err, data); });
    }
    function fetch() {
      request(params, function (err, data) {
        if (!err && dk && g === gen && data instanceof Array && data.length) A.disk.put(dk, data);
        done(err, data);
      });
    }
    if (!dk) { fetch(); return; }
    A.disk.get(dk, function (rec) {
      if (g !== gen) { done('Bağlantı hatası'); return; }
      if (!rec) { fetch(); return; }
      done(null, rec.v);
      if (Date.now() - rec.t > FRESH) { refreshQueue.push({ key: key, dk: dk, params: params, old: rec.v }); runRefresh(); }
    });
  };
  // Hesap değişince bellekteki sağlayıcı verisini unut (diskteki kayıtlar hesaba özel anahtarla durur)
  A.clearCache = function () {
    gen++;
    cache = {};
    memKeys = [];
    inflight = {};
    refreshQueue = [];
    M3U.data = null;
    A.cats = { movie: null, series: null, live: null };
    A.router.memo = {};
    A.onClear.forEach(function (f) { f(); });
  };

  A.streamUrl = function (kind, id, ext) {
    if (A.isM3U()) { var e = M3U.data && M3U.data.byId[id]; return e ? e.url : ''; }
    return A.creds.base + '/' + kind + '/' + encodeURIComponent(A.creds.user) + '/' +
      encodeURIComponent(A.creds.pass) + '/' + id + '.' + (ext || 'mp4');
  };

  // Kategoriler (bir kez yüklenir; arka planda yenilenirse sonraki ekranda güncel hâli görünür)
  A.cats = { movie: null, series: null, live: null };
  A.loadCats = function (type, cb) {
    if (A.cats[type]) { cb(null, A.cats[type]); return; }
    var action = { movie: 'get_vod_categories', series: 'get_series_categories', live: 'get_live_categories' }[type];
    A.api({ action: action }, function (err, list) {
      if (err) { cb(err); return; }
      A.cats[type] = (list || []).map(function (c) { return { id: c.category_id, name: A.catName(c.category_name) }; });
      cb(null, A.cats[type]);
    });
  };

  // Ham listeleri ortak öğe biçimine çevir
  A.toItem = {
    movie: function (m) {
      var c = A.clean(m.name);
      return { type: 'movie', id: m.stream_id, title: c.title, year: c.year, rating: c.rating || (m.rating && +m.rating ? (+m.rating).toFixed(1) : ''),
        badges: c.badges, rank: c.rank, poster: m.stream_icon, ext: m.container_extension, added: +m.added || 0, cat: m.category_id };
    },
    series: function (s) {
      var c = A.clean(s.name);
      return { type: 'series', id: s.series_id, title: c.title, year: c.year || String(s.releaseDate || '').slice(0, 4),
        rating: s.rating && +s.rating ? (+s.rating).toFixed(1) : '', badges: c.badges, poster: s.cover,
        backdrop: (s.backdrop_path || [])[0] || '', plot: s.plot, genre: s.genre, added: +s.last_modified || 0, cat: s.category_id };
    },
    live: function (ch) {
      return { type: 'live', id: ch.stream_id, title: String(ch.name || '').replace(/^[A-Z]{2}:\s*/, ''), poster: ch.stream_icon, cat: ch.category_id };
    }
  };

  // Ham liste: büyük kategorilerde öğeler yalnızca gösterilirken dönüştürülür (A.toItem). Dönen diziyi değiştirme.
  var LIST_ACTION = { movie: 'get_vod_streams', series: 'get_series', live: 'get_live_streams' };
  A.loadRaw = function (type, catId, cb) {
    var params = { action: LIST_ACTION[type] };
    if (catId != null) params.category_id = catId;
    A.api(params, function (err, list) { cb(err, err ? null : list instanceof Array ? list : []); });
  };
  // Yeniden eskiye sıralı kopya
  A.newest = function (raw) {
    return raw.slice().sort(function (a, b) { return (+(b.added || b.last_modified) || 0) - (+(a.added || a.last_modified) || 0); });
  };
  // Yenilenen liste bu ekrandaki listelerden biri mi?
  A.sameList = function (params, type, catId) {
    return params.action === LIST_ACTION[type] && String(params.category_id) === String(catId);
  };

  // ---------------------------------------------------------------- webOS sistem servisi

  var bridges = [];
  // Sistem servisi çağrısı. LG'nin belgelenmiş yolu webOSTV.js'teki webOS.service.request;
  // kütüphane yoksa (geliştirme ortamı) doğrudan PalmServiceBridge kullanılır.
  A.luna = function (uri, params, cb) {
    var method = uri.split('/').pop(), service = uri.slice(0, uri.length - method.length - 1);
    function result(r) {
      A.log('luna ' + method + ' -> ' + (r && r.returnValue ? 'tamam' : 'hata: ' + (r && r.errorText)));
      if (cb) cb(r && r.returnValue ? null : ((r && r.errorText) || 'hata'), r || {});
    }
    if (window.webOS && webOS.service && webOS.service.request) {
      webOS.service.request(service, { method: method, parameters: params, onSuccess: result, onFailure: result });
      return;
    }
    if (typeof PalmServiceBridge === 'undefined') { if (cb) cb('Sistem servisi yok'); return; }
    var b = new PalmServiceBridge();
    bridges.push(b);
    b.onservicecallback = function (msg) {
      var i = bridges.indexOf(b);
      if (i >= 0) bridges.splice(i, 1);
      var r;
      try { r = JSON.parse(msg); } catch (e) { r = { returnValue: false, errorText: 'yanıt okunamadı' }; }
      A.log('luna ' + uri.split('/').pop() + ' -> ' + (r.returnValue ? 'tamam' : 'hata: ' + r.errorText));
      if (cb) cb(r.returnValue ? null : (r.errorText || 'hata'), r);
    };
    b.call(uri, JSON.stringify(params));
  };

  // ---------------------------------------------------------------- tembel görsel yükleme

  var lazyTimer = null, lazyTimer2 = null;
  function loadVisible() {
    // Görünmeyen raflardaki kartlar tek tek ölçülmez
    var row = null, rowOn = true;
    A.$$('[data-bg]').forEach(function (e) {
      var m = A.parentWith(e, 'mem'), r;
      if (m !== row) {
        row = m;
        if (m) { r = m.getBoundingClientRect(); rowOn = r.bottom > -300 && r.top < 1380; }
      }
      if (m && !rowOn) return;
      r = e.getBoundingClientRect();
      if (r.right > -300 && r.left < 2220 && r.bottom > -300 && r.top < 1380) {
        e.style.backgroundImage = 'url("' + e.getAttribute('data-bg') + '")';
        e.removeAttribute('data-bg');
      }
    });
  }
  // İkinci geçiş kayma animasyonu bittikten sonradır: uzağa atlayınca konumlar ancak o zaman kesinleşir
  A.lazy = function () {
    clearTimeout(lazyTimer);
    clearTimeout(lazyTimer2);
    lazyTimer = setTimeout(loadVisible, 60);
    lazyTimer2 = setTimeout(loadVisible, 380);
  };

  // ---------------------------------------------------------------- odak motoru (uzamsal gezinme)

  var F = A.focus = { cur: null, modal: null };

  F.root = function () {
    if (F.modal) return F.modal;
    var s = A.router.top();
    return s ? s.el : document.body;
  };

  F.all = function () {
    var root = F.root(), list = A.$$('.fc', root);
    // sol menü ana ekranların parçası
    if (!F.modal && A.router.top() && A.router.top().rail) list = A.$$('.fc', A.$('#rail')).concat(list);
    return list.filter(function (e) { return e.offsetParent !== null; });
  };

  F.set = function (el, opts) {
    if (!el) return;
    opts = opts || {};
    if (F.cur && F.cur !== el) {
      F.cur.classList.remove('focus');
      if (F.cur.onblurx) F.cur.onblurx();
    }
    F.cur = el;
    el.classList.add('focus');
    var inRail = !!A.parentWith(el, 'rail-zone');
    if (!inRail && !F.modal) F.content = el; // sol menüden dönünce buraya gelinir
    A.$('#rail').classList.toggle('open', inRail);
    if (!opts.noScroll) F.reveal(el);
    if (el.onfocusx) el.onfocusx();
    A.lazy();
  };

  F.first = function () {
    var list = F.all();
    var pref = A.$$('[data-autofocus]', F.root()).filter(function (e) { return e.offsetParent !== null; })[0];
    // içerik henüz yoksa sol menüde açık olan sayfanın düğmesi
    F.set(pref || list.filter(function (e) { return !A.parentWith(e, 'rail-zone'); })[0] || A.$('#rail .ri.on') || list[0]);
  };

  F.byKey = function (key) {
    if (!key) return null;
    var root = F.root(), i;
    var roots = !F.modal && A.router.top() && A.router.top().rail ? [A.$('#rail'), root] : [root];
    for (var j = 0; j < roots.length; j++) {
      var list = roots[j].querySelectorAll('.fc');
      for (i = 0; i < list.length; i++) if (list[i].getAttribute('data-key') === key && list[i].offsetParent !== null) return list[i];
    }
    return null;
  };

  // Öğenin ait olduğu grup: raf (.mem) ya da dikey liste (.vlist). Gruplar tek ölçümle elenir.
  function groupOf(e) {
    var p = e.parentNode;
    return p.classList && p.classList.contains('vlist') ? p : A.parentWith(e, 'mem');
  }

  // direct: öğenin kendi yön davranışını (onnav) atla
  F.move = function (dir, direct) {
    var cur = F.cur;
    if (!cur || cur.offsetParent === null || !F.root().contains(cur) && !A.parentWith(cur, 'rail-zone')) { F.first(); return; }
    if (!direct && cur.onnav && cur.onnav(dir) === true) return;
    // Hızlı yol: rafta sağ/sol ve dikey listede yukarı/aşağı komşu öğe bellidir, ölçüm gerekmez
    var par = cur.parentNode, back = dir === 'left' || dir === 'up', horiz = dir === 'left' || dir === 'right';
    if (par.classList.contains(horiz ? 'track' : 'vlist')) {
      var sib = back ? cur.previousElementSibling : cur.nextElementSibling;
      if (sib && sib.classList.contains('fc') && sib.offsetParent !== null) { F.set(sib); return; }
      if (!horiz) return; // menünün ucunda kal, başka bölüme atlama
    }
    // Sol menüden sağa: çıkılan öğeye dön
    if (dir === 'right' && A.parentWith(cur, 'rail-zone') && F.content && F.root().contains(F.content) && F.content.offsetParent !== null) {
      F.set(F.content);
      return;
    }

    var r = cur.getBoundingClientRect();
    var cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
    var best = null, bestScore = Infinity;

    function consider(e) {
      if (e === cur) return;
      var q = e.getBoundingClientRect();
      if (!q.width && !q.height) return;
      var ex = (q.left + q.right) / 2, ey = (q.top + q.bottom) / 2, primary, secondary, score;
      if (horiz) {
        if (dir === 'right' ? q.left < r.right - 6 : q.right > r.left + 6) return;
        primary = dir === 'right' ? q.left - r.right : r.left - q.right;
        // aynı satırdakileri güçlü şekilde tercih et
        var overlap = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
        secondary = overlap > 0 ? 0 : Math.abs(ey - cy);
        score = Math.max(primary, 0) + secondary * 6;
      } else {
        if (dir === 'down' ? q.top < r.bottom - 6 : q.bottom > r.top + 6) return;
        primary = dir === 'down' ? q.top - r.bottom : r.top - q.bottom;
        secondary = Math.abs(ex - cx);
        score = Math.max(primary, 0) * 1.4 + secondary;
      }
      if (score < bestScore) { bestScore = score; best = e; }
    }

    // Grubun verebileceği en iyi puan (alt sınır); null: bu yönde öğesi olamaz
    function bound(g) {
      if (!horiz && g.classList.contains('vlist')) return null; // yukarı/aşağı menülere geçirmez; onlara sol/sağ ile gidilir
      var q = g.getBoundingClientRect();
      if (!q.width && !q.height) return null;
      if (horiz) {
        if (g.classList.contains('vlist') && (dir === 'right' ? q.right <= r.right : q.left >= r.left)) return null;
        if (Math.min(r.bottom, q.bottom) > Math.max(r.top, q.top)) return 0;
        return Math.max(q.top - cy, cy - q.bottom, 0) * 6;
      }
      if (dir === 'down' ? q.bottom < r.bottom - 6 : q.top > r.top + 6) return null;
      return Math.max(dir === 'down' ? q.top - r.bottom : r.top - q.bottom, 0) * 1.4;
    }

    var groups = [], last = null;
    function collect(root) {
      var list = root.querySelectorAll('.fc');
      for (var i = 0; i < list.length; i++) {
        var g = groupOf(list[i]);
        if (!g) { consider(list[i]); continue; }
        if (!last || last.el !== g) {
          last = { el: g, items: [], min: bound(g) };
          if (last.min !== null) groups.push(last);
        }
        last.items.push(list[i]);
      }
    }
    if (!F.modal && A.router.top() && A.router.top().rail) collect(A.$('#rail'));
    // Sütunlu sayfada (.col) yukarı/aşağı aynı sütunda kalır
    collect((!horiz && A.parentWith(cur, 'col')) || F.root());
    groups.sort(function (a, b) { return a.min - b.min; });
    for (var gi = 0; gi < groups.length && groups[gi].min < bestScore; gi++) groups[gi].items.forEach(consider);
    if (best) {
      // Menüye girerken en yakın öğeye değil, açık olan sayfaya/kategoriye/sekmeye git
      var menu = groupOf(best);
      // Sayfanın kendi menüsü varsa sola basınca önce ona gidilir; sol ana menüye oradan geçilir
      if (dir === 'left' && menu === A.$('#rail')) {
        var own = A.$('.vlist', F.root());
        if (own && !own.contains(cur) && A.$('.fc', own)) menu = own;
      }
      if (menu && menu.classList.contains('vlist')) {
        var act = A.$('.on', menu);
        best = act && act.classList.contains('fc') && act.offsetParent !== null ? act : menu.contains(best) ? best : A.$('.fc', menu);
      }
      // satıra geri dönerken o satırda en son seçilen öğeye git
      var row = A.parentWith(best, 'mem');
      if ((dir === 'up' || dir === 'down') && row && row !== A.parentWith(cur, 'mem') && row._last && row.contains(row._last) && row._last.offsetParent) best = row._last;
      F.set(best);
    }
  };

  // Odaklanan öğeyi görünür yap: yatay (.hs > .track) ve dikey (.vs > .vtrack) kaydırma
  // Kayma animasyonu sürerken ekrandaki konum ile hedef arasındaki fark
  function lag(track, axis) {
    var m = /matrix\(([^)]+)\)/.exec(window.getComputedStyle(track).transform || '');
    return (track._off || 0) - (m ? +m[1].split(',')[axis === 'x' ? 4 : 5] : 0);
  }

  F.reveal = function (el) {
    var row = A.parentWith(el, 'mem');
    if (row) row._last = el;
    var hs = A.parentWith(el, 'hs');
    if (hs) {
      var track = hs.firstElementChild, off = track._off || 0;
      var hr = hs.getBoundingClientRect(), er = el.getBoundingClientRect();
      var lpad = +(hs.getAttribute('data-lpad') || 0);
      var lx = lag(track, 'x'), eleft = er.left + lx, eright = er.right + lx;
      if (eright > 1860) off -= eright - 1860;
      if (eleft < hr.left + lpad) off += hr.left + lpad - eleft;
      if (off > 0) off = 0;
      track._off = off;
      track.style.transform = 'translateX(' + off + 'px)';
    }
    var vs = A.parentWith(el, 'vs');
    if (vs) {
      var vt = vs.firstElementChild, voff = vt._off || 0;
      var target = el.hasAttribute('data-top') ? null : (A.parentWith(el, 'row') || el);
      var vr = vs.getBoundingClientRect();
      if (!target) voff = 0;
      else {
        var tr = target.getBoundingClientRect();
        var topPad = +(vs.getAttribute('data-toppad') || 40), botPad = 40;
        var ly = lag(vt, 'y'), ttop = tr.top + ly, tbot = tr.bottom + ly;
        if (ttop < vr.top + topPad) voff += vr.top + topPad - ttop;
        if (tbot > vr.bottom - botPad) voff -= tbot - (vr.bottom - botPad);
        if (voff > 0) voff = 0;
      }
      vt._off = voff;
      vt.style.transform = 'translateY(' + voff + 'px)';
      if (vt._grid) vt._grid.update(voff);
    }
  };

  // ---------------------------------------------------------------- yönlendirici

  var R = A.router = { stack: [], memo: {} };
  A.screens = {};

  R.top = function () { return R.stack[R.stack.length - 1]; };

  function mount(entry, restore) {
    var host = A.$('#screens');
    host.innerHTML = '';
    var def = A.screens[entry.name];
    entry.rail = !!def.rail;
    entry.el = A.h('div', 'screen');
    host.appendChild(entry.el);
    A.$('#rail').classList.toggle('hidden', !entry.rail);
    A.$$('#rail .ri').forEach(function (r) { r.classList.toggle('on', r.getAttribute('data-go') === (def.railKey || entry.name)); });
    if (F.cur) F.cur.classList.remove('focus');
    F.cur = null;
    F.modal = null;
    entry.waitFocus = false;
    def.render(entry.el, entry.params || {}, entry, restore);
    // Asenkron içerik bekleyen ekranlar (waitFocus) odağı yükleme bitince kendileri verir
    if (!F.cur && !entry.waitFocus) A.restoreFocus(entry, restore);
    A.lazy();
  }

  // Geri dönüldüğünde önceki odaklı öğeye, yoksa ilk öğeye odaklan
  A.restoreFocus = function (entry, restore) {
    if (!A.alive(entry)) return;
    var again = restore !== false && F.byKey(entry.focusKey);
    if (again) F.set(again); else if (!F.cur || !F.cur.offsetParent) F.first();
  };

  R.go = function (name, params) {
    var top = R.top();
    if (top) {
      top.focusKey = F.cur && F.cur.getAttribute('data-key');
      if (A.screens[top.name].leave) A.screens[top.name].leave(top);
    }
    var entry = { name: name, params: params || {} };
    R.stack.push(entry);
    mount(entry, false);
  };

  // Ana menüden geçişlerde yığını sıfırla
  R.root = function (name, params) {
    var top = R.top();
    if (top && A.screens[top.name].leave) A.screens[top.name].leave(top);
    // Filmler/Diziler/Canlı TV'ye dönünce son açık kategori hatırlanır
    if (top && A.screens[top.name].remember) R.memo[top.name] = top.state;
    R.stack = [{ name: name, params: params || {}, state: R.memo[name] }];
    mount(R.stack[0], false);
  };

  R.back = function () {
    var top = R.top();
    if (top && A.screens[top.name].onBack && A.screens[top.name].onBack(top) === true) return;
    if (R.stack.length <= 1) {
      if (top && top.name !== 'home' && top.name !== 'login') { R.root('home'); return; }
      if (window.webOS && webOS.platformBack) webOS.platformBack(); else window.close();
      return;
    }
    if (A.screens[top.name].leave) A.screens[top.name].leave(top);
    R.stack.pop();
    mount(R.top(), true);
  };

  // Ekran hâlâ açık mı? (asenkron yüklemelerden sonra kontrol için)
  A.alive = function (entry) { return R.top() === entry; };

  // ---------------------------------------------------------------- kumanda

  var KEY = A.KEY = {
    LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, ENTER: 13, BACK: 461, ESC: 27, BACKSPACE: 8,
    PLAY: 415, PAUSE: 19, PLAYPAUSE: 10252, STOP: 413, FF: 417, RW: 412,
    RED: 403, GREEN: 404, YELLOW: 405, BLUE: 406, CH_UP: 33, CH_DOWN: 34
  };
  var keyboardOpen = false;
  document.addEventListener('keyboardStateChange', function (e) {
    keyboardOpen = !!(e.detail && e.detail.visibility);
    if (!keyboardOpen && document.activeElement && document.activeElement.tagName === 'INPUT') document.activeElement.blur();
  }, false);

  function handleKey(k, e) {
    var top = R.top();
    var def = top && A.screens[top.name];
    if (def && def.onKey && def.onKey(k, e, top) === true) { e.preventDefault(); return; }
    if (k === KEY.BACK || k === KEY.ESC) { e.preventDefault(); R.back(); return; }
    var dir = { 37: 'left', 38: 'up', 39: 'right', 40: 'down' }[k];
    if (dir) { e.preventDefault(); F.move(dir); return; }
    if (k === KEY.ENTER) {
      var c = F.cur;
      if (c && c.tagName === 'INPUT') { c.focus(); return; }
      if (c && c.onok) { e.preventDefault(); c.onok(); }
    }
  }
  document.addEventListener('keydown', function (e) {
    if (!keyboardOpen) handleKey(e.keyCode, e);
  }, false);

  // Magic Remote tekerleği: yukarı/aşağı yön tuşu gibi davranır
  var wheelAt = 0;
  document.addEventListener('onwheel' in document ? 'wheel' : 'mousewheel', function (e) {
    if (keyboardOpen) return;
    var dy = e.deltaY != null ? e.deltaY : -(e.wheelDelta || 0), now = Date.now();
    e.preventDefault();
    if (!dy || now - wheelAt < 150) return;
    wheelAt = now;
    handleKey(dy > 0 ? KEY.DOWN : KEY.UP, e);
  }, false);

  // Magic Remote imleci: üzerine gelince odakla, tıklayınca seç
  document.addEventListener('mouseover', function (e) {
    var el = e.target;
    while (el && el !== document.body && !(el.classList && el.classList.contains('fc'))) el = el.parentNode;
    if (el && el !== document.body && el !== F.cur) F.set(el, { noScroll: true });
  }, false);
  document.addEventListener('click', function (e) {
    var el = e.target;
    while (el && el !== document.body && !(el.classList && el.classList.contains('fc'))) el = el.parentNode;
    if (el && el !== document.body && el.onok) el.onok();
  }, false);

  // Odaklanabilir öğe kısayolu
  A.fc = function (el, key, onok, extra) {
    el.classList.add('fc');
    if (key) el.setAttribute('data-key', key);
    if (onok) el.onok = onok;
    if (extra) A.extend(el, extra);
    return el;
  };

  return A;
}());
