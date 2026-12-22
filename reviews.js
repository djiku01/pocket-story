/* Pocket Story - customer reviews (stars 1-5, comments, proof photos). Loaded by index.html */
(function () {
  var PS = window.PS_CONFIG || {};
  var cl = function (v) { return String(v || '').trim().replace(/^['"]+|['"]+$/g, ''); };
  var u0 = cl(PS.SUPABASE_URL), k0 = cl(PS.SUPABASE_ANON_KEY);
  var m = u0.match(/^(https:\/\/[a-z0-9-]+\.supabase\.(?:co|in))(?:\/.*)?$/i);
  var cfgOk = !!m && !/YOUR-PROJECT/i.test(u0) && k0.length > 30 && !/^YOUR-/i.test(k0) && !/\s/.test(k0);
  var BASE = cfgOk ? m[1].toLowerCase() : '';
  var sb = (cfgOk && window.supabase && window.supabase.createClient)
    ? window.supabase.createClient(BASE, k0, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }) : null;
  var demo = !sb;
  var BUCKET = 'review-images';
  var PATH_RE = /^reviews\/\d{4}\/\d{2}\/[a-f0-9-]{36}\.(jpg|png|webp)$/;

  var root = document.getElementById('ulasan');
  if (!root) { root = document.createElement('section'); root.id = 'ulasan'; root.className = 'alt'; (document.querySelector('main') || document.body).appendChild(root); }

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var nf = function (n) { return Number(n || 0).toLocaleString('id-ID'); };
  var fdate = function (d) { return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }); };
  var imgSrc = function (p) { if (/^data:image\//.test(p)) return demo ? p : ''; return (!demo && PATH_RE.test(p)) ? BASE + '/storage/v1/object/public/' + BUCKET + '/' + p : ''; };

  /* ---------- styles ---------- */
  var css = '.rvw{max-width:1000px;margin:0 auto}.rvw *{box-sizing:border-box}'
    + '.rv-sum{display:grid;grid-template-columns:auto 1fr;gap:34px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:28px;padding:28px 32px;box-shadow:var(--shadow)}'
    + '.rv-big{text-align:center;min-width:170px}.rv-big b{display:block;font:600 3.8rem Fraunces,Georgia,serif;color:var(--teal2);line-height:1}.rv-big small{display:block;color:var(--muted);font-size:.85rem;margin-top:6px}'
    + '.rv-st{position:relative;display:inline-block;font-size:1.3rem;letter-spacing:2px;color:#e6dcc3;line-height:1;white-space:nowrap}.rv-st i{position:absolute;left:0;top:0;overflow:hidden;color:#f5b301;font-style:normal;white-space:nowrap}'
    + '.rv-dist{display:grid;gap:7px}.rv-row{display:grid;grid-template-columns:34px 1fr 40px;gap:10px;align-items:center;font-size:.85rem;color:var(--muted);cursor:pointer;border:0;background:none;padding:0;font-family:inherit;text-align:left}.rv-row:hover b{background:var(--teal2)}'
    + '.rv-bar{height:9px;border-radius:9px;background:#efe6cd;overflow:hidden}.rv-bar b{display:block;height:100%;border-radius:9px;background:var(--teal);width:0;transition:width .8s cubic-bezier(.2,.8,.2,1)}'
    + '.rv-chips{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:16px}.rv-chip{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:16px 18px;text-align:center;box-shadow:var(--shadow)}.rv-chip b{display:block;font:600 1.9rem Fraunces,Georgia,serif;color:var(--teal2);line-height:1.2}.rv-chip small{color:var(--muted);font-size:.8rem;font-weight:600;letter-spacing:.05em;text-transform:uppercase}'
    + '.rv-tools{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:26px 0 16px}.rv-f{border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:8px 16px;font:600 .85rem Inter,sans-serif;color:var(--muted);cursor:pointer;transition:.2s}.rv-f.on{background:var(--teal);border-color:var(--teal);color:#fff}.rv-f:hover:not(.on){border-color:var(--teal)}'
    + '.rv-form{background:var(--card);border:1px solid var(--line);border-radius:26px;padding:26px 28px;box-shadow:var(--shadow);margin-top:18px;overflow:hidden}.rv-form[hidden]{display:none}.rv-form h3{font-size:1.4rem;margin-bottom:4px}.rv-form .sub{color:var(--muted);font-size:.9rem;margin:0 0 18px}'
    + '.rv-fld{margin-bottom:16px}.rv-fld>label,.rv-fld>.l{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px}.rv-fld .in{width:100%;font:500 1rem Inter,sans-serif;color:var(--ink);background:#fff;border:1.6px solid var(--line);border-radius:14px;padding:12px 15px;outline:none;transition:.2s}.rv-fld .in:focus{border-color:var(--teal);box-shadow:0 0 0 4px rgba(14,156,140,.15)}textarea.in{min-height:110px;resize:vertical}'
    + '.rv-err{color:#d6455d;font-size:.82rem;margin:5px 0 0}.rv-hint{color:var(--muted);font-size:.78rem;margin:5px 0 0;display:flex;justify-content:space-between;gap:10px}'
    + '.rv-pick{display:flex;gap:6px}.rv-pick button{border:0;background:none;font-size:2.1rem;line-height:1;color:#e0d5b8;cursor:pointer;padding:2px 3px;transition:transform .15s,color .15s}.rv-pick button.on{color:#f5b301}.rv-pick button:hover{transform:scale(1.2)}.rv-lbl{margin-left:10px;align-self:center;color:var(--muted);font-weight:600;font-size:.9rem}'
    + '.rv-drop{border:2px dashed var(--line);border-radius:18px;padding:16px;text-align:center;color:var(--muted);font-size:.88rem;cursor:pointer;transition:.2s;background:#fff}.rv-drop:hover,.rv-drop.dz{border-color:var(--teal);background:var(--soft)}.rv-drop b{color:var(--teal2)}'
    + '.rv-prev{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}.rv-prev div{position:relative;width:84px;height:84px;border-radius:14px;overflow:hidden;border:1px solid var(--line)}.rv-prev img{width:100%;height:100%;object-fit:cover}.rv-prev button{position:absolute;top:4px;right:4px;width:22px;height:22px;border-radius:50%;border:0;background:rgba(20,58,55,.8);color:#fff;cursor:pointer;line-height:1;font-size:14px}'
    + '.rv-ok{background:var(--soft);border:1px solid var(--teal);border-radius:20px;padding:22px;text-align:center}.rv-ok b{font:600 1.3rem Fraunces,Georgia,serif;display:block;margin-bottom:4px}'
    + '.rv-list{display:grid;gap:14px}.rv-c{display:grid;grid-template-columns:48px 1fr;gap:14px;background:var(--card);border:1px solid var(--line);border-radius:22px;padding:18px 20px;box-shadow:var(--shadow);animation:rvUp .55s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0)*60ms)}'
    + '@keyframes rvUp{from{opacity:0;transform:translateY(18px)}}.rv-av{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;font:700 1.15rem Inter,sans-serif;color:#fff}.rv-h{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center}.rv-h b{font-size:1rem}.rv-h small{color:var(--muted);font-size:.8rem}.rv-c p{margin:6px 0 0;white-space:pre-wrap;word-break:break-word;font-size:.95rem;line-height:1.65}'
    + '.rv-im{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.rv-im img{width:92px;height:92px;object-fit:cover;border-radius:14px;border:1px solid var(--line);cursor:zoom-in;transition:transform .2s}.rv-im img:hover{transform:scale(1.05)}'
    + '.rv-empty{text-align:center;color:var(--muted);padding:34px 10px;background:var(--card);border:1px dashed var(--line);border-radius:22px}.rv-more{display:block;margin:18px auto 0}'
    + '.rv-lb{position:fixed;inset:0;background:rgba(11,59,56,.88);z-index:9999;display:grid;place-items:center;padding:20px;cursor:zoom-out;animation:rvFade .25s}.rv-lb img{max-width:100%;max-height:90vh;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.5)}@keyframes rvFade{from{opacity:0}}'
    + '.rvw [hidden]{display:none!important}.rv-form{margin-bottom:16px}'
    + '.rv-note{margin-top:14px;padding:12px 16px;border-radius:14px;background:#fff3cf;border:1px dashed #d9b64a;font-size:.84rem}'
    + '@media(max-width:760px){.rv-sum{grid-template-columns:1fr;padding:22px}.rv-chips{grid-template-columns:1fr 1fr 1fr;gap:8px}.rv-chip{padding:12px 6px}.rv-chip b{font-size:1.4rem}.rv-chip small{font-size:.66rem}.rv-form{padding:20px}}'
    + '@media(prefers-reduced-motion:reduce){.rv-c{animation:none}.rv-bar b{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- skeleton ---------- */
  root.innerHTML = '<div class="wrap"><div class="rvw">'
    + '<div class="head"><h2>Ulasan Pelanggan</h2><p>Cerita dan penilaian dari mereka yang sudah menyewa di Pocket Story.</p></div>'
    + '<div class="rv-sum"><div class="rv-big"><b id="rvAvg">0.0</b><span class="rv-st" id="rvAvgSt">★★★★★<i style="width:0">★★★★★</i></span><small id="rvAvgTxt">Belum ada ulasan</small></div><div class="rv-dist" id="rvDist"></div></div>'
    + '<div class="rv-chips"><div class="rv-chip"><b id="rvCust">0</b><small>Total pelanggan</small></div><div class="rv-chip"><b id="rvCnt">0</b><small>Ulasan</small></div><div class="rv-chip"><b id="rvAvg2">0.0</b><small>Rating rata-rata</small></div></div>'
    + '<div class="rv-tools" id="rvTools"></div>'
    + '<div id="rvNote"></div>'
    + '<div class="rv-form" id="rvForm" hidden></div>'
    + '<div class="rv-list" id="rvList"></div><button class="btn ghost" id="rvMore" hidden>Lihat ulasan lainnya</button>'
    + '</div></div>';
  var $ = function (id) { return document.getElementById(id); };

  var list = [], stats = { customers: 0, reviews: 0, avg: 0, c: [0, 0, 0, 0, 0] }, filter = 0, shown = 6, loadFail = false;
  var COLORS = ['#0e9c8c', '#e8837c', '#d9a21b', '#5b8def', '#9b6bd1', '#e0709f'];

  /* ---------- data ---------- */
  function computeStats(arr, customers) {
    var c = [0, 0, 0, 0, 0], sum = 0; arr.forEach(function (r) { c[r.rating - 1]++; sum += r.rating; });
    return { customers: customers, reviews: arr.length, avg: arr.length ? sum / arr.length : 0, c: c };
  }
  function load() {
    if (demo) {
      var a = []; try { a = JSON.parse(localStorage.getItem('ps_demo_reviews') || '[]'); } catch (e) { }
      var regs = 0; try { regs = JSON.parse(localStorage.getItem('ps_demo_regs') || '[]').length; } catch (e) { }
      list = a.filter(function (r) { return r.status === 'approved'; }).sort(function (x, y) { return y.created_at.localeCompare(x.created_at); });
      stats = computeStats(list, regs); render(); return Promise.resolve();
    }
    return Promise.all([
      sb.from('reviews_public').select('id,created_at,name,rating,comment,images').order('created_at', { ascending: false }).limit(300),
      sb.rpc('review_stats')
    ]).then(function (r) {
      if (r[0].error) throw r[0].error;
      list = r[0].data || [];
      var s = r[1] && r[1].data;
      stats = s ? { customers: +s.customers || 0, reviews: +s.reviews || 0, avg: +s.avg || 0, c: [+s.c1 || 0, +s.c2 || 0, +s.c3 || 0, +s.c4 || 0, +s.c5 || 0] } : computeStats(list, 0);
      loadFail = false; render();
    }).catch(function (e) { console.error(e); loadFail = true; render(); });
  }

  /* ---------- render ---------- */
  function starsHtml(v, cls) { return '<span class="rv-st ' + (cls || '') + '" aria-label="' + v + ' dari 5">★★★★★<i style="width:' + (v / 5 * 100) + '%">★★★★★</i></span>'; }
  function render() {
    var avg = stats.avg ? stats.avg.toFixed(1).replace('.', ',') : '0,0';
    $('rvAvg').textContent = avg; $('rvAvg2').textContent = avg;
    $('rvAvgSt').querySelector('i').style.width = (stats.avg / 5 * 100) + '%';
    $('rvAvgTxt').textContent = stats.reviews ? 'dari ' + nf(stats.reviews) + ' ulasan' : 'Belum ada ulasan';
    $('rvCust').textContent = nf(stats.customers); $('rvCnt').textContent = nf(stats.reviews);
    var max = Math.max.apply(null, stats.c.concat([1]));
    $('rvDist').innerHTML = [5, 4, 3, 2, 1].map(function (n) { var c = stats.c[n - 1]; return '<button class="rv-row" data-f="' + n + '" title="Tampilkan ulasan ' + n + ' bintang"><span>' + n + ' ★</span><div class="rv-bar"><b style="width:' + (c / max * 100) + '%"></b></div><span>' + nf(c) + '</span></button>'; }).join('');
    $('rvTools').innerHTML = '<button class="btn primary sm" id="rvWrite">✍️ Tulis Ulasan</button><span style="flex:1"></span>'
      + [0, 5, 4, 3, 2, 1].map(function (n) { return '<button class="rv-f' + (filter === n ? ' on' : '') + '" data-f="' + n + '">' + (n ? n + ' ★' : 'Semua') + '</button>'; }).join('');
    var arr = list.filter(function (r) { return !filter || r.rating === filter; });
    var part = arr.slice(0, shown);
    $('rvList').innerHTML = part.length ? part.map(function (r, i) {
      var imgs = (r.images || []).map(imgSrc).filter(Boolean);
      var col = COLORS[(r.name || 'x').charCodeAt(0) % COLORS.length];
      return '<article class="rv-c" style="--i:' + i + '"><div class="rv-av" style="background:' + col + '">' + esc((r.name || '?').trim().charAt(0).toUpperCase()) + '</div><div><div class="rv-h"><b>' + esc(r.name) + '</b>' + starsHtml(r.rating) + '<small>' + esc(fdate(r.created_at)) + '</small></div><p>' + esc(r.comment) + '</p>'
        + (imgs.length ? '<div class="rv-im">' + imgs.map(function (s) { return '<img src="' + esc(s) + '" alt="Foto bukti dari ' + esc(r.name) + '" loading="lazy" data-zoom="1">'; }).join('') + '</div>' : '') + '</div></article>';
    }).join('') : '<div class="rv-empty">' + (loadFail ? 'Ulasan belum bisa dimuat saat ini. Coba lagi nanti ya.' : (filter ? 'Belum ada ulasan dengan rating ini.' : 'Belum ada ulasan. Jadilah yang pertama!')) + '</div>';
    $('rvMore').hidden = arr.length <= shown;
    $('rvDist').querySelectorAll('.rv-bar b').forEach(function (b) { var w = b.style.width; b.style.width = '0'; requestAnimationFrame(function () { requestAnimationFrame(function () { b.style.width = w; }); }); });
    $('rvNote').innerHTML = demo ? '<div class="rv-note">🧪 Mode demo: ulasan disimpan di browser ini saja.</div>' : '';
  }

  /* ---------- form ---------- */
  var rating = 0, files = [];
  var LBL = ['', 'Kurang', 'Cukup', 'Bagus', 'Sangat bagus', 'Luar biasa'];
  function openForm() {
    var f = $('rvForm'); f.hidden = false; rating = 0; files = [];
    f.innerHTML = '<h3>Tulis ulasan kamu</h3><p class="sub">Beri bintang dan ceritakan pengalamanmu. Kamu juga bisa melampirkan screenshot sebagai bukti.</p>'
      + '<div class="rv-fld"><label for="rvName">Nama</label><input class="in" id="rvName" maxlength="60" placeholder="Nama atau inisial" autocomplete="name"><p class="rv-err" id="eName"></p></div>'
      + '<div class="rv-fld"><span class="l">Rating</span><div class="rv-pick" id="rvPick" role="radiogroup" aria-label="Rating bintang">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" role="radio" aria-checked="false" aria-label="' + n + ' bintang" data-r="' + n + '">★</button>'; }).join('') + '<span class="rv-lbl" id="rvLbl"></span></div><p class="rv-err" id="eRate"></p></div>'
      + '<div class="rv-fld"><label for="rvCom">Komentar</label><textarea class="in" id="rvCom" maxlength="1000" placeholder="Bagaimana pengalaman sewa kamu?"></textarea><p class="rv-hint"><span class="rv-err" id="eCom" style="margin:0"></span><span id="rvCnt2">0/1000</span></p></div>'
      + '<div class="rv-fld"><span class="l">Foto bukti (opsional, maks. 3)</span><div class="rv-drop" id="rvDrop"><b>Pilih foto</b> atau tarik ke sini<br><small>Screenshot atau foto, maks. 10 MB per foto</small></div><input type="file" id="rvFile" accept="image/*" multiple hidden><div class="rv-prev" id="rvPrev"></div><p class="rv-err" id="eImg"></p></div>'
      + '<div class="rv-fld"><label for="rvCode">Kode pendaftaran (opsional)</label><input class="in" id="rvCode" maxlength="24" placeholder="mis. PS-3F2A91C4"><p class="rv-hint"><span>Ada di konfirmasi yang kami kirim. Membantu admin memverifikasi ulasanmu.</span></p></div>'
      + '<input type="text" id="rvHp" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0">'
      + '<p class="rv-err" id="eForm" role="alert"></p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn primary" id="rvSend">Kirim Ulasan</button><button class="btn ghost" id="rvCancel" type="button">Batal</button></div>';
    f.scrollIntoView({ behavior: 'smooth', block: 'center' }); $('rvName').focus();
  }
  function paintStars(n) { $('rvPick').querySelectorAll('button').forEach(function (b) { var on = +b.dataset.r <= n; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(+b.dataset.r === rating)); }); $('rvLbl').textContent = LBL[n] || ''; }
  function paintPrev() { $('rvPrev').innerHTML = files.map(function (f, i) { return '<div><img src="' + f.url + '" alt=""><button type="button" data-rm="' + i + '" aria-label="Hapus foto">×</button></div>'; }).join(''); }
  function addFiles(list_) {
    var arr = Array.prototype.slice.call(list_); $('eImg').textContent = '';
    arr.forEach(function (f) {
      if (files.length >= 3) { $('eImg').textContent = 'Maksimal 3 foto.'; return; }
      if (!/^image\//.test(f.type)) { $('eImg').textContent = 'Hanya file gambar.'; return; }
      if (f.size > 10 * 1024 * 1024) { $('eImg').textContent = 'Ukuran foto terlalu besar (maks. 10 MB per foto).'; return; }
      files.push({ file: f, url: URL.createObjectURL(f) });
    }); paintPrev();
  }
  function compress(file) {
    return new Promise(function (res, rej) {
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () {
        URL.revokeObjectURL(u); var mx = demo ? 800 : 1920, s = Math.min(1, mx / Math.max(img.width, img.height));
        var c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { b ? res(b) : rej(new Error('compress')); }, 'image/jpeg', demo ? .7 : .85);
      };
      img.onerror = function () { URL.revokeObjectURL(u); rej(new Error('Foto tidak bisa dibaca')); }; img.src = u;
    });
  }
  function toDataUrl(b) { return new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.readAsDataURL(b); }); }
  function uuid() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }); }
  function send() {
    var name = $('rvName').value.trim(), com = $('rvCom').value.trim(), code = $('rvCode').value.trim(), bad = false;
    $('eName').textContent = name.length < 2 ? (bad = true, 'Nama minimal 2 karakter.') : '';
    $('eRate').textContent = !rating ? (bad = true, 'Pilih rating bintang.') : '';
    $('eCom').textContent = com.length < 5 ? (bad = true, 'Komentar minimal 5 karakter.') : '';
    if (code && !/^[A-Za-z0-9-]{3,24}$/.test(code)) { bad = true; $('eForm').textContent = 'Kode pendaftaran hanya huruf, angka, dan tanda minus.'; } else $('eForm').textContent = '';
    if (bad) return;
    if ($('rvHp').value) { done(); return; }
    var last = +localStorage.getItem('ps_rv_last') || 0; if (Date.now() - last < 30000) { $('eForm').textContent = 'Tunggu sebentar sebelum mengirim ulasan lagi.'; return; }
    var btn = $('rvSend'); btn.disabled = true; btn.textContent = 'Mengirim…'; $('eForm').textContent = '';
    var uploaded = [];
    Promise.all(files.map(function (f) { return compress(f.file); })).then(function (blobs) {
      if (demo) return Promise.all(blobs.map(toDataUrl)).then(function (urls) { return { images: urls }; });
      var d = new Date(), yy = d.getFullYear(), mm = String(d.getMonth() + 1).padStart(2, '0');
      return Promise.all(blobs.map(function (b) { var p = 'reviews/' + yy + '/' + mm + '/' + uuid() + '.jpg'; return sb.storage.from(BUCKET).upload(p, b, { contentType: 'image/jpeg', upsert: false }).then(function (r) { if (r.error) throw r.error; uploaded.push(p); return p; }); })).then(function (paths) { return { images: paths }; });
    }).then(function (o) {
      if (demo) {
        var a = []; try { a = JSON.parse(localStorage.getItem('ps_demo_reviews') || '[]'); } catch (e) { }
        a.unshift({ id: uuid(), created_at: new Date().toISOString(), name: name, rating: rating, comment: com, images: o.images, reg_code: code || null, status: 'approved' });
        localStorage.setItem('ps_demo_reviews', JSON.stringify(a)); return;
      }
      return sb.from('reviews').insert({ name: name, rating: rating, comment: com, images: o.images, reg_code: code || null }).then(function (r) { if (r.error) throw r.error; });
    }).then(function () { localStorage.setItem('ps_rv_last', String(Date.now())); done(); }).catch(function (e) {
      console.error(e); if (!demo && uploaded.length) sb.storage.from(BUCKET).remove(uploaded);
      btn.disabled = false; btn.textContent = 'Kirim Ulasan';
      $('eForm').textContent = /quota|storage/i.test(String(e && e.message)) ? 'Penyimpanan penuh, foto terlalu besar. Kurangi jumlah foto.' : 'Maaf, ulasan gagal terkirim. Coba lagi sebentar lagi.' + (e && e.message ? ' (' + e.message + ')' : '');
    });
  }
  function done() {
    $('rvForm').innerHTML = '<div class="rv-ok"><b>Terima kasih! 💚</b>' + (demo ? 'Ulasanmu sudah muncul di bawah (mode demo).' : 'Ulasanmu sudah kami terima dan akan tampil setelah dicek admin.') + '</div>';
    load(); setTimeout(function () { var f = $('rvForm'); if (f) f.hidden = true; }, 6000);
  }

  /* ---------- events ---------- */
  root.addEventListener('click', function (e) {
    var t = e.target;
    var f = t.closest('[data-f]'); if (f) { filter = +f.dataset.f; shown = 6; render(); return; }
    if (t.closest('#rvWrite')) { openForm(); return; }
    if (t.closest('#rvCancel')) { $('rvForm').hidden = true; return; }
    if (t.closest('#rvSend')) { send(); return; }
    var r = t.closest('#rvPick button'); if (r) { rating = +r.dataset.r; paintStars(rating); $('eRate').textContent = ''; return; }
    if (t.closest('#rvDrop')) { $('rvFile').click(); return; }
    var rm = t.closest('[data-rm]'); if (rm) { var x = files.splice(+rm.dataset.rm, 1)[0]; if (x) URL.revokeObjectURL(x.url); paintPrev(); return; }
    if (t.closest('#rvMore')) { shown += 6; render(); return; }
    if (t.dataset && t.dataset.zoom) { var lb = document.createElement('div'); lb.className = 'rv-lb'; lb.innerHTML = '<img alt="Foto bukti" src="' + esc(t.src) + '">'; lb.onclick = function () { lb.remove(); }; document.body.appendChild(lb); }
  });
  root.addEventListener('mouseover', function (e) { var r = e.target.closest('#rvPick button'); if (r) paintStars(+r.dataset.r); });
  root.addEventListener('mouseout', function (e) { if (e.target.closest('#rvPick')) paintStars(rating); });
  root.addEventListener('input', function (e) { if (e.target.id === 'rvCom') { $('rvCnt2').textContent = e.target.value.length + '/1000'; $('eCom').textContent = ''; } if (e.target.id === 'rvName') $('eName').textContent = ''; });
  root.addEventListener('change', function (e) { if (e.target.id === 'rvFile') { addFiles(e.target.files); e.target.value = ''; } });
  root.addEventListener('dragover', function (e) { var d = e.target.closest('#rvDrop'); if (d) { e.preventDefault(); d.classList.add('dz'); } });
  root.addEventListener('dragleave', function (e) { var d = e.target.closest('#rvDrop'); if (d) d.classList.remove('dz'); });
  root.addEventListener('drop', function (e) { var d = e.target.closest('#rvDrop'); if (d) { e.preventDefault(); d.classList.remove('dz'); addFiles(e.dataTransfer.files); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var lb = document.querySelector('.rv-lb'); if (lb) lb.remove(); } });

  load();
})();
