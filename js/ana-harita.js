/* Ana harita (KMZ) okuyucusu: "Güncel Ana Harita" klasör düzenini site harita şemasına çevirir. Hiçbir kaydı değiştirmez. */
(function (root) {
  'use strict';
  const A = {};
  const sade = (s) => String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, ' ').trim();
  A.sade = sade;
  const cocuk = (el, ad) => Array.from(el.children).filter((x) => x.localName === ad);
  const adi = (el) => { const c = cocuk(el, 'name')[0]; return c ? c.textContent.trim().replace(/\s+/g, ' ') : ''; };
  const sayisiz = (s) => s.replace(/\s*\(\d+\)\s*$/, '');
  const altKayit = (el) => Array.from(el.getElementsByTagNameNS('*', 'Placemark'));

  // Klasör adı, plandaki durumu belirler. Kod harfleri ana haritanın kendi sözlüğüdür.
  A.durum = function (yol) {
    const ust = yol[0] || '', alt = yol.slice(1).join(' / ');
    if (/^A\s*·/.test(ust)) return 'M';
    if (/^B\s*·/.test(ust)) return /önceki onaylı planda olup/i.test(alt) ? 'O' : 'P';
    if (/^C\s*·/.test(ust)) return 'K';
    if (/^D\s*·/.test(ust)) return 'Y';
    return 'B';
  };
  // "1. Revize GYP (OGM onayı 04.02.2019)" → ad + onay. Onay tarihi yazmıyorsa plan "güncel" sayılmaz.
  A.plan = function (klasor) {
    const ham = sayisiz(klasor).replace(/^02\s*[–-]\s*(?:(?:Tesisler|YENİ PLAN\s*\([^()]*\))\s*·?\s*)?/, '').trim();
    const m = ham.match(/^(.*\S)\s*\(([^()]*)\)$/), ad = m ? m[1] : ham, onay = m ? m[2].trim() : '';
    const t = onay.match(/(\d{2})\.(\d{2})\.(\d{4})/);
    return { ad: ad || 'Plan adı belirtilmemiş', onay_metni: onay, onay: t ? t[3] + '-' + t[2] + '-' + t[1] : '', durum: t ? 'guncel' : 'belirsiz' };
  };
  A.kod = function (ad) {
    const m = ad.match(/^([A-ZÇĞİÖŞÜ]{1,6}\d+(?:[-/.][A-Z0-9ÇĞİÖŞÜ]+)*[A-Za-z]?)\s+(\S.*)$/);
    return { kod: m ? m[1] : '', tur: (m ? m[2] : ad).replace(/\s*\([^()]*(?:m²|m2|ha)[^()]*\)\s*$/, '').trim() || ad };
  };
  function noktalar(el, sorun) {
    if (!el) return [];
    const out = [];
    for (const x of el.textContent.trim().split(/\s+/)) {
      if (!x) continue;
      const q = x.split(','), la = Number(q[1]), lo = Number(q[0]);
      if (q.length < 2 || !q[0] || !q[1] || !root.OPGeo.coordinate([la, lo])) { sorun('Geçersiz koordinat: ' + x.slice(0, 40)); continue; }
      const son = out[out.length - 1];
      if (!son || son[0] !== la || son[1] !== lo) out.push([la, lo]);
    }
    return out;
  }
  const koor = (el) => el && el.getElementsByTagNameNS('*', 'coordinates')[0];
  function poligonlar(pm, sorun) {
    return Array.from(pm.getElementsByTagNameNS('*', 'Polygon')).map((pg) => ({
      c: noktalar(koor(pg.getElementsByTagNameNS('*', 'outerBoundaryIs')[0]), sorun),
      holes: Array.from(pg.getElementsByTagNameNS('*', 'innerBoundaryIs')).map((h) => noktalar(koor(h), sorun)).filter((h) => h.length > 2)
    }));
  }
  function bilgi(pm) {
    const c = cocuk(pm, 'description')[0], rows = []; if (!c || !c.textContent.trim()) return rows;
    // Satır sonları kaybolmasın diye <br> boşluğa çevrilir; içerik yalnız metin olarak alınır.
    const h = new root.DOMParser().parseFromString(c.textContent.replace(/<br\s*\/?>/gi, ' · '), 'text/html');
    h.querySelectorAll('tr').forEach((tr) => {
      const td = tr.querySelectorAll('td,th'); if (td.length < 2) return;
      const k = td[0].textContent.trim().replace(/\s+/g, ' '), v = td[1].textContent.trim().replace(/\s+/g, ' ');
      if (k && v && !rows.some((r) => r[0] === k)) rows.push([k.slice(0, 120), v.slice(0, 900)]);
    });
    return rows;
  }
  A.surum = (txt) => { const s = {}; for (const m of txt.matchAll(/·\s*(\d{1,4})\.\s*sürüm\s*<\/div>/g)) s[m[1]] = (s[m[1]] || 0) + 1; const e = Object.entries(s).sort((x, y) => y[1] - x[1])[0]; return e ? +e[0] : null; };

  function tesisler(klasor, planId, durumla, park) {
    const out = [];
    const gez = (el, yol) => {
      for (const c of Array.from(el.children)) {
        if (c.localName === 'Folder') { gez(c, yol.concat(sayisiz(adi(c)))); continue; }
        if (c.localName !== 'Placemark') continue;
        park.kayit++;
        const ad = adi(c) || 'Adsız çizim', sorun = (m) => park.sorun.push(ad + ': ' + m), { kod, tur } = A.kod(ad), b = bilgi(c);
        const pol = poligonlar(c, sorun).filter((x) => x.c.length > 1), cizgi = Array.from(c.getElementsByTagNameNS('*', 'LineString')).map((l) => noktalar(koor(l), sorun)).filter((x) => x.length > 1);
        const nokta = Array.from(c.getElementsByTagNameNS('*', 'Point')).map((l) => noktalar(koor(l), sorun)[0]).filter(Boolean);
        // Dış hattı olan tesisin etiket noktası ayrıca sayılmaz; tesis iki kez görünmesin.
        const parca = pol.map((x) => ({ g: 'A', c: x.c, holes: x.holes })).concat(cizgi.map((x) => ({ g: 'L', c: x })));
        if (!parca.length) nokta.forEach((q) => parca.push({ g: 'N', c: q }));
        if (!parca.length) { sorun('Koordinatı yok, alınmadı.'); park.atlanan++; continue; }
        if (kod) b.unshift(['Kod', kod]);
        parca.forEach((g, i) => {
          const f = { g: g.g, c: g.c, t: tur, d: durumla ? A.durum(yol) : 'B', p: planId, s: planId, k: yol.join(' / ') || sayisiz(adi(klasor)), ad: kod || ad, b: b.map((r) => r.slice()) };
          if (g.holes && g.holes.length) f.holes = g.holes;
          if (parca.length > 1) f.b.unshift(['Kısım', (i + 1) + ' / ' + parca.length]);
          if (f.g === 'A') {
            const e = root.OPGeo.validate(f);
            if (e.length) { f.g = 'L'; f.c = root.OPGeo.close(f.c); delete f.holes; f.b.push(['Geometri karşılaştırma uyarısı', e.join(' · ') + '; dış hat çizgi olarak gösterilir.']); sorun(e.join(' · ') + '; dış hat çizgi olarak alındı.'); }
          }
          const e = root.OPGeo.validate(f); if (e.length) { sorun(e.join(' · ')); park.atlanan++; return; }
          out.push(f);
        });
      }
    };
    gez(klasor, []);
    return out;
  }

  A.oku = function (txt) {
    const d = new root.DOMParser().parseFromString(txt, 'text/xml');
    if (d.getElementsByTagName('parsererror').length) throw new Error('KML XML yapısı geçersiz.');
    const doc = d.getElementsByTagNameNS('*', 'Document')[0]; if (!doc) throw new Error('KML belge yapısı bulunamadı.');
    const parklar = [];
    cocuk(doc, 'Folder').forEach((sf) => cocuk(sf, 'Folder').forEach((pf) => {
      const alt = cocuk(pf, 'Folder'), sinirK = alt.find((x) => /^01\s*[–-]/.test(adi(x))); if (!sinirK) return;
      const ad = adi(pf), p = { ad, kisa: ad.replace(/\s*[–-]\s*İPTAL.*$/, '').replace(/\s+Konaklama(?:lı|sız)\s+Orman Parkı.*$/, '').trim(), seflik: adi(sf).replace(/\s+Orman İşletme Şefliği$/, ''), iptal: /İPTAL/.test(ad), sinir: [], sinir_holes: [], sinirBilgi: [], plan: null, onceki: [], alinmayan: [], f: [], kayit: 0, atlanan: 0, sorun: [] };
      const sorun = (m) => p.sorun.push('Sınır: ' + m);
      // 45. sürümden beri saha içindeki sahipli arazi ayrı klasörde durur; bunlar sınırın deliğidir, park parçası değildir.
      const parkDisi = cocuk(sinirK, 'Folder').filter((x) => /(?:^| )(?:park\S* disi|sahipli)(?: |$)/.test(sade(adi(x))));
      parkDisi.forEach((x) => sorun(sayisiz(adi(x)) + ' sınıra katılmadı (' + altKayit(x).length + ' çizim).'));
      altKayit(sinirK).filter((pm) => !parkDisi.some((x) => x.contains(pm))).forEach((pm) => { poligonlar(pm, sorun).forEach((x) => { if (x.c.length > 2) { p.sinir.push(x.c); p.sinir_holes.push(x.holes); } }); if (!p.sinirBilgi.length) p.sinirBilgi = bilgi(pm); });
      const tk = alt.find((x) => /^02\s*[–-]/.test(adi(x)));
      if (tk) {
        const ic = cocuk(tk, 'Folder').map(adi);
        if (!ic.some((x) => /^[A-E]\s*·|^Plandaki tesisler/.test(x))) throw new Error('Bu dosya ana haritanın eski klasör düzeninde (' + ad + '). Güncel sürümü seçin.');
        p.plan = Object.assign({ id: 'AH' }, A.plan(adi(tk)));
        p.f = tesisler(tk, 'AH', true, p); p.tesisKayit = p.kayit;
      }
      // 44. sürüme kadar “F · Önceki plan (GEÇERSİZ): …”, sonrasında “05 – ESKİ PLAN (GEÇERSİZ) · …”.
      const eskiPlan = (x) => /^(?:F\s*·|\d\d\s*[–-]\s*ESKİ PLAN)/.test(adi(x));
      alt.filter(eskiPlan).forEach((x, i) => {
        const id = 'AHF' + (i + 1), ham = sayisiz(adi(x)).replace(/^(?:F\s*·\s*Önceki plan|\d\d\s*[–-]\s*ESKİ PLAN)\s*\(GEÇERSİZ\)\s*[:·]?\s*/, '').replace(/\s*[–-]\s*karşılaştırma\s*$/i, '').trim();
        const f = tesisler(x, id, false, p); p.onceki.push({ id, ad: ham || 'Önceki plan', n: f.length }); p.f = p.f.concat(f);
      });
      // Alınmayan çizimli klasör sessizce geçilmez; ad düzeni yeniden değişirse önizlemede görünür.
      alt.filter((x) => x !== sinirK && x !== tk && !eskiPlan(x)).forEach((x) => { const n = altKayit(x).length; if (n) p.alinmayan.push({ ad: sayisiz(adi(x)), n, taslak: /TASLAK|ONAYSIZ/.test(adi(x)) }); });
      parklar.push(p);
    }));
    if (!parklar.length) throw new Error('Dosyada “01 – Güncel Sınır” klasörlü park bulunamadı. “Güncel Ana Harita” dosyasını seçin.');
    return { surum: A.surum(txt), parklar };
  };

  // Birebir ad eşleşmesi kesin; diğerleri yalnız öneridir ve ekranda seçilerek onaylanır.
  A.esle = function (hp, parks) {
    const a = sade(hp.kisa), tam = parks.find((p) => sade(p.kisa) === a || sade(String(p.ad || '').replace(/\s+(?:Konaklama(?:lı|sız)\s+)?Orman Parkı.*$/i, '')) === a);
    if (tam) return { park: tam.kisa, kesin: true };
    const kel = new Set(a.split(' ').filter((x) => x.length > 2)), bas = a.split(' ').map((x) => x[0]).join('');
    let en = null;
    parks.forEach((p) => {
      const k = sade(p.kisa), t = new Set((k + ' ' + sade(p.ad)).split(' ').filter((x) => x.length > 2 && !['orman', 'parki', 'konaklamasiz', 'konaklamali'].includes(x)));
      let n = 0; t.forEach((x) => { if (kel.has(x)) n++; });
      if (k.length > 2 && !k.includes(' ') && (bas === k || a.split(' ').filter((x) => x !== 'uluslararasi').map((x) => x[0]).join('') === k)) n += 5;
      if (n > 1 && (!en || n > en.n)) en = { n, park: p.kisa };
    });
    return { park: en ? en.park : '', kesin: false };
  };

  // Metre cinsinden iki sınırın birbirinden en büyük sapması (köşe–kenar, iki yönlü).
  A.sapma = function (a, b) {
    if (!a || !b || !a.length || !b.length) return null;
    const la0 = a[0][0][0] * Math.PI / 180, kx = 111320 * Math.cos(la0), ky = 110950;
    const m = (rs) => rs.map((r) => root.OPGeo.close(r).map((q) => [q[1] * kx, q[0] * ky]));
    const X = m(a), Y = m(b);
    const uz = (p, rs) => { let e = Infinity; rs.forEach((r) => { for (let i = 1; i < r.length; i++) { const s = r[i - 1], t = r[i], dx = t[0] - s[0], dy = t[1] - s[1], L = dx * dx + dy * dy, u = L ? Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dy) / L)) : 0; e = Math.min(e, Math.hypot(p[0] - s[0] - u * dx, p[1] - s[1] - u * dy)); } }); return e; };
    let e = 0; X.forEach((r) => r.forEach((p) => { e = Math.max(e, uz(p, Y)); })); Y.forEach((r) => r.forEach((p) => { e = Math.max(e, uz(p, X)); }));
    return e;
  };

  // Arşive alınan “eski plan” çizimleri de karşılaştırılır; yalnız eski planı düzelen sürüm “aynı” sayılmaz.
  A.arsivDegisti = function (g, hp) {
    if (!hp.plan) return false;
    const say = (f) => { const m = {}; (f || []).filter((x) => /^AHF/.test(x.p || '')).forEach((x) => { const k = x.p + '|' + root.OPGeo.geometryKey(x); m[k] = (m[k] || 0) + 1; }); return m; };
    const a = say((g || {}).f), b = say(hp.f), k = Object.keys(a);
    return k.length !== Object.keys(b).length || k.some((x) => a[x] !== b[x]);
  };

  // Çizimi aynı kalıp adı, durumu, klasörü veya kart bilgisi değişen tesis sayısı. Yalnız önceki ana harita aktarımıyla karşılaştırılır.
  A.kartDegisen = function (g, hp) {
    const ah = (l) => (l || []).filter((x) => /^AH/.test(x.p || '')), eski = ah((g || {}).f), m = new Map();
    if (!hp.plan || !eski.length) return 0;
    const cizim = (x) => x.p + '|' + root.OPGeo.geometryKey(x), kart = (x) => JSON.stringify([cizim(x), x.ad, x.t, x.d, x.k, x.b || []]);
    const yer = new Set(eski.map(cizim)); eski.forEach((x) => { const k = kart(x); m.set(k, (m.get(k) || 0) + 1); });
    return ah(hp.f).filter((x) => { const k = kart(x), n = m.get(k) || 0; if (n) { m.set(k, n - 1); return false; } return yer.has(cizim(x)); }).length;
  };

  // Yeni park harita kaydı. Elle girilen (bilgi) katmanlar kalır; eski plan çizimleri silinmez, arşive alınır; önceki ana harita aktarımı yenisiyle değişir.
  A.uygula = function (g0, hp, ust) {
    const g = JSON.parse(JSON.stringify(g0 || {})); g.kaynak = g.kaynak || []; g.f = g.f || []; g.planlar = g.planlar || []; g.not = g.not || [];
    if (!hp.plan && !hp.iptal) return g;
    const ah = (x) => /^AH/.test(x || '');
    g.f = g.f.filter((f) => !ah(f.p)); g.planlar = g.planlar.filter((x) => !ah(x.id)); g.kaynak = g.kaynak.filter((x) => !ah(x.k));
    g.planlar.forEach((x) => { if (x.durum === 'bilgi' || x.durum === 'arsiv') return; x.durum = 'arsiv'; x.not = [x.not, 'Ana harita ' + ust.etiket + ' alınınca arşive alındı (' + ust.tarih + ').'].filter(Boolean).join(' · '); });
    if (hp.plan) {
      const ids = [['AH', hp.plan]].concat(hp.onceki.map((x) => [x.id, x]));
      ids.forEach(([id, x]) => {
        g.kaynak.push({ k: id, ad: ust.dosya + ' · ' + ust.etiket, url: '', tarih: '', onay_tarihi: x.onay || '', yukleme_tarihi: ust.tarih, not: 'Ana haritadan aktarıldı' + (ust.kim ? ' — ' + ust.kim : '') });
        g.planlar.push(id === 'AH' ? { id, k: id, ad: x.ad, tarih: '', yukleme_tarihi: ust.tarih, durum: x.durum, onay: x.onay || '', not: [x.onay_metni ? 'Ana haritadaki onay bilgisi: ' + x.onay_metni : '', x.durum === 'belirsiz' ? 'Ana haritada onay tarihi yazmıyor; teyit gerekli.' : ''].filter(Boolean).join(' · ') }
          : { id, k: id, ad: x.ad, tarih: '', yukleme_tarihi: ust.tarih, durum: 'arsiv', onay: '', varsayilan_kapali: true, not: 'Ana haritada “geçersiz önceki plan” olarak karşılaştırma için tutulur.' });
      });
      g.f = g.f.concat(JSON.parse(JSON.stringify(hp.f)));
    }
    return g;
  };
  root.OPAna = A;
})(typeof window !== 'undefined' ? window : globalThis);
