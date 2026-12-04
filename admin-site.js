/* ==========================================================================
   Dashboard → 🎨 ওয়েবসাইট: edit the homepage hero (slides + 2 banners: photo,
   text, button, link), the announcement line, phone/WhatsApp/email, social
   links and the footer line. Saved to the "Site" sheet by Code.gs; the website
   reads it on every visit (live within seconds of "Publish").
   ========================================================================== */
(function () {
  'use strict';
  var W = window.WL || {}, C = window.CONFIG || {}, S = W.store || {}, H = S.hero || {};
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var copy = function (o) { return JSON.parse(JSON.stringify(o || null)); };
  var root = null, st = null;

  function token() { try { return sessionStorage.getItem('adminToken'); } catch (e) { return null; } }
  function api(action, data) {
    return fetch(C.appsScriptUrl || W.appsScriptUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: action, token: token() }, data || {})) })
      .then(function (r) { return r.json(); })
      .then(function (res) { if (!res.ok) throw new Error(res.error || 'সমস্যা হয়েছে'); return res; });
  }

  // What the website shows when nothing is saved (config.js)
  function defaults() {
    return { announcement: W.announcement_en || '', phone: W.phone || '', whatsapp: W.whatsapp || '', email: W.email || '', footerTag: '',
      social: Object.assign({ facebook: '', instagram: '', youtube: '', tiktok: '' }, S.social || {}),
      slides: copy(H.slides || []), sides: copy(H.sides || []) };
  }
  function merge(saved) {
    var d = defaults(), s = saved || {};
    ['announcement', 'phone', 'whatsapp', 'email', 'footerTag'].forEach(function (k) { if (s[k]) d[k] = s[k]; });
    if (s.social) Object.keys(s.social).forEach(function (k) { if (s.social[k]) d.social[k] = s.social[k]; });
    if (s.slides && s.slides.length) d.slides = copy(s.slides);
    if (s.sides && s.sides.length) d.sides = copy(s.sides);
    while (d.sides.length < 2) d.sides.push({ label: '', title: '', button: 'Shop now', url: '', img: '' });
    return d;
  }

  // Links the client can pick instead of typing
  function linkOptions() {
    var o = [['./', 'Homepage'], ['./?view=list', 'All products'], ['./?view=list&sale=1', 'Offers'], ['./?view=list&tag=new', 'New arrivals']];
    (S.categories || []).forEach(function (c) { o.push(['./?view=cat&c=' + c.id, 'Category: ' + c.name]); });
    var seen = {};
    try { (JSON.parse(localStorage.getItem('bk-catalog') || 'null') || { items: [] }).items.forEach(function (p) { if (p && p.id && p.visible !== false) { seen[p.id] = 1; o.push(['./?view=product&id=' + p.id, 'Product: ' + (p.name || p.id)]); } }); } catch (e) {}
    o.push(['./?view=product&id=belt', 'Product: WarmLune Heating Belt']);
    (W.shopProducts || []).forEach(function (p) { if (!seen[p.id]) o.push(['./?view=product&id=' + p.id, 'Product: ' + (p.name_en || p.name)]); });
    return '<datalist id="ws-links">' + o.map(function (x) { return '<option value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>'; }).join('') + '</datalist>';
  }

  function inp(name, label, val, extra) {
    return '<div class="field"><label>' + label + '</label><input name="' + name + '" value="' + esc(val) + '"' + (extra || '') + '></div>';
  }
  function photo(kind, i, url) {
    return '<div class="ws-photo">' + (url ? '<img src="' + esc(url) + '" alt="">' : '<span class="ws-noimg">ছবি নেই</span>') +
      '<label class="btn sm outline">📷 ছবি বদলান<input type="file" accept="image/jpeg,image/png,image/webp" data-ws-file="' + kind + ':' + i + '" hidden></label><small class="hint" data-ws-msg="' + kind + ':' + i + '"></small></div>';
  }
  function slideCard(s, i, n) {
    return '<div class="panel ws-card" data-slide="' + i + '"><div class="ws-card-h"><strong>Slide ' + (i + 1) + '</strong><span>' +
        '<button class="btn sm outline" type="button" data-ws-up="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="উপরে">↑</button> ' +
        '<button class="btn sm outline" type="button" data-ws-down="' + i + '"' + (i < n - 1 ? '' : ' disabled') + ' aria-label="নিচে">↓</button> ' +
        '<button class="btn sm outline" type="button" data-ws-del="' + i + '"' + (n > 1 ? '' : ' disabled') + '>মুছুন</button></span></div>' +
      '<div class="ws-grid">' + photo('slide', i, s.img) + '<div>' +
        inp('label', 'ছোট লেবেল (উপরে)', s.label, ' maxlength="40"') +
        inp('title', 'শিরোনাম *', s.title, ' maxlength="90" required') +
        inp('hl', 'শিরোনামের যে অংশ কমলা রঙে হবে', s.hl, ' maxlength="40" placeholder="শিরোনাম থেকে হুবহু কপি করুন"') +
        inp('text', 'ছোট লেখা', s.text, ' maxlength="180"') +
        '<div class="ws-2">' + inp('button', 'বাটনের লেখা', s.button || 'Shop Now', ' maxlength="24"') + inp('url', 'বাটন চাপলে কোথায় যাবে', s.url, ' list="ws-links" placeholder="তালিকা থেকে বেছে নিন"') + '</div>' +
      '</div></div></div>';
  }
  function sideCard(s, i) {
    return '<div class="panel ws-card" data-side="' + i + '"><div class="ws-card-h"><strong>পাশের banner ' + (i + 1) + '</strong></div>' +
      '<div class="ws-grid">' + photo('side', i, s.img) + '<div>' +
        inp('label', 'ছোট লেবেল', s.label, ' maxlength="40"') + inp('title', 'শিরোনাম', s.title, ' maxlength="70"') +
        '<div class="ws-2">' + inp('button', 'লিংকের লেখা', s.button || 'Shop now', ' maxlength="24"') + inp('url', 'কোথায় যাবে', s.url, ' list="ws-links" placeholder="তালিকা থেকে বেছে নিন"') + '</div>' +
      '</div></div></div>';
  }

  function draw() {
    root.innerHTML = linkOptions() +
      '<div class="pm-bar"><p class="hint">এখানে বদলে <b>"Publish"</b> চাপলে ওয়েবসাইটে কয়েক সেকেন্ডের মধ্যে চলে যাবে (নতুন করে পেজ খুললে দেখা যাবে)। পণ্যের ছবি, দাম ও বিবরণ বদলাতে "🛍️ পণ্য" ট্যাব।</p>' +
        '<div><a class="btn sm outline" href="./" target="_blank" rel="noopener">ওয়েবসাইট দেখুন ↗</a></div></div>' +
      '<form data-ws-form novalidate>' +
      '<h3 class="ws-h">১. Hero slider (হোমপেজের বড় ছবি)</h3><p class="hint">ছবি বর্গাকার (যেমন ১০০০×১০০০) হলে সবচেয়ে সুন্দর দেখায়। সর্বোচ্চ ৬টি slide।</p>' +
      st.slides.map(function (s, i) { return slideCard(s, i, st.slides.length); }).join('') +
      (st.slides.length < 6 ? '<button class="btn sm outline" type="button" data-ws-add>+ নতুন slide</button>' : '') +
      '<h3 class="ws-h">২. পাশের ২টি banner</h3>' + st.sides.map(sideCard).join('') +
      '<h3 class="ws-h">৩. ঘোষণা ও যোগাযোগ</h3><div class="panel ws-card">' +
        inp('announcement', 'একদম উপরের ঘোষণার লেখা', st.announcement, ' maxlength="160"') +
        '<div class="ws-2">' + inp('phone', 'ফোন নম্বর (দেখানোর জন্য)', st.phone, ' maxlength="20" inputmode="tel"') + inp('whatsapp', 'WhatsApp নম্বর (৮৮০ দিয়ে, যেমন 8801XXXXXXXXX)', st.whatsapp, ' maxlength="15" inputmode="numeric"') + '</div>' +
        '<div class="ws-2">' + inp('email', 'ইমেইল', st.email, ' type="email" maxlength="80"') + inp('footerTag', 'ফুটারের লোগোর নিচের লাইন', st.footerTag, ' maxlength="80" placeholder="Shop Smarter. Live Better."') + '</div>' +
      '</div>' +
      '<h3 class="ws-h">৪. সোশ্যাল মিডিয়া লিংক</h3><div class="panel ws-card"><div class="ws-2">' +
        ['facebook', 'instagram', 'youtube', 'tiktok'].map(function (k) { return inp('social.' + k, k[0].toUpperCase() + k.slice(1), st.social[k], ' type="url" placeholder="https://…"'); }).join('') +
      '</div><p class="hint">খালি রাখলে সেই আইকন দেখাবে না।</p></div>' +
      '<div class="ws-foot"><p class="form-error" data-ws-err hidden></p><span class="hint" data-ws-ok></span>' +
        '<button class="btn sm outline" type="button" data-ws-reset>আগের ডিজাইনে ফিরুন</button> <button class="btn" type="submit">✓ Publish</button></div>' +
      '</form>';
  }

  // Read the form back into st (so moving/adding slides keeps what was typed)
  function collect() {
    var f = $('[data-ws-form]', root); if (!f) return;
    var v = function (el, n) { var x = el.querySelector('[name="' + n + '"]'); return x ? x.value.trim() : ''; };
    $$('[data-slide]', f).forEach(function (c, i) { ['label', 'title', 'hl', 'text', 'button', 'url'].forEach(function (k) { st.slides[i][k] = v(c, k); }); });
    $$('[data-side]', f).forEach(function (c, i) { ['label', 'title', 'button', 'url'].forEach(function (k) { st.sides[i][k] = v(c, k); }); });
    ['announcement', 'phone', 'whatsapp', 'email', 'footerTag'].forEach(function (k) { st[k] = f.elements[k].value.trim(); });
    ['facebook', 'instagram', 'youtube', 'tiktok'].forEach(function (k) { st.social[k] = f.elements['social.' + k].value.trim(); });
  }

  function resize(file) {
    return new Promise(function (ok, bad) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var m = 1400, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, m / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = function () { URL.revokeObjectURL(url); bad(new Error('ছবিটি খোলা যায়নি।')); };
      img.src = url;
    });
  }

  function bind() {
    root.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      var n;
      if (t.hasAttribute('data-ws-add')) { collect(); st.slides.push({ label: '', title: '', hl: '', text: '', button: 'Shop Now', url: './?view=list', img: '' }); draw(); }
      else if ((n = t.getAttribute('data-ws-del')) !== null) { if (!confirm('এই slide মুছে ফেলবেন?')) return; collect(); st.slides.splice(+n, 1); draw(); }
      else if ((n = t.getAttribute('data-ws-up')) !== null) { collect(); n = +n; st.slides.splice(n - 1, 0, st.slides.splice(n, 1)[0]); draw(); }
      else if ((n = t.getAttribute('data-ws-down')) !== null) { collect(); n = +n; st.slides.splice(n + 1, 0, st.slides.splice(n, 1)[0]); draw(); }
      else if (t.hasAttribute('data-ws-reset')) {
        if (!confirm('সব বদল মুছে ওয়েবসাইট আগের (মূল) ডিজাইনে ফিরবে। নিশ্চিত?')) return;
        t.disabled = true;
        api('saveSite', { site: {} }).then(function () { st = merge({}); draw(); $('[data-ws-ok]', root).textContent = '✓ আগের ডিজাইনে ফেরানো হয়েছে'; })
          .catch(function (x) { t.disabled = false; alert(x.message); });
      }
    });
    root.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-ws-file'); if (!k || !e.target.files[0]) return;
      var p = k.split(':'), list = p[0] === 'slide' ? st.slides : st.sides, i = +p[1], msg = $('[data-ws-msg="' + k + '"]', root);
      msg.textContent = 'আপলোড হচ্ছে…';
      resize(e.target.files[0]).then(function (data) { return api('uploadImage', { data: data, name: 'site-' + p[0] + '-' + (i + 1) }); })
        .then(function (res) { collect(); list[i].img = res.url; draw(); var m = $('[data-ws-msg="' + k + '"]', root); if (m) m.textContent = 'ছবি বদলেছে ✓ — Publish চাপুন'; })
        .catch(function (x) { msg.textContent = 'আপলোড হয়নি: ' + x.message; });
    });
    root.addEventListener('submit', function (e) {
      e.preventDefault(); collect();
      var err = $('[data-ws-err]', root), ok = $('[data-ws-ok]', root), btn = e.target.querySelector('[type=submit]');
      err.hidden = true; ok.textContent = '';
      var bad = st.slides.map(function (s, i) { return !s.title ? 'Slide ' + (i + 1) + '-এর শিরোনাম দিন।' : !s.img ? 'Slide ' + (i + 1) + '-এর ছবি দিন।' : ''; }).filter(Boolean)[0];
      if (bad) { err.textContent = bad; err.hidden = false; return; }
      btn.disabled = true; btn.textContent = 'Publish হচ্ছে…';
      api('saveSite', { site: st }).then(function (res) {
        st = merge(res.site); draw(); try { localStorage.removeItem('bk-catalog'); } catch (x) {}
        $('[data-ws-ok]', root).innerHTML = '✓ Publish হয়েছে! <a href="./" target="_blank" rel="noopener">ওয়েবসাইট খুলে দেখুন ↗</a>';
      }).catch(function (x) { btn.disabled = false; btn.textContent = '✓ Publish'; err.textContent = x.message; err.hidden = false; });
    });
  }

  function load() {
    root.innerHTML = '<p class="hint">লোড হচ্ছে…</p>';
    api('adminSite').then(function (res) { st = merge(res.site); draw(); })
      .catch(function (e) { root.innerHTML = '<div class="form-error">ওয়েবসাইটের তথ্য আনা যায়নি: ' + esc(e.message) + '<br>Code.gs-এর নতুন ভার্সন deploy করা হয়েছে কি না দেখুন (Deploy → Manage deployments → ✏️ → New version)।</div>'; });
  }

  var tab = document.querySelector('[data-tab="site"]'), started = false;
  if (tab) tab.addEventListener('click', function () {
    if (started) return; started = true;
    root = document.querySelector('[data-site]'); bind(); load();
  });
})();
