const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
function app(){const dom=new JSDOM('<body><button id="origin">Başlat</button><main id="page"><div id="hside"></div><div id="henv"></div><div id="henvN"></div><div id="hSonuc"></div><div id="hfil"></div><input id="hPark"><input id="hQ"></main></body>',{url:'https://example.test/orman-Parklari/#/harita',runScripts:'outside-only'}),w=dom.window;for(const f of ['engine','geo','ana-harita','workflows','bilgi-notu','drive-aktar','belge'])w.eval(fs.readFileSync('js/'+f+'.js','utf8'));w.K={};w.proj4=()=>({forward:x=>x});const src=fs.readFileSync('js/app.js','utf8').replace("document.addEventListener('DOMContentLoaded', basla);","window.TEST={GEREK,yerelPaketAc,driveKaydiHazirla,drivePanel,erisimPanel,erisimGunlugu,denAktif,denAnlikAl,denYerelKaydet,ekYaz,elDeger,TOKEN_URL,anahtarYenileFormu,kurulum,yazmaAnahtariniDenetle,yoneticiGiris,yetkiKontrol,kayitBaglantisi,oturumAc,gh,kaynakSurumu,gateGoster,gypAl,gypKaydet,BETIK,takvimKontrol,sinirKaydiUygula,hKonum,hKonumDurdur,hGpsDurum,hParkSeciciKur,islemKayit,islemSecimi,gypKaynak,gypPopup,navMarkup,anaModul,modulSekmeleri,incelemeDogrula,kaynakPanel,yenile,senkronKur,kaynakUygula,planYillari,planAl,tikla,parkSec,sayfaCiz,yonlendir,hesapla,kabukKur,parkSecenekleriniYenile,kaydet,veriSHA,hPlanPanel,hDogrulamaPanel,belgeEksikleri,swKur,icerigeGec,S,SAYFA,AFTER,AKSIYON,hEnvCiz,hParkSec,hEsles,hTesisNoktalari,hUygula,gypHazirla,kmlOzellik,kmlSinir,kmlUret,csvHucre,modal,modalKapat};");w.eval(src);const a=w.TEST,p={kisa:'İmrahor',ad:'İmrahor',alan:25},g={f:[],kaynak:[],planlar:[{id:'plan',ad:'Plan',durum:'belirsiz'}]};a.S.veri={parks:[p],denetim:[]};a.S.pBy={[p.kisa]:p};a.S.park=p.kisa;a.S.hP=p.kisa;a.S.gyp={parklar:{[p.kisa]:g}};a.S.hF={q:'',tur:'',d:{M:1,P:1,Y:1,B:1},pk:{},kapali:{},arsiv:0};return{dom,w,a,p,g};}
function fill(g,n){g.f=Array.from({length:n},(_,i)=>({id:'id'+String(i).padStart(4,'0'),ad:'M'+String(i).padStart(4,'0'),g:'N',c:[41,28+i/1e6],t:'Büfe',d:'M',p:'plan'}));}
test('all 501 inventory records remain reachable including final record',()=>{const {dom,w,a,g}=app();fill(g,501);a.gypHazirla(g,'İmrahor');a.hEnvCiz();assert.equal(w.document.querySelectorAll('#henv tbody tr').length,60);a.S.hEnvPage=8;a.hEnvCiz();assert.equal(w.document.querySelectorAll('#henv tbody tr').length,21);assert.match(w.document.querySelector('#henv').textContent,/M0500/);assert.match(w.document.querySelector('#henv').textContent,/481–501 \/ 501/);dom.window.close();});
test('changing search resets pagination and Turkish spelling folds accents',()=>{const {dom,w,a,g}=app();fill(g,501);g.f[500].ad='Yağmur Barınağı';a.hEnvCiz();a.S.hEnvPage=8;a.S.hF.q='yagmur barinagi';a.hEnvCiz();assert.equal(a.S.hEnvPage,0);assert.equal(w.document.querySelectorAll('#henv tbody tr').length,1);dom.window.close();});
test('park selection clears stale filters and restores hidden selected boundary',()=>{const {dom,w,a,p,g}=app();const p2={kisa:'Kayabaşı'};a.S.veri.parks.push(p2);a.S.pBy[p2.kisa]=p2;a.S.gyp.parklar[p2.kisa]={f:[],kaynak:[],planlar:[]};a.S.hF.q='bulunmaz';a.S.hF.tur='Eski';a.S.hF.d.M=0;a.S.hF.pk.old=false;a.S.hF.kapali[p2.kisa]=true;a.hParkSec(p2.kisa,false);assert.equal(a.S.hF.q,'');assert.equal(a.S.hF.tur,'');assert.equal(a.S.hF.d.M,1);assert.equal(a.S.hF.kapali[p2.kisa],undefined);assert.equal(w.document.querySelector('#hQ').value,'');dom.window.close();});
test('nine source workflows have 90 unique numbered items; viewing does not mutate park',()=>{const {dom,w,a,p}=app();assert.equal(w.OPWorkflows.length,9);assert.equal(w.OPWorkflows.reduce((n,x)=>n+x.items.length,0),90);for(const x of w.OPWorkflows)assert.equal(new Set(x.items.map(i=>i.id)).size,x.items.length);const before=JSON.stringify(p);const html=a.SAYFA.islem();assert.match(html,/İncelenmedi/);assert.equal(JSON.stringify(p),before);assert.equal(p.islem_kontrol,undefined);dom.window.close();});
test('workflow data remains independent per park and workflow',()=>{const {dom,w,a,p}=app();p.islem_kontrol={'workflow-1':{'1':{durum:'var',kaynak:'Belge s.4'}}};assert.match(a.SAYFA.islem(),/Belge s.4/);a.S.islemTip='workflow-2';assert.doesNotMatch(a.SAYFA.islem(),/Belge s.4/);a.S.islemTip='workflow-1';a.S.pBy.Other={kisa:'Other'};a.S.park='Other';assert.doesNotMatch(a.SAYFA.islem(),/Belge s.4/);dom.window.close();});
test('Var requires evidence and Uygulanmaz requires reason; read-only cannot edit',()=>{const {dom,w,a,p}=app();a.AKSIYON.islemDuzenle({dataset:{i:'1'}});assert.equal(w.document.querySelector('#modal'),null);a.S.owner=true;a.S.rol={duzenle:true};a.AKSIYON.islemDuzenle({dataset:{i:'1'}});w.document.querySelector('#ikDurum').value='var';w.document.querySelector('#ikKaydet').click();assert.match(w.document.querySelector('#ikHata').textContent,/kaynak/);assert.equal(p.islem_kontrol,undefined);w.document.querySelector('#ikDurum').value='uygulanmaz';w.document.querySelector('#ikKaydet').click();assert.match(w.document.querySelector('#ikHata').textContent,/gerekçe/);assert.equal(p.islem_kontrol,undefined);dom.window.close();});
test('dialog traps Tab and restores original focus on Escape',()=>{const {dom,w,a}=app();const origin=w.document.querySelector('#origin');origin.focus();a.modal('Kontrol','<input id="entry">','<button id="last">Kaydet</button>');w.document.querySelector('#last').focus();w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Tab',bubbles:true,cancelable:true}));assert.equal(w.document.activeElement,w.document.querySelector('#modal .x'));w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(w.document.activeElement,origin);assert.equal(w.document.querySelector('#modal').classList.contains('on'),false);dom.window.close();});
test('CSV cells neutralize formulas, escaping multiline descriptions',()=>{const {dom,a}=app();assert.equal(a.csvHucre(' =1+2'),'"\' =1+2"');assert.equal(a.csvHucre('a"b\nc'),'"a""b\nc"');dom.window.close();});
test('adding a park refreshes the shared park selector and preserves selection',()=>{const {dom,w,a}=app();w.document.body.insertAdjacentHTML('beforeend','<select id="sSel"></select>');a.S.veri.parks.push({kisa:'Yeni park'});a.S.park='Yeni park';a.parkSecenekleriniYenile();assert.equal(w.document.querySelectorAll('#sSel option').length,2);assert.equal(w.document.querySelector('#sSel').value,'Yeni park');dom.window.close();});
test('new park validation and creation save once and appear in shared lists without invented map geometry',async()=>{const {dom,w,a}=app();try{w.HTMLElement.prototype.scrollIntoView=()=>{};w.document.body.innerHTML='<div id="gate"></div><div id="app"></div>';a.S.veri={parks:[],muhasebe:[],meta:{},kurum:{}};a.S.oran={tufe:{degerler:{}},gz:{oranlar:[['2025-01-01',.037]]},gz_kdv:.2};a.S.owner=true;a.S.rol={duzenle:true};a.S.page='parklar';a.hesapla();a.kabukKur();w.K.sifrele=async v=>JSON.stringify(v);w.K.b64=x=>Buffer.from(x).toString('base64');w.TextEncoder=TextEncoder;let writes=0;w.fetch=async(u,o)=>({ok:true,json:async()=>{if(o.method==='PUT'){writes++;return{content:{sha:'saved'}};}return{sha:'before'};}});a.AKSIYON.parkDuzenle({dataset:{k:''}});await w.document.querySelector('#pkOk').onclick();assert.match(w.document.querySelector('#pkErr').textContent,/Kısa ad/);w.document.querySelector('#pk_kisa').value='Yeni park';w.document.querySelector('#pk_ad').value='Yeni Orman Parkı';w.document.querySelector('#pk_seflik').value='İstanbul';await w.document.querySelector('#pkOk').onclick();assert.equal(writes,1);assert.equal(a.S.dirty,0);assert.equal(a.S.veri.parks.length,1);assert.equal(a.S.pBy['Yeni park'].ad,'Yeni Orman Parkı');assert.equal(a.S.veri.parks[0].harita,undefined);assert.equal(w.document.querySelector('#sSel').value,'Yeni park');assert.match(a.SAYFA.parklar(),/data-k="Yeni park"/);}finally{dom.window.close();}});
test('save conflict preserves draft and does not issue a write or blocking native confirm',async()=>{const {dom,w,a}=app();try{w.document.body.insertAdjacentHTML('beforeend','<div id="sFoot"></div><button id="bKaydet"></button>');a.S.oran={tufe:{},gz:{}};a.S.owner=true;a.S.sha='old';a.S.dirty=1;a.S.oz=[];a.S.gzO=[['2025-01-01',.037]];a.S.rapor='2026-10-15';const methods=[];w.fetch=async(u,o)=>{methods.push(o.method||'GET');return{ok:true,json:async()=>({sha:'new'})};};w.confirm=()=>{throw Error('native confirm must not be used');};await a.kaydet();assert.equal(a.S.dirty,1);assert.equal(a.S.saving,false);assert.equal(methods.includes('PUT'),false);assert.match(w.document.querySelector('[role=dialog]').textContent,/Taslağı indir/);}finally{dom.window.close();}});
test('KML import/export preserves precision and hole geometry and excludes invalid export',()=>{const {dom,w,a,p,g}=app();const xml='<kml><Document><Placemark><name>M1</name><Polygon><outerBoundaryIs><LinearRing><coordinates>28.123456789,41 28.13,41 28.13,41.01 28.123456789,41.01 28.123456789,41</coordinates></LinearRing></outerBoundaryIs><innerBoundaryIs><LinearRing><coordinates>28.125,41.002 28.126,41.002 28.126,41.003 28.125,41.003 28.125,41.002</coordinates></LinearRing></innerBoundaryIs></Polygon></Placemark></Document></kml>';const f=a.kmlOzellik(xml,p)[0];assert.equal(f.c[0][1],28.123456789);assert.equal(f.holes.length,1);f.p='plan';g.f=[f,{g:'A',c:[[41,28],[41.01,28.01],[41.01,28],[41,28.01]],d:'M',p:'plan',ad:'Invalid'}];a.gypHazirla(g,p.kisa);const result=a.kmlUret([p]);assert.match(result,/innerBoundaryIs/);assert.doesNotMatch(result,/<name>Invalid<\/name>/);assert.match(result,/28.123456789/);assert.equal(a.kmlOzellik(result,p).length,1);dom.window.close();});
test('malformed KML and out-of-range coordinates reject import',()=>{const {dom,a,p}=app();assert.throws(()=>a.kmlOzellik('<kml><bad>',p),/XML/);assert.throws(()=>a.kmlOzellik('<kml><Placemark><Point><coordinates>28,400</coordinates></Point></Placemark></kml>',p),/koordinat/);dom.window.close();});

test('boundary import retains all independent polygon parts',()=>{const {dom,a}=app();const pg=(x)=>'<Polygon><outerBoundaryIs><LinearRing><coordinates>'+x+',41 '+(x+.01)+',41 '+(x+.01)+',41.01 '+x+',41.01 '+x+',41</coordinates></LinearRing></outerBoundaryIs></Polygon>';const s='<kml><Placemark>'+pg(28)+pg(29)+'</Placemark></kml>';assert.equal(a.kmlSinir(s).length,2);assert.throws(()=>a.kmlSinir('<kml><Placemark><LineString><coordinates>28,41 29,42</coordinates></LineString></Placemark></kml>'),/poligon/);dom.window.close();});
test('skip link focuses content without changing map route or recreating the map',()=>{const {dom,w}=app();w.document.body.insertAdjacentHTML('afterbegin','<a class="skip-link" href="#page">İçeriğe geç</a><div id="app"></div>');const page=w.document.querySelector('#page');page.tabIndex=-1;page.scrollIntoView=()=>{};w.document.querySelector('.skip-link').click();assert.equal(w.location.hash,'#/harita');assert.equal(w.document.activeElement,page);dom.window.close();});
test('dated source review replaces stale missing list while preserving imported plan notes and features',()=>{const {dom,a,p,g}=app();g.eksik=[{konu:'Eski sınır bulunamadı',gerekli:'Eski ihtiyaç'}];g.planlar[0].not='Eski incelemede plan yok';const original=JSON.stringify(g);p.harita={belge_incelemesi:{tarih:'2026-10-14',plan_notu:'İmzalı plan bulundu; KMZ ile eşleştirme gerekli',eksik:[{konu:'Yeni kapsam teyidi',gerekli:'54,71 ha güncel plan'}]}};assert.equal(a.belgeEksikleri(p,g)[0].konu,'Yeni kapsam teyidi');const plan=a.hPlanPanel(p,g),issues=a.hDogrulamaPanel(p,g);assert.match(plan,/İçe aktarma sırasında kaydedilen not/);assert.match(plan,/Eski incelemede plan yok/);assert.match(plan,/KMZ ile eşleştirme gerekli/);assert.match(issues,/Yeni kapsam teyidi/);assert.doesNotMatch(issues,/Eski sınır bulunamadı/);assert.equal(JSON.stringify(g),original);delete p.harita.belge_incelemesi;assert.equal(a.belgeEksikleri(p,g)[0].konu,'Eski sınır bulunamadı');dom.window.close();});
test('PWA activates a waiting release automatically after unsaved work clears', async()=>{
 const {dom,w,a}=app();try{
  const messages=[],listeners={},ticks=[];
  w.setInterval=(fn)=>{ticks.push(fn);return ticks.length;};
  const reg={update:async()=>{},active:{},waiting:{postMessage:x=>messages.push(x)},addEventListener:()=>{}};
  Object.defineProperty(w.navigator,'serviceWorker',{value:{controller:{},register:async()=>reg,addEventListener:(t,f)=>{listeners[t]=f;}}});
  a.S.dirty=1;a.swKur();await Promise.resolve();
  assert.equal(messages.length,0);assert.match(w.document.querySelector('#band-guncel').textContent,/Düzenlemeniz/);
  a.S.dirty=0;ticks.forEach(fn=>fn());
  assert.deepEqual(JSON.parse(JSON.stringify(messages)),[{type:'ACTIVATE_UPDATE'}]);
  assert.match(w.document.querySelector('#band-guncel').textContent,/yükleniyor/);
  a.S.dirty=1;listeners.controllerchange();assert.equal(w.document.querySelector('#band-guncel button').textContent,'Yenile');
 }finally{dom.window.close();}
});

test('inventory park link selects the clicked park and opens its detail route',async()=>{const {dom,w,a}=app();try{w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.document.body.innerHTML='<div id="gate"></div><div id="app"></div>';a.S.veri={parks:[{kisa:'Birinci',ad:'Birinci park'},{kisa:'İkinci',ad:'İkinci park'}],muhasebe:[],meta:{},kurum:{}};a.S.oran={tufe:{degerler:{}},gz:{oranlar:[['2025-01-01',.037]]},gz_kdv:.2};a.hesapla();a.S.page='parklar';w.location.hash='#/parklar';a.kabukKur();a.SAYFA.park=()=>'<h1>'+a.S.park+'</h1>';a.sayfaCiz();w.addEventListener('hashchange',a.yonlendir);await new Promise((resolve,reject)=>{const timeout=w.setTimeout(()=>reject(Error('park navigation did not complete')),1000);w.addEventListener('hashchange',()=>{if(w.location.hash==='#/park?p='+encodeURIComponent('İkinci')){w.clearTimeout(timeout);resolve();}});w.document.querySelectorAll('#page tbody .pk')[1].click();});assert.equal(a.S.park,'İkinci');assert.equal(w.location.hash,'#/park?p='+encodeURIComponent('İkinci'));assert.equal(w.document.querySelector('#page h1').textContent,'İkinci');}finally{dom.window.close();}});

function preparedApp(setup=()=>{}){const x=app(),{w,a}=x;setup(x);w.scrollTo=()=>{};w.TextEncoder=TextEncoder;w.Uint8Array=Uint8Array;Object.defineProperty(w,'crypto',{value:require('node:crypto').webcrypto});w.HTMLElement.prototype.scrollIntoView=()=>{};w.document.body.innerHTML='<div id="gate"></div><div id="app"></div>';a.S.veri={parks:[{kisa:'Test',soz_bas:'2020-01-01',soz_bit:'2045-12-31',taban:'2020-01-01',ihale_b:100000,durum:'Kirada'}],muhasebe:[],meta:{},kurum:{}};a.S.oran={tufe:{degerler:{}},gz:{oranlar:[['2025-01-01',.037]]},gz_kdv:.2};a.S.enc=JSON.stringify(a.S.veri);a.S.page='parklar';a.hesapla();a.kabukKur();w.K.coz=async text=>JSON.parse(text);return x;}
test('year selectors extend to contract end, grow with new parks and keep unexplained future rent empty',()=>{const {dom,w,a}=preparedApp();try{assert.equal(a.planYillari().at(-1),2045);assert.equal(a.planYillari()[0],2020);const plan=a.planAl(2045).Test;assert.equal(plan.kod,'yilbasi');assert.equal(plan.kira,undefined);a.S.page='tahakkuk';w.document.querySelector('#page').innerHTML=a.SAYFA.tahakkuk();a.AFTER.tahakkuk();const year=w.document.querySelector('#tYear');assert.equal(year.lastElementChild.value,'2045');year.value='2045';year.dispatchEvent(new w.Event('change'));assert.equal(a.S.tY,2045);assert.match(w.document.querySelector('#page').textContent,/Yılbaşı bekleniyor/);a.S.veri.parks.push({kisa:'Uzayan',soz_bas:'2026-01-01',soz_bit:'2050-12-31'});a.hesapla();assert.equal(a.planYillari().at(-1),2050);}finally{dom.window.close();}});
test('manual refresh downloads records and rates from one immutable revision and clears old document caches',async()=>{const {dom,w,a}=preparedApp();try{const fresh=JSON.parse(a.S.enc);fresh.parks.push({kisa:'Yeni kaynak'});const rates=JSON.parse(JSON.stringify(a.S.oran));rates.tufe.degerler={'2026':[.1]};const urls=[];w.fetch=async(u,o)=>{urls.push([u,o.cache]);return{ok:true,json:async()=>[{sha:'revision-two'}],text:async()=>JSON.stringify(u.includes('oranlar.json')?rates:fresh)};};a.S.gyp={old:true};a.S.ekB={old:true};assert.equal(await a.yenile(),true);assert.equal(a.S.veri.parks.length,2);assert.equal(a.S.dataRef,'revision-two');assert.equal(a.S.gyp,null);assert.equal(a.S.ekB,null);assert.ok(a.S.lastRefresh);assert.ok(urls.slice(1).every(([u,c])=>u.includes('ref=revision-two')&&c==='no-store'));assert.equal(a.S.tufe['2026'][0],.1);}finally{dom.window.close();}});
test('failed and offline refresh preserve current records without a success message',async()=>{const {dom,w,a}=preparedApp();try{const old=a.S.veri;w.fetch=async()=>({ok:false});assert.equal(await a.yenile(),false);assert.equal(a.S.veri,old);assert.match(w.document.querySelector('#toast').textContent,/Yeni veri alınamadı/);Object.defineProperty(w.navigator,'onLine',{value:false});w.fetch=()=>{throw Error('must not request offline');};assert.equal(await a.yenile(),false);assert.equal(a.S.veri,old);}finally{dom.window.close();}});
test('edits started during manual download prevent replacing the local draft',async()=>{const {dom,w,a}=preparedApp();try{const old=a.S.veri;w.fetch=async u=>{if(u.includes('/commits?'))return{ok:true,json:async()=>[{sha:'r2'}]};return{ok:true,text:async()=>{a.S.dirty=1;return JSON.stringify(u.includes('oranlar.json')?a.S.oran:old);}};};assert.equal(await a.yenile(),false);assert.equal(a.S.veri,old);assert.equal(a.S.dirty,1);assert.match(w.document.querySelector('#toast').textContent,/taslağınız korundu/);}finally{dom.window.close();}});
test('malformed remote records cannot replace the current application state',async()=>{const {dom,w,a}=preparedApp();try{const old=a.S.veri;w.fetch=async u=>({ok:true,json:async()=>[{sha:'bad'}],text:async()=>JSON.stringify(u.includes('oranlar.json')?a.S.oran:{parks:null})});assert.equal(await a.yenile(),false);assert.equal(a.S.veri,old);assert.equal(a.S.refreshing,false);}finally{dom.window.close();}});
test('a rate-only background revision is applied and calculations are rebuilt without changing records',async()=>{const {dom,w,a}=preparedApp();try{let opts;w.OPSync={create:o=>{opts=o;return{check:async()=>{},invalidate:()=>{}};}};a.senkronKur();const old=a.S.veri, rates=JSON.parse(JSON.stringify(a.S.oran));rates.tufe.degerler={'2026':[.22]};opts.apply({text:a.S.enc,veri:old,oran:rates,sha:'blob',ref:'rate-update'});assert.equal(a.S.veri,old);assert.equal(a.S.tufe['2026'][0],.22);assert.equal(a.S.dataRef,'rate-update');assert.match(w.document.querySelector('#toast').textContent,/Resmî oranlar güncellendi/);}finally{dom.window.close();}});

test('future year stays blank even with supplied rates until January and then recomputes from a dated annual baseline',()=>{const {dom,a}=preparedApp();try{assert.equal(a.planAl(2045).Test.kira,undefined);for(let y=2019;y<=2045;y++)a.S.oran.tufe.degerler[y]=Array(12).fill(.1);a.hesapla();assert.equal(a.planAl(2045).Test.kira,undefined);a.S.rapor='2045-01-04';a.S.pBy.Test.muh_kira=100000;a.S.pBy.Test.muh_kira_yil=2026;a.S.plan={};let cents=10000000n;for(let n=0;n<19;n++)cents=(cents*110n+50n)/100n;assert.equal(a.planAl(2045).Test.kira,Number(cents)/100);}finally{dom.window.close();}});


test('primary modules keep the Sor launcher outside navigation and detail routes reachable',()=>{const {dom,w,a}=preparedApp();try{const links=[...w.document.querySelectorAll('.nav>a')];assert.deepEqual(links.map(x=>x.querySelector('span').textContent),['Genel Durum','Harita','Orman Parkları','Muhasebe','Mevzuat ve Formlar']);assert.ok(w.document.querySelector('#sohbetAc'));assert.equal(a.anaModul('sor').id,'sor');a.S.page='tahakkuk';a.sayfaCiz();assert.equal(w.document.querySelector('.nav a[aria-current]').dataset.p,'muhasebe');assert.match(w.document.querySelector('.module-tabs').textContent,/Alacak ve Tahsilat/);assert.equal(a.anaModul('denetim').id,'parklar');assert.equal(a.anaModul('islem').id,'parklar');assert.equal(a.anaModul('hesap').id,'muhasebe');a.S.park='İkinci';a.sayfaCiz();assert.match(w.document.querySelector('.nav a[data-p=harita]').getAttribute('href'),/p=%C4%B0kinci/);}finally{dom.window.close();}});
test('official ledger has its own route and export, without mutating records',()=>{const {dom,w,a}=preparedApp();try{a.S.veri.defter=[{id:1,tarih:'2026-10-01',park:'Test',konu:'Denetim raporu',aciklama:'Kaynak denetim',belge:'E-123',tutar:null}];const before=JSON.stringify(a.S.veri);a.S.page='defter';a.sayfaCiz();assert.match(w.document.querySelector('#page').textContent,/Kaynak denetim/);assert.equal(a.S.csv.name,'islem_defteri');assert.equal(a.S.csv.rows.length,1);assert.equal(w.document.querySelector('.nav a[aria-current]').dataset.p,'parklar');assert.equal(JSON.stringify(a.S.veri),before);}finally{dom.window.close();}});
function reviewData(park='Test'){return{park,tarih:'2026-10-15',plan_notu:'Eski plan; saha teyidi gerekli',belgeler:[{ad:'Kaynak plan',url:'https://drive.google.com/file/d/source/view',sayfa:'83–85',plan:'4. revize',onay_durumu:'Teyit gerekli'}],eksik:[{konu:'Konum',gerekli:'Koordinatlı tesis çıktısı'}],tesis_cetveli:[{ad:'Büfe',kod:'M1',durum:'Çizimde mevcut',adet:1,alan_m2:20,hmax_m:3.5,sayfa:'84',belge:0}]};}
test('source review rejects mismatched park, invalid measurements, unsafe URLs and missing references',()=>{const {dom,a}=preparedApp();try{assert.throws(()=>a.incelemeDogrula(reviewData('Other'),'Test'),/aynı/);for(const [key,value] of [['alan_m2',-1],['belge',3]]){const j=reviewData();j.tesis_cetveli[0][key]=value;assert.throws(()=>a.incelemeDogrula(j,'Test'));}const j=reviewData();j.belgeler[0].url='javascript:alert(1)';assert.throws(()=>a.incelemeDogrula(j,'Test'),/HTTPS/);j.belgeler[0].url='http://example.test';assert.throws(()=>a.incelemeDogrula(j,'Test'),/HTTPS/);j.belgeler[0].url='https://example.test';j.tarih='2026-02-31';assert.throws(()=>a.incelemeDogrula(j,'Test'),/tarihi/);}finally{dom.window.close();}});
test('source review cannot import geometry or claim field verification; source panel escapes text',()=>{const {dom,w,a}=preparedApp();try{const j=reviewData();j.sinir=[[41,28]];j.tesis_cetveli[0].c=[41,28];j.tesis_cetveli[0].saha='Mevcut';j.tesis_cetveli[0].ad='<img src=x onerror=alert(1)>';const out=a.incelemeDogrula(j,'Test');assert.equal(out.sinir,undefined);assert.equal(out.tesis_cetveli[0].c,undefined);assert.equal(out.tesis_cetveli[0].saha,'Teyit gerekli');assert.equal(out.guven,'İncelemede');a.S.pBy.Test.harita={belge_incelemesi:out};w.document.querySelector('#page').innerHTML=a.kaynakPanel(a.S.pBy.Test);assert.equal(w.document.querySelector('#page img'),null);assert.match(w.document.querySelector('#page').textContent,/haritaya işlenmiş tesis sayısı değildir/);}finally{dom.window.close();}});
test('review editor is role guarded, archives earlier review and preserves financial and spatial data',()=>{const {dom,w,a}=preparedApp();try{a.AKSIYON.kaynakIncele();assert.equal(w.document.querySelector('#krJson'),null);a.S.owner=true;a.S.rol={duzenle:true};a.S.veri.parks[0].harita={sinir:[[[41,28],[41.01,28],[41,28.01],[41,28]]],belge_incelemesi:{tarih:'2026-10-01',plan_notu:'Önceki inceleme'}};const before=JSON.stringify(a.S.veri.parks[0].harita.sinir);a.AKSIYON.kaynakIncele();w.document.querySelector('#krJson').value=JSON.stringify(reviewData());w.document.querySelector('#krCheck').click();assert.equal(w.document.querySelector('#krApply').disabled,false);w.document.querySelector('#krApply').click();const p=a.S.pBy.Test;assert.equal(p.harita.inceleme_gecmisi.length,1);assert.equal(p.harita.inceleme_gecmisi[0].tarih,'2026-10-01');assert.equal(JSON.stringify(p.harita.sinir),before);assert.equal(p.ihale_b,100000);assert.equal(p.harita.belge_incelemesi.tesis_cetveli.length,1);assert.equal(a.S.dirty,1);}finally{dom.window.close();}});
test('accounting respects selected park and an explicit all-records choice',()=>{const {dom,a}=preparedApp();try{const row=(park,yev)=>({park,yev,kaynak:'120',tarih:'2026-10-01',borc:100,alacak:0,aciklama:'Kira',musteri:park});a.S.esl.rows=[row('Test',1),row('Other',2)];a.S.muhAll=false;assert.match(a.SAYFA.muhasebe(),/Yevmiye kayıtları · Test/);assert.equal(a.S.csv.rows.length,1);a.S.muhAll=true;a.SAYFA.muhasebe();assert.equal(a.S.csv.rows.length,2);}finally{dom.window.close();}});

test('map selection updates sidebar park and destination context before opening accounting',()=>{
  const {dom,w,a}=preparedApp();try{
    const second={kisa:'Kayabaşı',ad:'Kayabaşı'};a.S.veri.parks.push(second);a.hesapla();a.parkSecenekleriniYenile();
    a.S.page='harita';a.S.hP='Test';a.S.gyp={parklar:{Test:{f:[],kaynak:[],planlar:[]},'Kayabaşı':{f:[],kaynak:[],planlar:[]}}};
    a.S.hF={q:'',tur:'',d:{M:1,P:1,Y:1,B:1},pk:{},kapali:{},arsiv:0};
    w.history.replaceState(null,'','#/harita?p=Test');w.document.querySelector('#page').innerHTML=a.SAYFA.harita();
    a.hParkSec('Kayabaşı',false);
    assert.equal(w.document.querySelector('#sSel').value,'Kayabaşı');
    const link=w.document.querySelector('.nav a[data-p=muhasebe]');
    assert.equal(new URL(link.href).hash,'#/muhasebe?p=Kayaba%C5%9F%C4%B1');
    w.history.replaceState(null,'',link.href);a.yonlendir();assert.equal(a.S.park,'Kayabaşı');assert.match(w.document.querySelector('#page').textContent,/Yevmiye kayıtları · Kayabaşı/);
  }finally{dom.window.close();}
});
test('sidebar park selection replaces old map URL context rather than restoring the previous park',()=>{
  const {dom,w,a}=preparedApp();try{
    a.S.veri.parks.push({kisa:'Kayabaşı'});a.hesapla();a.S.page='harita';
    w.history.replaceState(null,'','#/harita?p=Test');a.parkSec('Kayabaşı');
    assert.equal(new URLSearchParams(w.location.hash.split('?')[1]).get('p'),'Kayabaşı');
    a.SAYFA.harita();assert.equal(a.S.hP,'Kayabaşı');assert.equal(a.S.park,'Kayabaşı');
    a.parkSec('Test','tahakkuk');assert.equal(w.location.hash,'#/tahakkuk?p=Test');
  }finally{dom.window.close();}
});

test('imported point sources open original document and show page without claiming current field state',()=>{
 const {dom,w,a,p,g}=app();try{g.f=[{id:'p1',g:'N',c:[41,28],t:'Büfe',d:'P',p:'plan',s:'upload',ad:'T1',b:[['Kaynak belge bağlantısı','https://drive.google.com/file/d/source/view'],['Kaynak belge adı','Tarama.pdf'],['Kaynak sayfa / pafta','43']]}];g.kaynak=[{k:'upload',ad:'Import.kml',url:''}];a.gypHazirla(g,p.kisa);const f=g.f[0],before=JSON.stringify(g);w.document.querySelector('#page').innerHTML=a.gypPopup(p,f);assert.equal(w.document.querySelector('.hpb a').href,'https://drive.google.com/file/d/source/view');assert.match(w.document.querySelector('#page').textContent,/Saha teyidi.*ayrı teyit edilmedi/);assert.equal(JSON.stringify(g),before);f.b[0][1]='javascript:alert(1)';assert.equal(a.gypKaynak(g,f).url,'');}finally{dom.window.close();}
});
test('map validation recomputes added points and boundary conflicts instead of displaying stale import totals',()=>{
 const {dom,a,p,g}=app();try{p.harita={sinir:[[[41,28],[41.01,28],[41.01,28.01],[41,28.01],[41,28]]],alan_ha:25};g.kontrol={cizim:0,sinir_disinda:0};g.f=[{id:'out',ad:'T1',g:'N',c:[41.02,28],d:'P',t:'Büfe',p:'plan'}];a.gypHazirla(g,p.kisa);let h=a.hDogrulamaPanel(p,g);assert.match(h,/1 çizim/);assert.match(h,/1 mevcut sınır dışında/);assert.match(a.gypPopup(p,g.f[0]),/mevcut harita sınırının dışında/);g.f[0].c=[41.005,28.005];h=a.hDogrulamaPanel(p,g);assert.match(h,/0 mevcut sınır dışında/);assert.doesNotMatch(a.gypPopup(p,g.f[0]),/mevcut harita sınırının dışında/);}finally{dom.window.close();}
});

test('map picker reopens all parks after a selection, searches Turkish names and supports direct repeated selection',()=>{
 const {dom,w,a,p}=app();try{
  for(const k of ['Kurtyolu','Kayabaşı','Göktürk']){a.S.veri.parks.push({kisa:k});a.S.pBy[k]={kisa:k};a.S.gyp.parklar[k]={f:[],kaynak:[],planlar:[]};}
  w.document.querySelector('#page').innerHTML=a.SAYFA.harita();a.hParkSeciciKur();
  const input=w.document.querySelector('#hPark'),list=w.document.querySelector('#hParkL');
  input.focus();assert.equal(list.querySelectorAll('[role=option]').length,4);
  list.querySelector('[data-k="Kurtyolu"]').click();assert.equal(a.S.hP,'Kurtyolu');assert.equal(input.value,'Kurtyolu');assert.equal(list.hidden,true);
  input.click();assert.equal(list.querySelectorAll('[role=option]').length,4);
  list.querySelector('[data-k="Kayabaşı"]').click();assert.equal(a.S.hP,'Kayabaşı');assert.equal(new URLSearchParams(w.location.hash.split('?')[1]).get('p'),'Kayabaşı');
  input.click();input.value='gokturk';input.dispatchEvent(new w.Event('input'));assert.equal(list.querySelectorAll('[role=option]').length,1);input.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));assert.equal(a.S.hP,'Göktürk');
  input.click();input.value='bulunmayan';input.dispatchEvent(new w.Event('input'));assert.match(list.textContent,/bulunamadı/);input.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(input.value,'Göktürk');assert.equal(a.S.hP,'Göktürk');
  w.document.querySelector('#hParkOpen').click();assert.equal(list.hidden,false);assert.equal(list.querySelectorAll('[role=option]').length,4);input.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));assert.equal(input.getAttribute('aria-activedescendant'),'hParkOption0');input.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));assert.equal(a.S.hP,p.kisa);
 }finally{dom.window.close();}
});
test('uploaded VAR–YOK template retains all nine workflows, 90 items and dispatch notes with exact source cells',()=>{
 const workflows=require('../js/workflows.js');assert.deepEqual(workflows.map(x=>x.items.length),[8,10,12,14,14,11,7,7,7]);assert.equal(workflows.reduce((n,x)=>n+x.items.length,0),90);
 assert.ok(workflows.every(x=>x.source.file==='ORMAN PARKLARI VAR-YOK TABLOLARI(1).xlsx'&&/^[a-f0-9]{64}$/.test(x.source.sha256)&&x.notes.length===1&&x.note_cells.length===1));
 assert.match(workflows[5].notes[0],/1 TAKIM ISLAK İMZALI/);assert.match(workflows[6].notes[0],/2 TAKIM ISLAK İMZALI/);assert.equal(workflows[5].items[0].source_cell,'B4');assert.equal(workflows[5].items.at(-1).source_cell,'B16');
});
test('VAR–YOK control requires evidence, preserves park-specific records and reflects status filters',()=>{
 const {dom,w,a}=preparedApp();try{
  a.S.page='islem';a.S.owner=true;a.S.rol={duzenle:true};a.S.kim='Yetkili';a.sayfaCiz();assert.equal(w.document.querySelectorAll('.checklist-item').length,8);
  a.AKSIYON.islemDuzenle({dataset:{i:'1'}});w.document.querySelector('#ikDurum').value='var';w.document.querySelector('#ikKaydet').click();assert.match(w.document.querySelector('#ikHata').textContent,/kaynak belgeyi/);assert.equal(a.S.veri.parks[0].islem_kontrol,undefined);
  w.document.querySelector('#ikKaynak').value='Resmî yazı E-123, ek 1';w.document.querySelector('#ikKaydet').click();const c=a.S.veri.parks[0].islem_kontrol['workflow-1']['1'];assert.equal(c.durum,'var');assert.match(w.document.querySelector('#page').textContent,/Resmî yazı E-123/);
  a.S.islemEksik=true;a.sayfaCiz();assert.equal(w.document.querySelectorAll('.checklist-item').length,7);
  const other={kisa:'Başka'};assert.equal(a.islemKayit(other,w.OPWorkflows[0],w.OPWorkflows[0].items[0]).durum,'incelenmedi');assert.equal(c.kaynak,'Resmî yazı E-123, ek 1');
 }finally{dom.window.close();}
});

test('live GPS watch updates point and accuracy, stops cleanly and ignores callbacks after leaving map',()=>{
 const {dom,w,a}=app();try{
  w.document.querySelector('#page').insertAdjacentHTML('afterbegin','<div id="hGps" hidden></div><div class="htools"><a data-t="kon"></a></div>');
  let success,error,cleared=[],views=[];Object.defineProperty(w.navigator,'geolocation',{value:{watchPosition:(ok,err,options)=>{success=ok;error=err;assert.equal(options.enableHighAccuracy,true);return 0;},clearWatch:id=>cleared.push(id)}});
  const layers=[];const layer=()=>{const x={addTo:()=>x,bindTooltip:()=>x,setLatLng:ll=>{x.ll=ll;return x;},setRadius:r=>{x.radius=r;return x;}};layers.push(x);return x;};w.L={circle:layer,circleMarker:layer};const map={getZoom:()=>14,setView:ll=>views.push(ll),panTo:ll=>views.push(ll),removeLayer:()=>{}};a.S._hmap=map;
  a.hKonum();assert.match(w.document.querySelector('#hGps').textContent,/bekleniyor/);success({coords:{latitude:41,longitude:28,accuracy:8},timestamp:Date.now()});assert.equal(layers.length,2);assert.match(w.document.querySelector('#hGps').textContent,/±8 m/);success({coords:{latitude:41.001,longitude:28.001,accuracy:15},timestamp:Date.now()});assert.equal(layers.length,2);assert.deepEqual(Array.from(layers[0].ll),[41.001,28.001]);assert.equal(layers[0].radius,15);
  a.S._hGpsRun.time=Date.now()-60000;a.hGpsDurum(a.S._hGpsRun);assert.match(w.document.querySelector('#hGps').textContent,/Konum eski/);
  a.hKonum();assert.deepEqual(cleared,[0]);assert.equal(a.S._hGpsRun,null);const n=views.length;success({coords:{latitude:42,longitude:29,accuracy:5},timestamp:Date.now()});assert.equal(views.length,n);
  a.hKonum();error({code:1});assert.equal(a.S._hGpsRun,null);assert.match(w.document.querySelector('#hGps').textContent,/Konum izni verilmedi/);
 }finally{dom.window.close();}
});


test('boundary replacement archives old source and cannot inherit stale approval URL or legal scope',()=>{const {dom,a}=app();try{const old=[[[41,28],[41,28.01],[41.01,28],[41,28]]],h={sinir:old,alan_ha:71.63,kaynak:'Old KMZ',kaynak_url:'https://example.test/old',onay:'2010-01-01',sinir_kapsam:'Onaylı hukuki park sınırı',crs:'WGS84',onay_tarihi:'2010-01-01',onay_sayisi:'old-number',koordinat_url:'https://example.test/old-coordinates'};const next={sinir:[[[41,28],[41,28.02],[41.02,28],[41,28]]],alan:77.483,crs:'WGS84'};a.sinirKaydiUygula(h,next,{ad:'2020 plan tasdik sınırı',url:'https://drive.google.com/file/d/plan/view',onay:'2020-04-10',kapsam:'Plan tasdik sınırı (onaylı plan kapsamı)'});assert.equal(h.alt[0].url,'https://example.test/old');assert.equal(h.alt[0].onay,'2010-01-01');assert.equal(h.alt[0].onay_sayisi,'old-number');assert.equal(h.onay_tarihi,'2020-04-10');assert.equal(h.onay_sayisi,'');assert.equal(h.koordinat_url,'');assert.equal(h.kaynak_url,'https://drive.google.com/file/d/plan/view');assert.equal(h.sinir_kapsam,'Plan tasdik sınırı (onaylı plan kapsamı)');a.sinirKaydiUygula(h,next,{ad:'New unverified source'});assert.equal(h.kaynak_url,'');assert.equal(h.onay,'');assert.equal(h.sinir_kapsam,'Teyit gerekli');}finally{dom.window.close();}});


test('Tesis and plan KML preview preserve point, line and polygon with hole; later invalid vertex blocks save',async()=>{
 const {dom,w,a}=app();try{
  const opening=a.AKSIYON.haritaYukle();for(const script of w.document.querySelectorAll('script[src]'))script.onload();await opening;
  const xml='<kml><Document><Folder><name>MEVCUT</name><Placemark><name>Alan</name><Polygon><outerBoundaryIs><LinearRing><coordinates>28.5,41 28.51,41 28.51,41.01 28.5,41.01 28.5,41</coordinates></LinearRing></outerBoundaryIs><innerBoundaryIs><LinearRing><coordinates>28.502,41.002 28.503,41.002 28.503,41.003 28.502,41.003 28.502,41.002</coordinates></LinearRing></innerBoundaryIs></Polygon></Placemark><Placemark><name>Yol</name><LineString><coordinates>28.5,41 28.51,41.01</coordinates></LineString></Placemark><Placemark><name>Nokta</name><Point><coordinates>28.505,41.005</coordinates></Point></Placemark></Folder></Document></kml>';
  let current=xml;Object.defineProperty(w.document.querySelector('#hk_f'),'files',{value:[{name:'test.kml',text:async()=>current}]});
  for(const mode of ['Tesis',w.document.querySelector('#hk_t').options[2].value]){
   w.document.querySelector('#hk_t').value=mode;w.document.querySelector('#hkDen').click();await new Promise(setImmediate);
   assert.match(w.document.querySelector('#hk_on').textContent,/3 çizim okundu \(1 alan, 1 çizgi, 1 nokta\)/);assert.equal(w.document.querySelector('#hkOk').disabled,false);
  }
  current=xml.replace('28.51,41.01</coordinates></LineString>','32,41.01</coordinates></LineString>');w.document.querySelector('#hkDen').click();await new Promise(setImmediate);assert.match(w.document.querySelector('#hk_on').textContent,/1 çizim İstanbul dışına/);assert.equal(w.document.querySelector('#hkOk').disabled,true);
 }finally{dom.window.close();}
});


test('unverified latest plan status does not falsely claim that its documented historical approval was never seen',()=>{const {dom,a,p,g}=app();try{g.planlar=[{id:'plan',ad:'2020 onaylı kaynak plan; güncel son sürüm ayrı teyit',durum:'belirsiz',onay:'10.04.2020 onayı kaynak belgede',tarih:'2020-04-10'}];const f={g:'N',c:[41,28.5],t:'Çeşme',ad:'M15',d:'M',p:'plan',id:'test',s:'source'};g.f=[f];a.gypHazirla(g,p.kisa);const html=a.gypPopup(p,f);assert.match(html,/10.04.2020 onayı kaynak belgede/);assert.match(html,/Onay ve güncel sürüm teyidi gerekli/);assert.doesNotMatch(html,/Onayı belgede görülmedi|Güncel onaylı plan/);}finally{dom.window.close();}});


test('KML round trip preserves all eight declared plan statuses and facility types without changing approval state',()=>{const {dom,a,p,g}=app();try{const statuses=['M','P','O','V','K','Y','A','B'];g.planlar=[{id:'plan',ad:'Kaynak plan',durum:'belirsiz'}];g.f=statuses.map((d,i)=>({id:'feature-'+d,p:'plan',s:'s',g:'N',c:[41,28.5+i*.001],d,t:'Tür '+d,ad:'Kod '+d}));a.gypHazirla(g,p.kisa);const result=a.kmlOzellik(a.kmlUret([p]),p);assert.equal(result.length,8);for(const d of statuses){const f=result.find(x=>x.ad==='Kod '+d);assert.equal(f.d,d);assert.equal(f.t,'Tür '+d);}assert.equal(g.planlar[0].durum,'belirsiz');const unknown=a.kmlOzellik('<kml><Folder><name>MEVCUT</name><Placemark><name>A</name><ExtendedData><Data name="op_status"><value>guncel</value></Data></ExtendedData><Point><coordinates>28.5,41</coordinates></Point></Placemark></Folder></kml>',p)[0];assert.equal(unknown.d,'M');}finally{dom.window.close();}});
test('popup never treats a CAD layer as height or a park-wide inspection as proof of this facility',()=>{const {dom,w,a,p,g}=app();try{const f={id:'y19',p:'plan',g:'N',c:[41,28.5],t:'Çocuk oyun alanı',d:'P',ad:'Y19',b:[['Kaynak katman','ÇOA'],['op_status','P'],['tur','Çocuk oyun alanı']]};a.S.veri.denetim=[{park:p.kisa,tarih:'2026-06-29','Sahada mevcut tesisler':'Çocuk Oyun Alanı','Plana uygunluk':'Genel inceleme'}];g.f=[f];a.gypHazirla(g,p.kisa);w.document.querySelector('#page').innerHTML=a.gypPopup(p,f);const row=[...w.document.querySelectorAll('tr')].find(x=>x.querySelector('th').textContent==='Kat / yükseklik');assert.equal(row.querySelector('td').textContent,'Belgede belirtilmemiş');assert.match(w.document.querySelector('#page').textContent,/Bu çizimdeki tesisle birebir eşleştirilmedi/);assert.match(w.document.querySelector('#page').textContent,/bu tesise özel eşleştirme yapılmadı/);assert.doesNotMatch(w.document.querySelector('#page').textContent,/op_status/);f.b.push(['Plan lejantı hmax (m)','3,5']);w.document.querySelector('#page').innerHTML=a.gypPopup(p,f);assert.equal([...w.document.querySelectorAll('tr')].find(x=>x.querySelector('th').textContent==='Kat / yükseklik').querySelector('td').textContent,'3,5');}finally{dom.window.close();}});
test('source measurement conflicts appear before expandable details and remain escaped',()=>{const {dom,w,a,p,g}=app();try{const f={id:'y19',p:'plan',g:'N',c:[41,28.5],t:'Çocuk oyun alanı',d:'P',ad:'Y19',b:[['Belge karşılaştırma uyarısı','Lejant 125; rapor 90 <img src=x onerror=bad()>']]};g.f=[f];a.gypHazirla(g,p.kisa);w.document.querySelector('#page').innerHTML=a.gypPopup(p,f);assert.match(w.document.querySelector('.hwarn').textContent,/Lejant 125; rapor 90/);assert.equal(w.document.querySelector('.hwarn').closest('details'),null);assert.equal(w.document.querySelector('#page img'),null);}finally{dom.window.close();}});
test('long source review is collapsed with counts while all evidence and editing remain reachable',()=>{const {dom,w,a}=preparedApp();try{a.S.pBy.Test.harita={belge_incelemesi:a.incelemeDogrula(reviewData(),'Test')};w.document.querySelector('#page').innerHTML=a.kaynakPanel(a.S.pBy.Test);const evidence=w.document.querySelector('.review-evidence');assert.equal(evidence.open,false);assert.match(evidence.querySelector('summary').textContent,/1 belge · 1 konu/);assert.match(evidence.textContent,/Eski plan; saha teyidi gerekli/);assert.equal(evidence.querySelectorAll('.hbel a').length,1);assert.equal(w.document.querySelector('[data-a=kaynakIncele]').closest('details'),null);evidence.open=true;assert.match(evidence.textContent,/Koordinatlı tesis çıktısı/);}finally{dom.window.close();}});

test('boundary KML round trip and replacement archive preserve exact inner rings; invalid replacement is atomic',()=>{const {dom,a,p}=app();try{const outer=[[41,28.5],[41,28.51],[41.01,28.51],[41.01,28.5]],hole=[[41.002,28.502],[41.002,28.503],[41.003,28.503],[41.003,28.502]],h={sinir:[outer],sinir_holes:[[hole]],alan_ha:92,kaynak:'Old'};p.harita=h;const before=JSON.stringify(h),xml=a.kmlUret([p]),parts=a.kmlSinir(xml);assert.equal(parts.length,1);assert.deepEqual(JSON.parse(JSON.stringify(parts[0].holes[0].slice(0,-1))),hole);const n={sinir:[outer],sinir_holes:[[hole]],alan:92,crs:'WGS84'};a.sinirKaydiUygula(h,n,{ad:'New'});assert.deepEqual(JSON.parse(JSON.stringify(h.alt[0].sinir_holes)),[[hole]]);assert.match(a.kmlUret([p]),/innerBoundaryIs/);const snapshot=JSON.stringify(h);assert.throws(()=>a.sinirKaydiUygula(h,{...n,sinir_holes:[[[[42,29],[42,29.1],[42.1,29]]]]},{ad:'Invalid'}),/İç halka/);assert.equal(JSON.stringify(h),snapshot);assert.equal(JSON.parse(before).kaynak,'Old');}finally{dom.window.close();}});

test('boundary preview subtracts hole area using real projection and blocks invalid holes',async()=>{const {dom,w,a}=app();try{const opening=a.AKSIYON.haritaYukle();for(const script of w.document.querySelectorAll('script[src]'))script.onload();await opening;w.eval(fs.readFileSync('vendor/proj4.js','utf8'));let xml='<kml><Placemark><Polygon><outerBoundaryIs><LinearRing><coordinates>28.5,41 28.51,41 28.51,41.01 28.5,41.01 28.5,41</coordinates></LinearRing></outerBoundaryIs><innerBoundaryIs><LinearRing><coordinates>28.502,41.002 28.503,41.002 28.503,41.003 28.502,41.003 28.502,41.002</coordinates></LinearRing></innerBoundaryIs></Polygon></Placemark></kml>';Object.defineProperty(w.document.querySelector('#hk_f'),'files',{value:[{name:'boundary.kml',text:async()=>xml}]});w.document.querySelector('#hkDen').click();await new Promise(setImmediate);const net=w.document.querySelector('#hk_on').textContent;assert.match(net,/1 iç halka · net alan/);assert.match(net,/92,53 ha/);assert.equal(w.document.querySelector('#hkOk').disabled,false);xml=xml.replace('28.503,41.003','28.6,41.003');w.document.querySelector('#hkDen').click();await new Promise(setImmediate);assert.equal(w.document.querySelector('#hkOk').disabled,true);assert.match(w.document.querySelector('#hk_on').textContent,/İç halka|kesişiyor/);}finally{dom.window.close();}});
test('proration draft records source, date range and math without creating accounting entries; edits invalidate preview',()=>{const {dom,w,a}=preparedApp();try{a.S.owner=true;a.S.rol={duzenle:true};a.AKSIYON.kistAc({dataset:{k:'Test',y:'2027'}});const set=(id,v)=>{const el=w.document.querySelector('#'+id);el.value=v;el.dispatchEvent(new w.Event('input'));};set('kiBedel','36.600,00');set('kiBas','2028-02-29');set('kiBit','2028-02-29');set('kiKaynak','İmzalı dönem karşılaştırma cetveli');w.document.querySelector('#kiHesap').click();assert.match(w.document.querySelector('#kiSonuc').textContent,/100,00 TL/);assert.equal(w.document.querySelector('#kiSave').disabled,false);set('kiBit','2028-03-01');assert.equal(w.document.querySelector('#kiSave').disabled,true);w.document.querySelector('#kiHesap').click();assert.match(w.document.querySelector('#kiSonuc').textContent,/200,00 TL/);w.document.querySelector('#kiSave').click();assert.equal(a.S.veri.kist_taslaklari[0].tutar,200);assert.equal(a.S.veri.kist_taslaklari[0].kaynak,'İmzalı dönem karşılaştırma cetveli');assert.equal(a.S.veri.muhasebe.length,0);assert.equal(a.S.dirty,1);}finally{dom.window.close();}});
test('Istanbul date rollover recomputes the annual plan without replacing records and waits for active edits',()=>{const {dom,w,a}=preparedApp();try{const data=a.S.veri;data.parks[0].muh_kira=100000;data.parks[0].muh_kira_yil=2026;a.S.oran.tufe.degerler['2026']=Array(11).fill(null).concat(.1);w.history.replaceState({},'','?tarih=2027-01-04#/parklar');a.S.dirty=1;assert.equal(a.takvimKontrol(),false);a.S.dirty=0;a.modal('Açık düzenleme','<input value="taslak">');assert.equal(a.takvimKontrol(),false);a.modalKapat();w.document.activeElement.blur();assert.equal(a.takvimKontrol(),true);assert.equal(a.S.veri,data);assert.equal(a.S.rapor,'2027-01-04');assert.equal(a.planAl(2027).Test.kira,110000);assert.equal(a.takvimKontrol(),false);}finally{dom.window.close();}});

test('legacy import dates remain upload dates in source panels, popups and KML without rewriting records',()=>{
 const {dom,w,a,p,g}=app();try{
  g.planlar=[{id:'Uold',ad:'Eski içe aktarım',tarih:'2026-10-18',onay:'2023-04-14',durum:'belirsiz',k:'Uold',not:'Programdan yüklendi (plan.kml); onay kapsamı teyit edilmeli.'}];
  g.f=[{id:'f1',g:'N',c:[41,28],t:'Büfe',d:'P',p:'Uold',s:'Uold'}];a.gypHazirla(g,p.kisa);const before=JSON.stringify(g);
  w.document.querySelector('#page').innerHTML=a.gypPopup(p,g.f[0])+a.hPlanPanel(p,g);
  const text=w.document.querySelector('#page').textContent;assert.match(text,/Onay tarihi: 14\.04\.2023/);assert.match(text,/Yükleme: 18\.10\.2026/);assert.doesNotMatch(text,/Belge tarihi: 18\.10\.2026/);
  const xml=a.kmlUret([p]);assert.match(xml,/Yükleme: 18\.10\.2026/);assert.doesNotMatch(xml,/<name>Eski içe aktarım \(18\.10\.2026\)/);assert.equal(JSON.stringify(g),before);
  g.planlar[0].onay='';w.document.querySelector('#page').innerHTML=a.gypPopup(p,g.f[0]);assert.match(w.document.querySelector('#page').textContent,/Plan ve onay tarihi teyit gerekli/);
 }finally{dom.window.close();}
});
test('new KML imports keep approval and upload dates separate, retaining original geometry and uncertain approval status',async()=>{
 const {dom,w,a,p,g}=app();try{
  a.BETIK['vendor/leaflet/leaflet.js']=Promise.resolve();a.BETIK['vendor/proj4.js']=Promise.resolve();a.S.veri.meta={};a.S.gypS='1';a.S.gypSHA='a'.repeat(40);a.S.owner=true;a.S.rol={duzenle:true};
  let candidate;w.K.sifrele=async v=>{candidate=v;throw Error('TEST stop before network write');};
  await a.AKSIYON.haritaYukle();const form=w.document;
  form.querySelector('#hk_t').value='Plan tesis katmanı (KML/KMZ – GYP / vaziyet planı)';
  const xml='<kml><Placemark><name>T1</name><Point><coordinates>28.123456789,41.123456789</coordinates></Point></Placemark></kml>';
  Object.defineProperty(form.querySelector('#hk_f'),'files',{value:[{name:'plan.kml',text:async()=>xml}]});
  form.querySelector('#hk_k').value='Kaynak plan';form.querySelector('#hk_onay').value='2023-04-14';
  form.querySelector('#hkDen').click();await new Promise(resolve=>setImmediate(resolve));assert.equal(form.querySelector('#hkOk').disabled,false);
  form.querySelector('#hkOk').click();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(g.f.length,0);const ng=candidate.parklar[p.kisa],pl=ng.planlar.find(x=>x.ad==='Kaynak plan'),ky=ng.kaynak.find(x=>x.k===pl.k);assert.equal(pl.tarih,'');assert.equal(pl.onay,'2023-04-14');assert.match(pl.yukleme_tarihi,/^\d{4}-\d{2}-\d{2}$/);assert.equal(pl.durum,'belirsiz');assert.equal(ky.tarih,'');assert.equal(ky.onay_tarihi,pl.onay);assert.equal(ky.yukleme_tarihi,pl.yukleme_tarihi);assert.equal(ng.f[0].c[0],41.123456789);assert.equal(ng.f[0].c[1],28.123456789);
  a.gypHazirla(ng,p.kisa);form.querySelector('#page').innerHTML=a.hPlanPanel(p,ng);const text=form.querySelector('#page').textContent;assert.match(text,/Onay tarihi: 14\.04\.2023/);assert.match(text,/Yükleme:/);assert.doesNotMatch(text,/Belge tarihi:/);
 }finally{dom.window.close();}
});
test('older KML sources without a plan record cannot turn upload date into document date',()=>{
 const {dom,w,a,p,g}=app();try{
  g.planlar=[];g.kaynak=[{k:'Uold',ad:'Eski aktarım.kml',tarih:'2026-10-18',not:'Yetkili tarafından programdan yüklendi'}];g.f=[{id:'f1',g:'N',c:[41,28],t:'Büfe',d:'P',s:'Uold'}];a.gypHazirla(g,p.kisa);
  assert.equal(g.planlar[0].tarih,'');assert.equal(g.planlar[0].yukleme_tarihi,'2026-10-18');
  w.document.querySelector('#page').innerHTML=a.hPlanPanel(p,g);const text=w.document.querySelector('#page').textContent;assert.match(text,/Yükleme: 18\.10\.2026/);assert.doesNotMatch(text,/(Belge|Kaynak) tarihi: 18\.10\.2026/);
 }finally{dom.window.close();}
});

test('map loading retains exact encrypted blob identity and retries a failed load rather than caching an empty map',async()=>{
 const {dom,w,a}=preparedApp();try{
  const text=JSON.stringify({parklar:{Test:{f:[],kaynak:[],planlar:[]}}});let fail=true,reads=0;
  a.S.gyp=null;w.fetch=async()=>{reads++;if(fail)throw Error('TEST network failure');return{ok:true,text:async()=>text};};
  const failed=await a.gypAl();assert.ok(failed.hata);assert.equal(a.S.gypSHA,null);
  fail=false;const loaded=await a.gypAl();assert.equal(loaded.hata,undefined);assert.ok(loaded.parklar.Test);assert.equal(a.S.gypSHA,require('node:crypto').createHash('sha1').update(Buffer.from('blob '+Buffer.byteLength(text)+'\0'+text)).digest('hex'));assert.ok(reads>=2);
 }finally{dom.window.close();}
});
test('map conflict cannot write, replace cached geometry or archive existing plans',async()=>{
 const {dom,w,a}=preparedApp();try{
  a.S.owner=true;a.S.gyp={parklar:{Test:{f:[],kaynak:[],planlar:[{id:'old',durum:'guncel'}]}}};a.S.gypSHA='a'.repeat(40);const original=a.S.gyp,before=JSON.stringify(original),next=JSON.parse(before);next.parklar.Test.planlar[0].durum='arsiv';
  const calls=[];w.K.sifrele=async v=>JSON.stringify(v);w.fetch=async(u,o)=>{calls.push(o.method||'GET');return{ok:true,json:async()=>({sha:'b'.repeat(40)})};};
  await assert.rejects(a.gypKaydet(a.S.pBy.Test,'Test map',next),/sunucuda değişti/);assert.deepEqual(calls,['GET']);assert.equal(a.S.gyp,original);assert.equal(JSON.stringify(original),before);assert.equal(a.S.gypSHA,'a'.repeat(40));assert.equal(a.S.gypSaving,false);
 }finally{dom.window.close();}
});
test('unavailable map source blocks every save and cannot overwrite existing encrypted data',async()=>{
 const {dom,w,a}=preparedApp();try{
  a.S.owner=true;a.S.gyp={parklar:{},hata:'TEST offline'};a.S.gypSHA='a'.repeat(40);w.fetch=()=>{throw Error('must not write');};w.K.sifrele=()=>{throw Error('must not encrypt empty fallback');};
  await assert.rejects(a.gypKaydet(a.S.pBy.Test,'Test',{}),/kaynağı doğrulanmadan/);assert.equal(a.S.dirty,0);
 }finally{dom.window.close();}
});
test('successful map save writes against the loaded blob and preserves other parks and geometry before updating summary',async()=>{
 const {dom,w,a}=preparedApp();try{
  a.S.owner=true;a.S.rol={duzenle:true};a.S.gyp={parklar:{Test:{f:[],kaynak:[],planlar:[]},Other:{f:[{id:'keep',g:'N',c:[41,28],t:'Büfe',d:'P'}],kaynak:[],planlar:[]}}};a.S.gypSHA='a'.repeat(40);a.S.sha='main-base';
  const next=JSON.parse(JSON.stringify(a.S.gyp));next.parklar.Test.f.push({id:'add',g:'N',c:[41.123456789,28.123456789],t:'Büfe',d:'P'});const bodies=[];
  w.K.sifrele=async v=>JSON.stringify(v);w.K.b64=v=>Buffer.from(v).toString('base64');w.fetch=async(u,o)=>{if(o.method==='PUT'){bodies.push([u,JSON.parse(o.body)]);return{ok:true,json:async()=>({content:{sha:u.includes('/harita.enc')?'c'.repeat(40):'main-after'}})};}return{ok:true,json:async()=>({sha:u.includes('/harita.enc')?'a'.repeat(40):'main-base'})};};
  const ok=await a.gypKaydet(a.S.pBy.Test,'Test map',next);assert.equal(ok,true);assert.equal(bodies.length,2);assert.equal(bodies[0][1].sha,'a'.repeat(40));assert.equal(a.S.gypSHA,'c'.repeat(40));assert.equal(a.S.gyp.parklar.Test.f[0].c[0],41.123456789);assert.equal(a.S.gyp.parklar.Other.f[0].id,'keep');assert.equal(a.S.pBy.Test.harita.gyp,1);assert.equal(a.S.dirty,0);assert.equal(a.S.gypSaving,false);
 }finally{dom.window.close();}
});
test('archive import is explicit and cannot archive the current plan when importing a historical layer',async()=>{
 const {dom,w,a,p,g}=app();try{
  a.BETIK['vendor/leaflet/leaflet.js']=Promise.resolve();a.BETIK['vendor/proj4.js']=Promise.resolve();a.S.veri.meta={};a.S.gypS='1';a.S.gypSHA='a'.repeat(40);a.S.owner=true;a.S.rol={duzenle:true};g.planlar[0].durum='guncel';let candidate;w.K.sifrele=async v=>{candidate=v;throw Error('TEST before write');};
  await a.AKSIYON.haritaYukle();const d=w.document,t=d.querySelector('#hk_t');t.value='Plan tesis katmanı (KML/KMZ – GYP / vaziyet planı)';t.dispatchEvent(new w.Event('change'));assert.equal(d.querySelector('#hkPlanFields').hidden,false);
  d.querySelector('#hk_r').checked=true;d.querySelector('#hk_pd').value='Arşiv — önceki plan';d.querySelector('#hk_pd').dispatchEvent(new w.Event('change'));assert.equal(d.querySelector('#hk_r').disabled,true);assert.equal(d.querySelector('#hk_r').checked,false);
  Object.defineProperty(d.querySelector('#hk_f'),'files',{value:[{name:'old.kml',text:async()=>'<kml><Placemark><name>T1</name><Point><coordinates>28,41</coordinates></Point></Placemark></kml>'}]});d.querySelector('#hk_k').value='Eski plan';d.querySelector('#hkDen').click();await new Promise(r=>setImmediate(r));d.querySelector('#hkOk').click();await new Promise(r=>setImmediate(r));assert.equal(candidate.parklar[p.kisa].planlar[0].durum,'guncel');assert.equal(candidate.parklar[p.kisa].planlar.at(-1).durum,'arsiv');assert.equal(g.planlar.length,1);assert.equal(g.f.length,0);assert.match(d.querySelector('#hk_on').textContent,/Kaydedilemedi/);
 }finally{dom.window.close();}
});
test('access decryption failure and application startup failure have distinct messages',async()=>{
 for(const encryptedOK of [false,true]){const {dom,w,a}=app();try{
  w.document.body.innerHTML='<div id="gate"></div><div id="app"></div>';a.S.veri=null;a.S.oran=null;a.gateGoster('parola');w.document.querySelector('#gpw').value='TEST_ONLY';w.document.querySelector('#gkeep').checked=false;
  w.K.coz=async()=>{if(!encryptedOK)throw Error('TEST authentication');return{parks:[],muhasebe:[]};};await w.document.querySelector('#gform').onsubmit({preventDefault(){}});
  const text=w.document.querySelector('#gate').textContent;if(encryptedOK){assert.match(text,/Erişim doğrulandı ancak uygulama başlatılamadı/);assert.doesNotMatch(text,/Parola yanlış/);}else assert.match(text,/Parola yanlış veya şifreli veri doğrulanamadı/);
 }finally{dom.window.close();}}
});
test('manual refresh and PWA update wait while map save is in progress',async()=>{
 const {dom,w,a}=preparedApp();try{
  a.S.gypSaving=true;w.fetch=()=>{throw Error('must wait for map save');};assert.equal(await a.yenile(),false);assert.match(w.document.querySelector('#toast').textContent,/Devam eden işlem/);
  const sent=[],reg={active:{},waiting:{postMessage:x=>sent.push(x)},update:async()=>{},addEventListener:()=>{}};Object.defineProperty(w.navigator,'serviceWorker',{value:{register:async()=>reg,addEventListener:()=>{}}});a.swKur();await Promise.resolve();assert.match(w.document.querySelector('#band-guncel').textContent,/Düzenlemeniz/);assert.equal(sent.length,0);
 }finally{dom.window.close();}
});
test('server race after map preflight still preserves cached geometry and the expected blob in the write',async()=>{
 const {dom,w,a}=preparedApp();try{
  a.S.owner=true;a.S.gyp={parklar:{Test:{f:[],kaynak:[],planlar:[]}}};a.S.gypSHA='a'.repeat(40);const before=a.S.gyp,next=JSON.parse(JSON.stringify(before));next.parklar.Test.not=['TEST new note'];let payload;
  w.K.sifrele=async v=>JSON.stringify(v);w.K.b64=v=>Buffer.from(v).toString('base64');w.fetch=async(u,o)=>{if(o.method==='PUT'){payload=JSON.parse(o.body);return{ok:false,status:409,json:async()=>({message:'TEST SHA conflict'})};}return{ok:true,json:async()=>({sha:'a'.repeat(40)})};};
  await assert.rejects(a.gypKaydet(a.S.pBy.Test,'TEST map',next),/SHA conflict/);assert.equal(payload.sha,'a'.repeat(40));assert.equal(a.S.gyp,before);assert.equal(a.S.gyp.parklar.Test.not,undefined);assert.equal(a.S.gypSaving,false);
 }finally{dom.window.close();}
});
test('a saved map with failed summary save remains a visible pending summary and is never reported fully saved',async()=>{
 const {dom,w,a}=preparedApp();try{
  a.S.owner=true;a.S.rol={duzenle:true};a.S.gyp={parklar:{Test:{f:[],kaynak:[],planlar:[]}}};a.S.gypSHA='a'.repeat(40);a.S.sha='main-base';const next=JSON.parse(JSON.stringify(a.S.gyp));next.parklar.Test.not=['TEST new note'];
  w.K.sifrele=async v=>JSON.stringify(v);w.K.b64=v=>Buffer.from(v).toString('base64');w.fetch=async(u,o)=>{if(o.method==='PUT')return u.includes('/harita.enc')?{ok:true,json:async()=>({content:{sha:'c'.repeat(40)}})}:{ok:false,status:500,json:async()=>({message:'TEST summary failure'})};return{ok:true,json:async()=>({sha:u.includes('/harita.enc')?'a'.repeat(40):'main-base'})};};
  assert.equal(await a.gypKaydet(a.S.pBy.Test,'TEST map',next),false);assert.equal(a.S.gypSHA,'c'.repeat(40));assert.equal(a.S.gyp.parklar.Test.not[0],'TEST new note');assert.ok(a.S.dirty);assert.match(w.document.querySelector('#toast').textContent,/Kaydedilemedi/);
 }finally{dom.window.close();}
});

function accountingCSV(h='120.99.99.02',debit='100,00',yev='12'){
 const row=Array(19).fill('');row[2]=yev;row[3]='21.10.2026';row[5]=h;row[6]='123';row[7]='Test';row[8]='30.10.2026';row[13]='2026/4 kira';row[14]=debit;row[18]='600';return Array(19).fill('Başlık').join(';')+'\n'+row.join(';');
}
test('pasted accounting import reconciles exact manual duplicate, preserves other account and cannot apply twice',()=>{
 const {dom,w,a}=preparedApp();try{
 a.S.owner=true;a.S.rol={muhasebe:true};const csv=accountingCSV(),r=w.E.csvOku(csv,'120')[0];a.S.veri.muhasebe=[{...r,ek:true},{...r,kaynak:'127',hesap:'127.01.03',borc:7}];a.S.page='muhasebe';a.AKSIYON.csvYukle();
 const d=w.document;d.querySelector('#cv_ad').value='Kaynak 02.csv + 05.csv';d.querySelector('#cv_csv').value=csv;d.querySelector('#cvCheck').click();assert.equal(d.querySelector('#cvOk').disabled,false);assert.match(d.querySelector('#cv_on').textContent,/elle kayıt: 1/);
 const apply=d.querySelector('#cvOk').onclick;apply();apply();assert.equal(a.S.veri.muhasebe.length,2);assert.equal(a.S.veri.muhasebe.filter(x=>x.kaynak==='127').length,1);assert.equal(a.S.veri.meta.dokumler[0].satir,1);assert.equal(a.S.veri.meta.dokumler[0].dokum_tarihi,null);assert.equal(a.S.dirty,1);
 }finally{dom.window.close();}
});
test('accounting preview rejects mixed or duplicated accounts and invalidates after any source edit',()=>{
 const {dom,w,a}=preparedApp();try{
 a.S.owner=true;a.S.rol={muhasebe:true};a.AKSIYON.csvYukle();const d=w.document,put=t=>{d.querySelector('#cv_ad').value='Döküm.csv';d.querySelector('#cv_csv').value=t;d.querySelector('#cvCheck').click();};
 put(accountingCSV());assert.equal(d.querySelector('#cvOk').disabled,false);d.querySelector('#cv_csv').dispatchEvent(new w.Event('input'));assert.equal(d.querySelector('#cvOk').disabled,true);
 put(accountingCSV('127.01.03'));assert.match(d.querySelector('#cv_on').textContent,/uyuşmuyor/);assert.equal(d.querySelector('#cvOk').disabled,true);
 put(accountingCSV()+'\n'+accountingCSV().split('\n')[1]);assert.match(d.querySelector('#cv_on').textContent,/birden fazla/);assert.equal(d.querySelector('#cvOk').disabled,true);
 put(accountingCSV());d.querySelector('#cv_k').value='127';d.querySelector('#cv_k').dispatchEvent(new w.Event('change'));assert.equal(d.querySelector('#cvOk').disabled,true);assert.equal(a.S.veri.muhasebe.length,0);
 }finally{dom.window.close();}
});
test('multiple accounting files keep both 120 subaccounts in one replacement and a source change cancels pending read',async()=>{
 const {dom,w,a}=preparedApp();try{
 a.S.owner=true;a.S.rol={muhasebe:true};w.TextDecoder=TextDecoder;a.AKSIYON.csvYukle();const d=w.document;
 const file=(name,csv)=>({name,arrayBuffer:async()=>new TextEncoder().encode(csv).buffer});
 await d.querySelector('#cv_f').onchange({target:{files:[file('02.csv',accountingCSV()),file('05.csv',accountingCSV('120.99.99.05','20,00'))]}});
 assert.equal(d.querySelector('#cvOk').disabled,false);assert.match(d.querySelector('#cv_on').textContent,/2 satır/);assert.match(d.querySelector('#cv_on').textContent,/120,00/);
 d.querySelector('#cv_k').value='127';d.querySelector('#cv_k').dispatchEvent(new w.Event('change'));assert.equal(d.querySelector('#cvOk').disabled,true);
 let finish;const pending=d.querySelector('#cv_f').onchange({target:{files:[{name:'127.csv',arrayBuffer:()=>new Promise(r=>{finish=r;})}]}});
 d.querySelector('#cv_k').value='120';d.querySelector('#cv_k').dispatchEvent(new w.Event('change'));finish(new TextEncoder().encode(accountingCSV('127.01.03')).buffer);await pending;assert.equal(d.querySelector('#cvOk').disabled,true);
 }finally{dom.window.close();}
});

test('private accounting source package is escaped, downloads exact original bytes and exposes drafts as drafts',async()=>{
 const {dom,w,a}=preparedApp();try{
 w.Blob=Blob;const JSZip=require('../vendor/jszip.min.js'),z=new JSZip(),content=Buffer.from('Source document bytes');z.file('docs/source.docx',content);const bytes=await z.generateAsync({type:'uint8array'});
 a.S.veri.muhasebe_ekleri=[{ad:'Sources.zip',tarih:'2026-10-22',not:'Taslak; muhasebe vadeleri ayrıca esas alınır.',icerik:Buffer.from(bytes).toString('base64'),dosyalar:[{ad:'source.docx',yol:'docs/source.docx',durum:'Yazı taslağı <img src=x>'}]}];
 w.K.ub64=x=>new Uint8Array(Buffer.from(x,'base64'));w.JSZip=JSZip;a.BETIK['vendor/jszip.min.js']=Promise.resolve();const saved=[];w.EK={indir:(blob,name)=>saved.push({blob,name})};
 w.document.querySelector('#page').innerHTML=a.SAYFA.muhasebe();assert.equal(w.document.querySelector('#page img'),null);assert.match(w.document.querySelector('#page').textContent,/Yazı taslağı/);
 await a.AKSIYON.muhEkIndir({dataset:{i:'0'}});assert.equal(saved[0].name,'Sources.zip');assert.deepEqual(Buffer.from(await saved[0].blob.arrayBuffer()),Buffer.from(bytes));
 await a.AKSIYON.muhEkIndir({dataset:{i:'0',n:'0'}});assert.deepEqual(Buffer.from(await saved[1].blob.arrayBuffer()),content);assert.equal(saved[1].name,'source.docx');
 }finally{dom.window.close();}
});

function loginFixture(status=401,permission=false){const x=preparedApp(),{w,a}=x;w.AbortSignal=AbortSignal;const requests=[];w.K.coz=async(text,pw)=>{if(text==='TEST_ADMIN_RECORD'){if(pw!=='TEST_ONLY_ADMIN_PASSWORD')throw Error('wrong');return{token:'TEST_ONLY_TOKEN',kim:'Test yöneticisi'};}return JSON.parse(text);};w.fetch=async(u,o={})=>{requests.push({url:u,method:o.method||'GET',headers:o.headers});if(u.includes('/data/yonetici.enc'))return{ok:true,text:async()=>'TEST_ADMIN_RECORD'};return{ok:status===200,status,headers:{get:()=>null},json:async()=>({permissions:{push:permission},message:status===401?'Bad credentials':''})};};return{...x,requests};}
async function submitAdmin(x){x.a.yoneticiGiris();x.w.document.querySelector('#ypw').value='TEST_ONLY_ADMIN_PASSWORD';await x.w.document.querySelector('#yOk').onclick();}
test('valid admin password opens authenticated draft editing when storage token expired; never claims server save',async()=>{const x=loginFixture(),{dom,w,a,requests}=x;try{await submitAdmin(x);assert.equal(a.S.authAdmin,true);assert.equal(a.S.owner,true);assert.equal(a.S.writeStatus.ok,false);assert.equal(a.S.writeStatus.status,401);assert.equal(a.S.rol.duzenle,true);assert.equal(w.document.querySelector('#modal').classList.contains('on'),false);assert.match(w.document.querySelector('#sessionConnection').textContent,/kayıt bağlantısı kapalı/);assert.equal(w.localStorage.getItem('op_gh'),null);assert.equal(w.sessionStorage.getItem('op_gh'),null);const n=requests.length;a.S.dirty=1;await a.kaydet();assert.equal(requests.length,n);assert.equal(a.S.dirty,1);a.S.page='genel';a.sayfaCiz();assert.match(w.document.querySelector('.write-warning').textContent,/henüz sunucuya kaydedilemez/);assert.match(w.document.querySelector('[role=dialog]').textContent,/henüz sunucuya kaydedilemez/);assert.ok(w.document.querySelector('[data-a=yedekIndir]'));assert.ok(w.document.querySelector('[data-a=kurulum][data-m=yenile]'));}finally{dom.window.close();}});
test('wrong admin password never authenticates, changes roles or checks a private token',async()=>{const {dom,w,a,requests}=loginFixture();try{a.yoneticiGiris();w.document.querySelector('#ypw').value='WRONG_TEST_PASSWORD';await w.document.querySelector('#yOk').onclick();assert.equal(a.S.owner,false);assert.notEqual(a.S.authAdmin,true);assert.equal(requests.length,1);assert.match(w.document.querySelector('#yerr').textContent,/parolası doğrulanamadı/);assert.equal(w.document.querySelector('#yOk').disabled,false);}finally{dom.window.close();}});
test('healthy write credential opens a normal admin session and no persistent storage unless opted in',async()=>{const x=loginFixture(200,true),{dom,w,a}=x;try{w.localStorage.setItem('op_gh','OLDER_TEST_SESSION');await submitAdmin(x);assert.equal(a.S.owner,true);assert.equal(a.S.writeStatus.ok,true);assert.equal(w.localStorage.getItem('op_gh'),null);assert.equal(w.sessionStorage.getItem('op_gh'),'TEST_ONLY_TOKEN');assert.match(w.document.querySelector('#sessionConnection').textContent,/bağlantısı açık/);}finally{dom.window.close();}});
test('network and API-rate failures are distinguished from an incorrect admin password',async()=>{const {dom,w,a}=loginFixture();try{a.S.token='TEST';w.fetch=async()=>{throw Error('network');};assert.equal(await a.yetkiKontrol(true),false);assert.match(a.S.writeStatus.reason,/ulaşılamadı/);assert.equal(a.S.owner,false);w.fetch=async()=>({ok:false,status:403,headers:{get:()=> '0'},json:async()=>({message:'rate limit exceeded'})});await a.yetkiKontrol(true);assert.match(a.S.writeStatus.reason,/istek sınırı/);assert.equal(a.S.owner,false);}finally{dom.window.close();}});
test('invalid cached credentials do not poison public revision refresh and blocked writes never reach network',async()=>{const {dom,w,a}=loginFixture();try{a.S.token='EXPIRED_TEST';a.S.authAdmin=true;a.S.writeStatus={ok:false};w.fetch=async(u,o)=>{assert.equal(o.headers.Authorization,undefined);return{ok:true,json:async()=>[{sha:'fresh-public-revision'}]};};assert.equal(await a.kaynakSurumu(),'fresh-public-revision');await assert.rejects(a.gh('/contents/test',{method:'PUT',body:'{}'}),/kayıt bağlantısı kapalı/);}finally{dom.window.close();}});
test('closing admin dialog during its request cannot authenticate later or corrupt another dialog',async()=>{const {dom,w,a}=loginFixture();try{let resolve;w.fetch=()=>new Promise(r=>{resolve=r;});a.yoneticiGiris();w.document.querySelector('#ypw').value='TEST_ONLY_ADMIN_PASSWORD';const pending=w.document.querySelector('#yOk').onclick();a.modal('Başka pencere','Yeni içerik');resolve({ok:true,text:async()=>'TEST_ADMIN_RECORD'});await pending;assert.notEqual(a.S.authAdmin,true);assert.equal(a.S.owner,false);assert.equal(w.document.querySelector('[role=dialog]').getAttribute('aria-label'),'Başka pencere');}finally{dom.window.close();}});
test('overview keeps every calendar row available behind a disclosure and limits the initial task list',()=>{const {dom,w,a}=preparedApp();try{const before=JSON.stringify(a.S.veri);w.document.querySelector('#page').innerHTML=a.SAYFA.genel();assert.equal(w.document.querySelectorAll('#page h1').length,1);assert.ok(w.document.querySelector('.overview-calendar'));assert.equal(w.document.querySelector('.overview-calendar').open,false);assert.match(w.document.querySelector('.overview-calendar').textContent,/Test/);assert.ok(w.document.querySelector('.freshness'));assert.match(w.document.querySelector('.freshness').textContent,/bugüne ait olduğu anlamına gelmez/);assert.equal(w.document.querySelector('.tiles'),null);assert.equal(JSON.stringify(a.S.veri),before);}finally{dom.window.close();}});

async function renewalFixture({verifyStatus=200,writeStatus=200,authenticated=true}={}){const x=preparedApp(),{w,a}=x,K=require('../js/kasa.js');w.AbortSignal=AbortSignal;w.TextDecoder=TextDecoder;w.K=K;const password='TEST_ONLY_EXISTING_PASSWORD',token='ghp_'+('TESTONLY'.repeat(4)),record={token:'OLD_TEST_ONLY',kim:'Original test administrator',dirKey:'KEEP_TEST_DIRECTORY_KEY',extra:{preserve:true},t:'2020-01-01'};const cipher=await K.sifrele(record,password),requests=[];a.S.owner=authenticated;a.S.authAdmin=authenticated;a.S.yPw=authenticated?password:null;a.S.token='OLD_TEST_ONLY';a.S.writeStatus={ok:false,status:401,reason:'Old test token expired'};a.S.rol=authenticated?{duzenle:true,muhasebe:true,yonetim:true}:{};w.fetch=async(u,o={})=>{requests.push({url:u,...o});if(u.includes('data/yonetici.enc')){if(o.method==='PUT')return{ok:writeStatus===200,status:writeStatus,json:async()=>({content:{sha:'b'.repeat(40)}})};return{ok:true,status:200,json:async()=>({sha:'a'.repeat(40),encoding:'base64',content:Buffer.from(cipher).toString('base64')})};}if(u.includes('data/kullanicilar.enc'))return{ok:false,status:404};return{ok:verifyStatus===200,status:verifyStatus,headers:{get:()=>null},json:async()=>({permissions:{push:verifyStatus===200}})};};return{...x,K,password,token,record,requests};}
function openRenewal(x){x.a.kurulum('yenile');x.w.document.querySelector('#rn_token').value=x.token;return x.w.document.querySelector('#rn_submit');}
test('renewal preserves the existing password, directory key, identity and unrelated vault fields',async()=>{const x=await renewalFixture(),{dom,w,a,K,password,record,requests}=x;try{const financial=JSON.stringify(a.S.veri),button=openRenewal(x);assert.equal(w.document.querySelector('#rn_password'),null);assert.equal(w.document.querySelector('#ku_p1'),null);assert.equal(w.document.querySelector('#ku_kim'),null);assert.match(w.document.querySelector('[role=dialog]').textContent,/parolanız aynı kalacak/);await button.onclick();const writes=requests.filter(r=>r.method==='PUT');assert.equal(writes.length,1);const payload=JSON.parse(writes[0].body);assert.equal(payload.sha,'a'.repeat(40));assert.equal(payload.branch,'main');const encrypted=Buffer.from(payload.content,'base64').toString();assert.doesNotMatch(encrypted,/KEEP_TEST_DIRECTORY_KEY/);const next=await K.coz(encrypted,password);assert.equal(next.token,x.token);assert.equal(next.dirKey,record.dirKey);assert.equal(next.kim,record.kim);assert.deepEqual(next.extra,record.extra);assert.equal(a.S.yPw,password);assert.equal(a.S.dirKey,record.dirKey);assert.equal(a.S.writeStatus.ok,true);assert.equal(a.S.token,x.token);assert.equal(JSON.stringify(a.S.veri),financial);assert.equal(w.localStorage.getItem('op_gh'),null);}finally{dom.window.close();}});
test('renewal without authenticated password asks only for existing password and rejects wrong one without writing',async()=>{const x=await renewalFixture({authenticated:false}),{dom,w,a,requests}=x;try{const button=openRenewal(x);assert.ok(w.document.querySelector('#rn_password'));assert.equal(w.document.querySelector('#ku_p2'),null);w.document.querySelector('#rn_password').value='WRONG_TEST_PASSWORD';await button.onclick();assert.match(w.document.querySelector('#rn_error').textContent,/Mevcut yönetici parolası doğrulanamadı/);assert.equal(requests.filter(r=>r.method==='PUT').length,0);assert.equal(a.S.owner,false);assert.equal(a.S.token,'OLD_TEST_ONLY');assert.equal(a.S.writeStatus.status,401);}finally{dom.window.close();}});
test('bad candidate token leaves the authenticated session and previous connection state intact',async()=>{const x=await renewalFixture({verifyStatus:401}),{dom,w,a,requests}=x;try{const button=openRenewal(x);await button.onclick();assert.equal(a.S.owner,true);assert.equal(a.S.token,'OLD_TEST_ONLY');assert.equal(a.S.writeStatus.reason,'Old test token expired');assert.equal(requests.filter(r=>r.method==='PUT').length,0);assert.equal(requests.some(r=>r.url.includes('/contents/')),false);assert.equal(button.disabled,false);}finally{dom.window.close();}});
test('concurrent vault change rejects replacement without clearing admin session or losing draft',async()=>{const x=await renewalFixture({writeStatus:409}),{dom,w,a}=x;try{a.S.dirty=2;const button=openRenewal(x);await button.onclick();assert.match(w.document.querySelector('#rn_error').textContent,/Üzerine yazılmadı/);assert.equal(a.S.token,'OLD_TEST_ONLY');assert.equal(a.S.authAdmin,true);assert.equal(a.S.owner,true);assert.equal(a.S.dirty,2);assert.equal(a.S.writeStatus.ok,false);assert.equal(a.S.yPw,x.password);}finally{dom.window.close();}});
test('closing renewal while candidate is checked prevents vault read and update',async()=>{const x=await renewalFixture(),{dom,w,a}=x;try{let resolve;w.fetch=()=>new Promise(r=>resolve=r);const button=openRenewal(x),pending=button.onclick();a.modal('Other test dialog','No credentials');resolve({ok:true,status:200,json:async()=>({permissions:{push:true}})});await pending;assert.equal(a.S.token,'OLD_TEST_ONLY');assert.equal(a.S.writeStatus.ok,false);assert.equal(w.document.querySelector('[role=dialog]').getAttribute('aria-label'),'Other test dialog');}finally{dom.window.close();}});
test('key verifier is pure and does not grant permissions before encrypted vault update',async()=>{const {dom,w,a}=preparedApp();try{w.AbortSignal=AbortSignal;a.S.token='ORIGINAL_TEST';a.S.owner=false;a.S.writeStatus={ok:false};w.fetch=async()=>({ok:true,status:200,json:async()=>({permissions:{push:true}})});const r=await a.yazmaAnahtariniDenetle('CANDIDATE_TEST');assert.equal(r.ok,true);assert.equal(a.S.owner,false);assert.equal(a.S.token,'ORIGINAL_TEST');assert.equal(a.S.writeStatus.ok,false);}finally{dom.window.close();}});

test('token creation link stays within the observed GitHub 365-day account limit',()=>{const {dom,a}=preparedApp();try{const u=new URL(a.TOKEN_URL);assert.equal(u.origin,'https://github.com');assert.equal(u.pathname,'/settings/personal-access-tokens/new');assert.equal(u.searchParams.get('expires_in'),'365');assert.equal(u.searchParams.get('contents'),'write');assert.equal(u.searchParams.get('target_name'),'suleymanozyurt');}finally{dom.window.close();}});

test('light appearance replaces saved dark and automatic themes even when storage is unavailable',()=>{
 const html=fs.readFileSync('index.html','utf8');
 const script=html.match(/<script>(document.documentElement.setAttribute[^<]+)<\/script>/)[1];
 for(const mode of ['koyu','oto','acik']){const dom=new JSDOM('<html data-tema="koyu"><body></body></html>',{url:'https://example.test/',runScripts:'outside-only'});try{dom.window.localStorage.setItem('op_tema',mode);dom.window.eval(script);assert.equal(dom.window.document.documentElement.dataset.tema,'acik');assert.equal(dom.window.localStorage.getItem('op_tema'),'acik');}finally{dom.window.close();}}
 const dom=new JSDOM('<html data-tema="koyu"></html>',{runScripts:'outside-only'});try{dom.window.eval(script);assert.equal(dom.window.document.documentElement.dataset.tema,'acik');}finally{dom.window.close();}
 const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest'));assert.equal(manifest.theme_color,'#F5F7FA');assert.equal(manifest.background_color,'#F5F7FA');
});
test('legacy appearance actions cannot reactivate dark mode',()=>{const {dom,w,a}=preparedApp();try{a.SAYFA.parklar=()=>'<h1>Park envanteri</h1>';a.AKSIYON.tema({dataset:{v:'koyu'}});assert.equal(w.document.documentElement.dataset.tema,'acik');assert.equal(w.localStorage.getItem('op_tema'),'acik');assert.match(w.document.querySelector('#page').textContent,/Park envanteri/);}finally{dom.window.close();}});
test('year-start print separates work draft from statutory contract-month index and does not create debt',()=>{const {dom,w,a}=preparedApp();try{a.S.tY=2027;a.planAl(2027);const before=JSON.stringify(a.S.veri);a.AKSIYON.tTalimat();const text=w.document.querySelector('[role=dialog]').textContent;assert.match(text,/karşılaştırma taslağı/);assert.match(text,/sözleşme ayındaki on iki aylık/);assert.match(text,/tek başına resmî tahakkuk talimatı değildir/);assert.doesNotMatch(text,/Md\. 31–33 uyarınca hesaplanan/);assert.equal(JSON.stringify(a.S.veri),before);a.S.tY=2026;a.planAl(2026);a.AKSIYON.tTalimat();assert.match(w.document.querySelector('[role=dialog]').textContent,/ilgili sözleşme esasları ayrıca kontrol/);}finally{dom.window.close();}});

function inspectionFixture(x){const {w,a}=x;a.inspectionRender=a.AFTER.form;a.AFTER.form=()=>{};w.eval(fs.readFileSync('js/ekler.js','utf8'));a.S.ekB={rapor10:{Test:{cells:[]}},sheets:{'Ek-10':{r1:1,c1:1,rows:Array.from({length:49},()=>({px:20,h:15})),cols:Array.from({length:5},()=>({px:90,w:12})),styles:[{}],cells:[{r:6,c:0,t:'2026 YILI DENETİM RAPORU'},{r:16,c:3,slot:1,lab:'2026 Yılı İşletme Bedeli'},{r:17,c:3,slot:1,lab:'İşletme Bedeli Ödeme Dönemleri'},{r:23,c:3,slot:1,lab:'Sahada Mevcut Tesisler'},{r:37,c:3,slot:1,lab:'Genel Kanaat'},{r:42,c:0,t:'Adı Soyadı'}]}}};a.S.owner=true;a.S.rol={duzenle:true};a.S.pw='TESTONLY-password';a.S.page='form';a.S.form={ek:'Ek-10',duzenle:false};a.S.veri.denetim=[{park:'Test',tarih:'2026-06-29',ozet:'Eski imzalı bulgu'}];a.S.page='form';a.sayfaCiz();return x;}
test('new inspection validates date and period, preserves previous reports and separates repeated visits',async()=>{const {dom,w,a}=inspectionFixture(preparedApp());try{const original=JSON.stringify(a.S.veri.denetim);await a.AKSIYON.denYeni();w.document.querySelector('#denTarih').value='2026-06-29';w.document.querySelector('#denDonem').value='2. dönem (Temmuz–Aralık)';w.document.querySelector('#denOlustur').click();assert.match(w.document.querySelector('#denError').textContent,/dönem/);assert.equal(a.S.veri.denetim_raporlari,undefined);w.document.querySelector('#denTarih').value='2026-11-06';w.document.querySelector('#denOlustur').click();const first=a.denAktif();assert.equal(first.donem,2);assert.match(first.degerler.A7.v,/2026 YILI 2/);assert.equal(first.degerler.D24.v,'');a.ekYaz('D38','Yeni saha bulgusu');assert.equal(a.elDeger('Test','Ek-10').D38,'Yeni saha bulgusu');const finance=first.degerler.D17.v;a.ekYaz('D17','1 TL');assert.equal(first.hucreler.D17,undefined);assert.equal(first.degerler.D17.v,finance);await a.AKSIYON.denYeni();w.document.querySelector('#denOlustur').click();const second=a.denAktif();assert.notEqual(first.id,second.id);assert.equal(second.hucreler.D38,undefined);assert.equal(first.hucreler.D38,'Yeni saha bulgusu');assert.equal(JSON.stringify(a.S.veri.denetim),original);a.AKSIYON.denAc({dataset:{id:first.id}});assert.equal(a.denAktif().id,first.id);a.S.park='Other';assert.equal(a.denAktif(),null);}finally{dom.window.close();}});
test('inspection local backup is encrypted, recoverable and does not replace newer server records',async()=>{const {dom,w,a}=inspectionFixture(preparedApp());try{w.K=require('../js/kasa.js');await a.AKSIYON.denYeni();w.document.querySelector('#denOlustur').click();a.ekYaz('D38','TEST ONLY private observation');await a.denYerelKaydet();const saved=w.localStorage.getItem('op_den_taslak');assert.ok(saved);assert.equal(saved.includes('private observation'),false);const first=JSON.parse(JSON.stringify(a.S.veri.denetim_raporlari));a.S.veri.denetim_raporlari=[];await a.AKSIYON.denYerelKurtar();assert.equal(a.S.veri.denetim_raporlari[0].hucreler.D38,'TEST ONLY private observation');a.S.veri.denetim_raporlari[0].guncellendi='2099-01-01T00:00:00Z';a.S.veri.denetim_raporlari[0].hucreler.D38='newer server';await a.AKSIYON.denYerelKurtar();assert.equal(a.S.veri.denetim_raporlari[0].hucreler.D38,'newer server');Object.defineProperty(w,'localStorage',{value:{setItem(){throw Error('storage blocked')},getItem(){return null}}});assert.equal(await a.denYerelKaydet(),false);assert.match(a.S.denYerelDurum,/saklanamadı/);}finally{dom.window.close();}});
test('inspection financial refresh preserves field findings and does not claim unobserved rent as zero',async()=>{const {dom,w,a}=inspectionFixture(preparedApp());try{await a.AKSIYON.denYeni();w.document.querySelector('#denOlustur').click();const d=a.denAktif();a.ekYaz('D38','Sahada ayrı bulgu');assert.match(d.degerler.D17.v,/teyit gerekli/);assert.match(d.degerler.D18.v,/teyit gerekli/);a.S.plan[2026].Test={muhasebede:true,muhKira:123456,kira:100000,kod:'fark',vadeler:[]};a.AKSIYON.denMali();assert.equal(d.hucreler.D38,'Sahada ayrı bulgu');assert.equal(d.mali.kira,123456);assert.match(d.degerler.D17.v,/123.456/);assert.match(d.mali.uyari,/farklı/);}finally{dom.window.close();}});
test('signed archive cannot be edited through form actions or cell persistence',()=>{const {dom,a}=inspectionFixture(preparedApp());try{a.S.form={ek:'R10',duzenle:false};a.AKSIYON.fDuzenle();assert.equal(a.S.form.duzenle,false);a.ekYaz('D38','must not overwrite');assert.equal(a.S.veri.ekler.Test,undefined);}finally{dom.window.close();}});
test('inspection form renders locked financial cells and Excel preserves findings and source provenance',async()=>{const {dom,w,a}=inspectionFixture(preparedApp());try{w.Blob=Blob;await a.AKSIYON.denYeni();w.document.querySelector('#denOlustur').click();a.ekYaz('D38','TEST inspection finding');await a.inspectionRender();assert.equal(w.document.querySelector('#ekAlan td[data-ad="D17"]'),null);assert.ok(w.document.querySelector('#ekAlan td[data-ad="D38"][contenteditable=true]'));assert.match(w.document.querySelector('.den-source-print').textContent,/elektronik imza/);w.EK.js=async src=>{assert.equal(src,'vendor/exceljs.min.js');w.eval(fs.readFileSync(src,'utf8'));};const blob=await w.EK.excel('Ek-10',a.S.fV.m,a.S.fV.V,'Ek-10 test'),zip=await require('../vendor/jszip.min.js').loadAsync(await blob.arrayBuffer()),strings=await zip.file('xl/sharedStrings.xml').async('string'),workbook=await zip.file('xl/workbook.xml').async('string');assert.match(strings,/TEST inspection finding/);assert.match(strings,/Muhasebe tahakkuku teyit gerekli/);assert.match(strings,/Bu çıktı elektronik imza/);assert.match(workbook,/Kaynak bilgisi/);}finally{dom.window.close();}});


test('access history is absent for viewer and editor, available only to management, and has explicit device scope',async()=>{const {dom,w,a}=app();try{assert.equal(a.erisimPanel(),'');a.S.owner=true;a.S.rol={duzenle:true,muhasebe:true};assert.equal(a.erisimPanel(),'');let requests=0;w.fetch=async()=>{requests++;throw Error('unexpected')};await a.AKSIYON.girisGecmisi();assert.equal(requests,0);a.S.rol.yonetim=true;assert.match(a.erisimPanel(),/Bu cihaz/);assert.match(a.erisimPanel(),/merkezî kayıt hizmeti henüz bağlı değildir/);}finally{dom.window.close();}});

test('administrator password update preserves directory and private access-history keys',async()=>{const {dom,w,a}=app();try{
 a.S.owner=true;a.S.rol={yonetim:true};a.S.yPw='old-test-password';a.S.pw='viewer-test';a.S.token='TEST-TOKEN';a.S.kim='Test yönetici';
 const prior={token:'TEST-TOKEN',kim:'Test yönetici',dirKey:'DIRECTORY-TEST',giris:{kid:'test',privateKey:{test:'PRIVATE-TEST'}}};let saved;
 w.TextEncoder=TextEncoder;Object.assign(w.K,{coz:async(_text,pw)=>{assert.equal(pw,'old-test-password');return prior;},sifrele:async(value,pw)=>{saved=value;assert.equal(pw,'new-test-password');return 'ENCRYPTED-TEST';},b64:s=>Buffer.from(s).toString('base64')});
 w.fetch=async(_url,opt={})=>({ok:true,status:200,text:async()=> 'ORIGINAL-ENCRYPTED-TEST',json:async()=>opt.method==='PUT'?{content:{sha:'saved'}}:{sha:'before'},headers:{get:()=>null}});
 a.AKSIYON.yPwDegis();w.document.querySelector('#yp1').value='new-test-password';w.document.querySelector('#yp2').value='new-test-password';await w.document.querySelector('#ypOk').onclick();
 assert.equal(saved.dirKey,'DIRECTORY-TEST');assert.equal(saved.giris.privateKey.test,'PRIVATE-TEST');assert.equal(saved.token,'TEST-TOKEN');assert.equal(a.S.yPw,'new-test-password');
 }finally{dom.window.close();}});

test('Drive review import refuses unknown accounting sources, preserves newer reviews and is idempotent',()=>{
 const {dom,a,p}=app();try{
  const hash='a'.repeat(64);a.S.veri.meta={muhasebe_aktarim:{dosyalar:[{sha256:hash}]}};
  p.harita={belge_incelemesi:{tarih:'2026-11-12'}};
  const review={park:p.kisa,tarih:'2026-11-11',plan_notu:'Kaynak incelemesi',belgeler:[{ad:'Plan',url:'https://drive.google.com/file/d/example/view',sayfa:'1',plan:'Plan',onay_durumu:'Teyit gerekli',not:''}],eksik:[],tesis_cetveli:[]};
  const packet={v:1,id:'test-source-review',tarih:'2026-11-11',kaynaklar:[{tur:'muhasebe',ad:'Döküm.xlsx',url:'https://drive.google.com/file/d/example/view',sha256:hash,sonuc:'Özet eşleşti'}],incelemeler:[review]};
  const before=JSON.stringify(a.S.veri),next=a.driveKaydiHazirla(packet);assert.equal(JSON.stringify(a.S.veri),before);assert.equal(next.changes.length,0);assert.deepEqual([...next.skipped],[p.kisa]);
  packet.kaynaklar[0].sha256='b'.repeat(64);assert.throws(()=>a.driveKaydiHazirla(packet),/eşleşmiyor/);packet.kaynaklar[0].sha256=hash;
  a.S.veri.meta.drive_aktarimlari=[packet.id];assert.throws(()=>a.driveKaydiHazirla(packet),/daha önce aktarıldı/);
 }finally{dom.window.close();}
});
test('Drive review preview invalidates on editing and applying changes only provenance, never accounting or geometry',()=>{
 const {dom,w,a,p}=app();try{
  const hash='a'.repeat(64);a.S.veri.meta={muhasebe_aktarim:{dosyalar:[{sha256:hash}]}};a.S.veri.muhasebe=[{borc:123}];p.harita={sinir:[[[41,28],[41.1,28],[41,28.1]]],belge_incelemesi:{tarih:'2026-10-01'}};
  a.S.owner=true;a.S.rol={yonetim:true};const packet={v:1,id:'source-review-ui',tarih:'2026-11-11',kaynaklar:[{tur:'muhasebe',ad:'Döküm.xlsx',url:'https://drive.google.com/file/d/example/view',sha256:hash,sonuc:'Özet eşleşti'}],incelemeler:[{park:p.kisa,tarih:'2026-11-11',plan_notu:'Datum teyidi gerekli',belgeler:[{ad:'Plan',url:'https://drive.google.com/file/d/example/view',sayfa:'1',plan:'Plan',onay_durumu:'Teyit gerekli',not:''}],eksik:[],tesis_cetveli:[]}]};
  const ledger=JSON.stringify(a.S.veri.muhasebe),boundary=JSON.stringify(p.harita.sinir);a.AKSIYON.driveIncele();const field=w.document.querySelector('#drJson');field.value=JSON.stringify(packet);w.document.querySelector('#drCheck').click();assert.equal(w.document.querySelector('#drApply').disabled,false);field.dispatchEvent(new w.Event('input'));assert.equal(w.document.querySelector('#drApply').disabled,true);
  w.document.querySelector('#drCheck').click();w.document.querySelector('#drApply').click();assert.equal(JSON.stringify(a.S.veri.muhasebe),ledger);assert.equal(JSON.stringify(p.harita.sinir),boundary);assert.equal(p.harita.inceleme_gecmisi[0].tarih,'2026-10-01');assert.equal(p.harita.belge_incelemesi.tarih,'2026-11-11');assert.equal(a.S.veri.meta.drive_aktarimlari[0],packet.id);assert.equal(a.S.dirty,1);
 }finally{dom.window.close();}
});

test('first service worker install does not show the update band',async()=>{const {dom,w,a}=app();let onFound;const inst={state:'installing',postMessage:()=>{},addEventListener:(t,f)=>{inst.f=f;}},reg={update:async()=>{},active:null,waiting:null,installing:inst,addEventListener:(t,f)=>{onFound=f;}};Object.defineProperty(w.navigator,'serviceWorker',{value:{controller:null,register:async()=>reg,addEventListener:()=>{}}});a.swKur();await Promise.resolve();onFound();inst.state='installed';reg.waiting=inst;inst.f();assert.equal(w.document.querySelector('#band-guncel'),null);reg.active={};reg.waiting=inst;inst.f();assert.match(w.document.querySelector('#band-guncel').textContent,/yükleniyor/);dom.window.close();});

test('January accrual calculations ignore manually entered December rates and follow the official update', () => {
  const { dom, a } = preparedApp();
  try {
    a.S.veri.parks[0].muh_kira = 100000;
    a.S.veri.tufe_manuel = { '2026-12': 0.99 };
    a.hesapla(); a.S.rapor = '2027-01-08'; a.S.plan = {};
    assert.equal(a.planAl(2027).Test.kod, 'tufe');
    a.S.oran.tufe.degerler[2026] = Array(11).fill(null).concat(0.2);
    a.S.plan = {};
    assert.equal(a.planAl(2027).Test.kira, 120000);
    assert.match(a.SAYFA.tahakkuk(), /Cetveli Excel indir/);
  } finally { dom.window.close(); }
});

test('form links keep selections in the URL and on the mobile menu', () => {
  const {dom,w,a}=preparedApp();
  try {
    a.AKSIYON.formAc({dataset:{e:'Ek-6',k:'Test'}});
    assert.equal(w.location.hash,'#/form?p=Test&e=Ek-6');
    a.AFTER.form=()=>{};a.yonlendir();
    assert.equal(w.document.querySelector('#fEk').value,'Ek-6');
    assert.equal(w.document.querySelector('.module-menu a[aria-current]').textContent,'Seçili Form');
  } finally { dom.window.close(); }
});

test('map list excludes exact repeats and invalid geometry but retains separate plan records', () => {
  const {dom,a,p,g}=app();
  try {
    const f={id:'A',g:'N',c:[41,28],t:'WC',d:'M',p:'P'};
    g.f=[f,{...f,id:'B'},{...f,id:'C',p:'Q'},{...f,id:'D',g:'A',c:[[41,28],[41,28]]}];
    a.gypHazirla(g,p.kisa);
    assert.deepEqual(g.f.map(f=>a.hEsles({p,f,g})),[true,false,true,false]);
  } finally { dom.window.close(); }
});

async function fieldMap(mobile = false) {
  const x = preparedApp(), { w, a } = x, p = a.S.pBy.Test;
  w.eval(fs.readFileSync('vendor/leaflet/leaflet.js', 'utf8'));
  w.matchMedia = () => ({ matches: mobile });
  w.L.Browser.svg = true;
  for (const [key, n] of [['clientWidth', 850], ['clientHeight', 470], ['offsetWidth', 850], ['offsetHeight', 470]]) {
    Object.defineProperty(w.HTMLElement.prototype, key, { get: () => n });
  }
  w.HTMLElement.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 850, height: 470 });
  for (const path of ['vendor/leaflet/leaflet.js', 'vendor/proj4.js']) a.BETIK[path] = Promise.resolve();
  p.harita = { sinir: [[[41, 28], [41.01, 28], [41.01, 28.01], [41, 28.01], [41, 28]]], alan_ha: 1 };
  a.S.gyp = { parklar: { Test: { f: [], kaynak: [], planlar: [] } } };
  a.S.gypS = '1'; a.S.page = 'harita'; a.S.owner = true; a.S.rol = { duzenle: true };
  a.S.gypSHA = 'a'.repeat(40); a.S.sha = 'data-1';
  const writes = [];
  w.K.sifrele = async data => JSON.stringify(data);
  w.K.b64 = data => Buffer.from(data).toString('base64');
  w.fetch = async (url, options) => {
    const map = url.includes('/harita.enc');
    if (options.method !== 'PUT') return { ok: true, json: async () => ({ sha: map ? a.S.gypSHA : a.S.sha }) };
    const payload = JSON.parse(options.body);
    writes.push({ map, sha: payload.sha, data: JSON.parse(Buffer.from(payload.content, 'base64').toString()) });
    return { ok: true, json: async () => ({ content: { sha: map ? 'b'.repeat(40) : 'data-2' } }) };
  };
  const render = async () => {
    a.sayfaCiz();
    await new Promise(r => setImmediate(r));
    assert.ok(a.S._hmap, 'Leaflet map was mounted');
  };
  w.history.replaceState(null, '', '#/harita?p=Test');
  await render();
  return { ...x, p, writes, render };
}

test('mobile facility panel closes on map tap, park switch, and rerender without altering line style', async () => {
  const { dom, w, a, p, render } = await fieldMap(true);
  try {
    const g = a.S.gyp.parklar[p.kisa];
    g.f.push({id:'facility-line',g:'L',c:[[41.001,28.001],[41.004,28.004]],d:'M',t:'Patika',p:'current'});
    a.gypHazirla(g,p.kisa);
    await render();
    const line = a.S._hG.getLayers()[0], sheet = () => w.document.querySelector('#hsheet');
    line.fire('click');
    assert.equal(sheet().hidden,false);
    assert.match(sheet().querySelector('.hsheet-x').textContent,/Kapat/);
    assert.match(sheet().querySelector('.hsheet-bas').textContent,/Patika/);
    assert.equal(sheet().querySelector('details.hdet').open,false);
    assert.equal(line.options.weight,4);
    sheet().querySelector('.hsheet-x').click();
    assert.equal(sheet().hidden,true);
    line.fire('click');
    a.S._hmap.fire('click');
    assert.equal(sheet().hidden,true);
    assert.equal(line.options.weight,2.2);
    line.fire('click');
    w.document.querySelector('[data-a=hTum]').click();
    assert.equal(sheet().hidden,true);
    a.hParkSec(p.kisa);
    line.fire('click');
    assert.equal(sheet().hidden,false);
    await render();
    assert.equal(sheet().hidden,true);
    assert.equal(w.document.body.classList.contains('hsheet-acik'),false);
  } finally { dom.window.close(); }
});

test('amenajman loads on demand, preserves park geometry, and withholds stale intersections', async () => {
  const { dom, w, a, p, render } = await fieldMap();
  try {
    w.eval(fs.readFileSync('js/amenajman.js','utf8'));
    w.JSZip = require('../vendor/jszip.min.js');
    a.BETIK['vendor/jszip.min.js'] = Promise.resolve();
    const boundary = JSON.stringify(p.harita.sinir);
    const requests = [];
    const office = {dosya:'istanbul',seflik:'İstanbul',sayilar:{bolme:1,bolmecik:1},plan:'https://drive.google.com/example'};
    const index = {donem:'2024–2043',seflikler:{İstanbul:office},parklar:{Test:{sinir:JSON.parse(boundary),sinir_holes:[],alan_m2:100,kapsam_m2:100,cakisma_m2:0,bolmecik_cakisma_m2:0,bolmeler:[['İstanbul','38',100]],bolmecikler:[['İstanbul','38','1','Çfbc2',100]]}}};
    const shape = {type:'Polygon',coordinates:[[[28,41],[28,41.01],[28.01,41.01],[28.01,41],[28,41]]]};
    const feature = (katman, bolme, tip = 'Çfbc2') => ({type:'Feature',geometry:shape,properties:{katman,bolme,bolmecik:'1',tip,nesne:'7'}});
    const dataset = {type:'FeatureCollection',kaynak:office,features:[feature('bolme','38'),feature('bolmecik','38'),feature('bolmecik','38','Z'),feature('bolmecik','39')]};
    const zip = new w.JSZip(); zip.file('harita.json',JSON.stringify(dataset));
    const payload = await zip.generateAsync({type:'arraybuffer'});
    w.K.cozBin = async () => payload;
    w.fetch = async (url) => { requests.push(url); return {ok:true,text:async()=>JSON.stringify(index)}; };
    const settle = async (check) => { for(let i=0;i<40&&!check();i++) await new Promise(r=>setTimeout(r,5)); assert.ok(check()); };
    await render();
    assert.deepEqual(requests,[]);
    const doc = w.document, panel = doc.querySelector('#hAmenajman'), type = doc.querySelector('#hAmenajmanTur');
    const info = doc.querySelector('#hAmenajmanBilgi'), status = doc.querySelector('#hAmenajmanDurum');
    panel.open=true;
    await settle(()=>info.textContent.includes('Çfbc2'));
    assert.equal(requests.length,1);
    type.value='bolmecik'; type.dispatchEvent(new w.Event('change'));
    await settle(()=>status.textContent.includes('1 bölmecik'));
    assert.equal(requests.length,2);
    assert.equal(JSON.stringify(p.harita.sinir),boundary);
    assert.equal(a.S._hG.getLayers().length,0);
    assert.equal(a.S._hB.Test.pol._path.style.pointerEvents.toLowerCase(),'visiblestroke');
    panel.open=false;
    await settle(()=>!a.S._hAmenajmanLayer);
    assert.equal(a.S._hB.Test.pol._path.style.pointerEvents,'');
    w.history.replaceState(null,'','#/harita?p=Test&amenajman=1');
    await render();
    await settle(()=>doc.querySelector('#hAmenajmanDurum').textContent.includes('1 bölmecik'));
    assert.equal(doc.querySelector('[data-a=hKatmanSec][data-v=bolmecik]').getAttribute('aria-pressed'),'true');
    const select = doc.querySelector('#hAmenajmanSef');
    select.value = ''; select.dispatchEvent(new w.Event('change'));
    await settle(()=>doc.querySelector('#hAmenajmanDurum').textContent.includes('3 bölmecik'));
    doc.querySelector('[data-a=hKatmanSec][data-v=""]').click();
    await settle(()=>!a.S._hAmenajmanLayer);
    const changed = {...p,harita:{...p.harita,sinir:[[[41,28],[41.02,28],[41,28.02],[41,28]]]}};
    const stale = w.OPAmenajman.panel(index,changed,String);
    assert.match(stale,/yeniden kesişim hesabı/);
    assert.doesNotMatch(stale,/Çfbc2/);
  } finally { dom.window.close(); }
});

test('point, line and polygon can be placed, saved, and read back on the map and in KML', async () => {
  const { dom, w, a, p, writes } = await fieldMap();
  try {
    const doc = w.document, boundary = JSON.stringify(p.harita.sinir);
    for (const [kind, name, coords] of [
      ['N', 'Arazi noktası', ''],
      ['L', 'Arazi yolu', '41,001 28,001\n41.002,28.002'],
      ['A', 'Arazi alanı', '41.001 28.004\n41.002 28.004\n41.002 28.005']
    ]) {
      doc.querySelector('[data-a=hTesisEkle]').click();
      const form = doc.querySelector('#hEditor form'), f = form.elements;
      f.ad.value = name; f.tur.value = 'Saha tesisi'; f.geometri.value = kind;
      f.kaynak.value = 'Saha ölçü çizelgesi'; f.url.value = 'https://example.test/source';
      f.koor.value = coords;
      if (kind === 'N') {
        const pt = a.S._hmap.latLngToContainerPoint([41.005, 28.005]);
        a.S._hmap.getContainer().dispatchEvent(new w.MouseEvent('click', { clientX: pt.x, clientY: pt.y, bubbles: true }));
        assert.match(f.koor.value, /^41\.00\d+ 28\.00\d+$/);
      } else form.dispatchEvent(new w.Event('input'));
      assert.match(doc.querySelector('#hDraftStatus').textContent, /park sınırı içinde/);
      await form.onsubmit(new w.Event('submit', { cancelable: true }));
      const saved = a.S.gyp.parklar.Test.f.at(-1);
      assert.equal(saved.g, kind);
      assert.equal(saved.ad, name);
      assert.equal(a.S.gyp.parklar.Test.planlar.at(-1).durum, 'bilgi');
      assert.equal(a.S.gyp.parklar.Test.kaynak.at(-1).url, 'https://example.test/source');
      assert.match(doc.querySelector('#henv').textContent, new RegExp(name));
      assert.equal(doc.querySelector('#hEditor').hidden, true);
    }
    assert.equal(writes.length, 6);
    assert.equal(writes[0].sha, 'a'.repeat(40));
    assert.deepEqual(writes[4].data.parklar.Test.f.map(f => f.g), ['N', 'L', 'A']);
    const ring = writes[4].data.parklar.Test.f[2].c;
    assert.deepEqual(ring[0], ring.at(-1));
    assert.equal(JSON.stringify(p.harita.sinir), boundary);
    const kml = a.kmlUret([p], 'Saha');
    for (const tag of ['<Point>', '<LineString>', '<Polygon>']) assert.ok(kml.includes(tag));
  } finally { dom.window.close(); }
});

test('placement checks geometry and boundary, and remains unavailable to read-only users', async () => {
  const { dom, w, a, writes, render } = await fieldMap();
  try {
    const doc = w.document;
    const enter = () => { doc.querySelector('[data-a=hTesisEkle]').click(); return doc.querySelector('#hEditor form'); };
    const form = enter(), f = form.elements, status = doc.querySelector('#hDraftStatus');
    f.geometri.value = 'A'; f.koor.value = '41 28\n41.01 28.01\n41 28.01\n41.01 28';
    f.koor.dispatchEvent(new w.Event('input', { bubbles: true }));
    assert.match(status.textContent, /kesiş/);
    assert.equal(form.querySelector('[type=submit]').disabled, true);
    f.geometri.value = 'N'; f.koor.value = '41.012 28.005';
    f.koor.dispatchEvent(new w.Event('input', { bubbles: true }));
    assert.match(status.textContent, /sınırının dışında/);
    assert.equal(doc.querySelector('#hDraftOutside').hidden, false);
    assert.equal(form.querySelector('[type=submit]').disabled, true);
    f.dis.checked = true; f.dis.dispatchEvent(new w.Event('input', { bubbles: true }));
    assert.equal(form.querySelector('[type=submit]').disabled, false);
    f.koor.value = '28.005 41.012'; f.koor.dispatchEvent(new w.Event('input', { bubbles: true }));
    assert.match(status.textContent, /Enlem ve boylam/);
    assert.equal(f.dis.checked, false);
    a.hParkSec(''); assert.equal(doc.querySelector('#hEditor').hidden, true);
    assert.equal(doc.querySelector('[data-a=hTesisEkle]').disabled, true);
    a.S.rol = {}; a.S.owner = false; await render(); a.hParkSec('Test');
    const signIn = doc.querySelector('[data-a=hTesisEkle]');
    assert.equal(signIn.textContent, 'Tesis eklemek için giriş');
    signIn.click();
    assert.ok(doc.querySelector('#modal.on #ypw'));
    assert.equal(doc.querySelector('#hEditor').hidden, true);
    assert.equal(writes.length, 0);
  } finally { dom.window.close(); }
});

test('buttons inside map controls and popups are handled once by the application', async () => {
  const { dom, w, a } = await fieldMap();
  try {
    let count = 0;
    a.AKSIYON.hKapat = () => { count++; };
    const button = w.document.createElement('button');
    button.dataset.a = 'hKapat';
    a.S._hmap.getContainer().append(button);
    button.click();
    assert.equal(count, 1);
    w.document.querySelector('#hGps').append(button);
    button.click();
    assert.equal(count, 2);
  } finally { dom.window.close(); }
});

test('map keeps viewport-crossing drawings and fits their full extents on demand', async () => {
  const { dom, w, a } = await fieldMap();
  try {
    const f = { id: 'edge', ad: 'Bağlantı yolu', d: 'B', t: 'Yol', g: 'L', c: [[41.005, 27.975], [41.005, 28.2]] };
    const g = a.S.gyp.parklar.Test; g.f.push(f); a.gypHazirla(g, 'Test'); a.S._hIdx = null;
    a.hParkSec(''); const map = a.S._hmap; map.setView([41.005, 28.005], 16, { animate: false });
    assert.equal(map.getBounds().pad(.3).contains([41.005, (27.975 + 28.2) / 2]), false);
    a.hUygula(); assert.equal(a.S._hG.getLayers().length, 1);
    a.hParkSec('Test'); assert.equal(map.getBounds().contains(f.c[1]), false);
    w.document.querySelector('[data-a=hTesisSigdir]').click();
    assert.ok(f.c.every(q => map.getBounds().contains(q)));
  } finally { dom.window.close(); }
});

test('coordinate paste puts facilities in the map layer without replacing old park data', async () => {
  const { dom, w, a, p, writes } = await fieldMap();
  try {
    const doc = w.document, legacy = [['Older', 41.005, 28.005]];
    p.harita.tesis = legacy; a.S.park = p.kisa;
    await a.AKSIYON.haritaYukle();
    doc.querySelector('#hk_t').value = 'Tesis'; doc.querySelector('#hk_c').value = 'WGS84 enlem boylam (derece)';
    assert.match(doc.querySelector('#hk_c').value, /WGS84/);
    doc.querySelector('#hk_v').value = 'Sütun A\t41.003\t28.004';
    doc.querySelector('#hk_k').value = 'Koordinat cetveli';
    doc.querySelector('#hkDen').click(); await new Promise(r => setImmediate(r));
    assert.equal(doc.querySelector('#hkOk').disabled, false);
    await doc.querySelector('#hkOk').onclick();
    const f = writes[0].data.parklar.Test.f[0];
    assert.deepEqual([f.ad, f.g, f.c], ['Sütun A', 'N', [41.003, 28.004]]);
    assert.deepEqual(p.harita.tesis, legacy);
    assert.match(doc.querySelector('#henv').textContent, /Sütun A/);
  } finally { dom.window.close(); }
});

test('reference layers can start hidden and keep their coordinates in KML export', async () => {
  const { dom, w, a, p } = await fieldMap();
  try {
    const g = a.S.gyp.parklar.Test;
    g.planlar.push({ id: 'corners', durum: 'bilgi', ad: 'Sınır köşe numaraları', varsayilan_kapali: true });
    g.f.push({ id: 'vertex', p: 'corners', g: 'N', d: 'A', t: 'Sınır köşesi', c: [41, 28] });
    a.S.hF.d.A = 1;
    a.gypHazirla(g, p.kisa); a.S._hIdx = null;
    a.hParkSec(p.kisa);
    const toggle = w.document.querySelector('[data-hp="Test#corners"]');
    assert.equal(toggle.checked, false);
    assert.equal(a.S._hG.getLayers().length, 0);
    toggle.checked = true;
    toggle.dispatchEvent(new w.Event('change', { bubbles: true }));
    assert.equal(a.S._hG.getLayers().length, 1);
    const kml = new w.DOMParser().parseFromString(a.kmlUret([p], 'Test'), 'text/xml');
    const folder = Array.from(kml.querySelectorAll('Folder')).find(f => f.firstElementChild.textContent === 'Sınır köşe numaraları');
    assert.equal(folder.querySelector('visibility').textContent, '0');
    assert.match(folder.querySelector('Point coordinates').textContent, /^28,41/);
  } finally { dom.window.close(); }
});

test('mobile Sor dismisses with the close button, launcher, outside tap, and Escape while preserving its answer', async () => {
  let vv;
  const { dom, w } = preparedApp(({w}) => {
    Object.defineProperty(w, 'innerWidth', { value: 390 });
    w.matchMedia = () => ({ matches: true });
    Object.defineProperty(w.document.documentElement, 'clientHeight', { value: 780 });
    vv = new w.EventTarget(); Object.assign(vv, { height: 780, offsetTop: 0 });
    Object.defineProperty(w, 'visualViewport', { value: vv });
  });
  try {
    w.eval(fs.readFileSync('js/sor.js', 'utf8'));
    const doc = w.document, panel = doc.querySelector('#sohbet'), launcher = doc.querySelector('#sohbetAc');
    const shortcut = doc.querySelector('#mSearch'), input = doc.querySelector('#sohbetQ');
    const close = panel.querySelector('[data-a=sohbetKapat]');
    let unwanted = 0; w.fetch = async () => { unwanted++; throw Error('Offline fixture'); };
    launcher.focus(); launcher.click();
    assert.equal(panel.hidden, false);
    assert.notEqual(doc.activeElement, input);
    assert.equal(close.textContent, 'Kapat');
    vv.height = 420; vv.dispatchEvent(new w.Event('resize'));
    assert.equal(panel.style.getPropertyValue('--sohbet-klavye'), '360px');
    assert.equal(panel.classList.contains('klavye-acik'), true);
    input.value = 'Test borcu';
    doc.querySelector('#sohbetForm').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise(r => setImmediate(r));
    assert.equal(unwanted, 0);
    assert.match(doc.querySelector('#sohbetAkis').textContent, /ödenmemiş alacak yok/);
    close.querySelector('svg').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    assert.equal(panel.hidden, true);
    assert.equal(doc.activeElement, launcher);
    shortcut.click(); assert.equal(panel.hidden, false);
    assert.equal(shortcut.getAttribute('aria-expanded'), 'true');
    assert.match(doc.querySelector('#sohbetAkis').textContent, /Test borcu/);
    shortcut.click(); assert.equal(panel.hidden, true);
    launcher.click(); doc.querySelector('#page').click(); assert.equal(panel.hidden, true);
    launcher.click(); doc.dispatchEvent(new w.KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
    assert.equal(panel.hidden, true);
  } finally { dom.window.close(); }
});

test('encrypted package preview keeps live records and prevents sync or repository writes', async () => {
  const {dom,w,a} = preparedApp();
  try {
    let sync;
    w.OPSync = {create:options => { sync = options; return {check() {}, invalidate() {}}; }};
    a.senkronKur();
    const original = a.S.veri;
    a.S.owner = true;
    a.S.rol = {yonetim:true, duzenle:true};
    const pending = JSON.parse(a.S.enc);
    pending.parks[0].kesin = 3900;
    pending.parks[0].bilgi_notu_haritalar = {kadastro_map:{aciklama:'Önizleme paftası'}};
    a.yerelPaketAc(pending, 'encrypted-test-packet');
    assert.equal(a.S.pBy.Test.kesin, 3900);
    assert.match(w.document.querySelector('#page').textContent, /bu sekmede önizleme/);
    assert.equal(w.document.body.classList.contains('is-owner'), false);
    assert.equal(sync.available(), false);
    sync.apply({veri:original});
    assert.equal(a.S.veri, pending);
    w.fetch = async () => { throw new Error('Önizlemede ağ isteği olmamalı'); };
    await assert.rejects(a.gh('/contents/data/veri.enc', {method:'PUT'}), /kayıt kapalı/);
    await a.kaydet();
    assert.equal(a.S.veri, pending);
    a.AKSIYON.yerelPaketKapat();
    assert.equal(a.S.veri, original);
    assert.equal(a.S.pBy.Test.kesin, undefined);
    assert.equal(w.document.body.classList.contains('is-owner'), true);
    assert.doesNotMatch(w.document.querySelector('#page').textContent, /bu sekmede önizleme/);
  } finally { dom.window.close(); }
});

test('encrypted package preview preserves unsaved edits and rejects invalid park lists', () => {
  const {dom,a} = preparedApp();
  try {
    const original = a.S.veri;
    a.S.dirty = 1;
    assert.throws(() => a.yerelPaketAc({parks:[{kisa:'Örnek'}],muhasebe:[]}, 'encrypted'), /önce açık veri işlemini/i);
    a.S.dirty = 0;
    assert.throws(() => a.yerelPaketAc({parks:[{kisa:'Örnek'},{kisa:'Örnek'}],muhasebe:[]}, 'encrypted'), /park listesi/i);
    assert.equal(a.S.veri, original);
    assert.equal(a.S.yerelPaket, undefined);
  } finally { dom.window.close(); }
});


test('labelled local text updates a park field with evidence without sending a request',async()=>{
  const {dom,w,a}=preparedApp();
  try {
    a.S.owner=true; a.S.rol={duzenle:true};
    w.fetch=async()=>{throw Error('Unexpected external request');};
    a.AKSIYON.belgeEkle();
    const query=s=>w.document.querySelector(s);
    query('#akMetin').value='Park: Test\nİlçe: Arnavutköy\nSözleşme sonu: 31.12.2046';
    await query('#akOku').onclick();
    assert.match(query('#modal').textContent,/Önerilen değişiklikler/);
    const options=[...w.document.querySelectorAll('input[id^=ak_]')];
    assert.equal(options.length,2);
    for(const input of options) input.checked=true;
    query('[data-a=aktarUygula]').click();
    assert.equal(a.S.pBy.Test.ilce,'Arnavutköy');
    assert.equal(a.S.pBy.Test.soz_bit,'2046-12-31');
    assert.equal(a.S.pBy.Test.onceki.soz_bit[0].deger,'2045-12-31');
    assert.match(a.S.pBy.Test.kaynaklar.soz_bit.kaynak,/Sözleşme sonu: 31.12.2046/);
  } finally { dom.window.close(); }
});

test('accounting pagination exposes the complete filtered ledger and native park picker works before map data arrives',async()=>{
 const {dom,w,a}=preparedApp();
 try {
  a.S.muhAll=true;a.S.page='muhasebe';
  a.S.esl.rows=Array.from({length:96},(_,i)=>({park:'Test',yev:i+1,kaynak:'120',tarih:'2026-11-01',borc:100,alacak:0,aciklama:'Test'}));
  a.sayfaCiz();
  const main=w.document.querySelector('#page');
  assert.match(main.querySelector('.muh-page').textContent,/1–45 \/ 96/);
  main.querySelector('[data-a=muhPage][data-v="1"]').click();
  main.querySelector('[data-a=muhPage][data-v="1"]').click();
  assert.match(main.querySelector('.muh-page').textContent,/91–96 \/ 96/);
  assert.equal(a.S.csv.rows.length,96);
  a.S.veri.parks.push({kisa:'İkinci'});a.hesapla();
  a.S.page='harita';w.history.replaceState(null,'','#/harita?p=Test');
  a.BETIK['vendor/leaflet/leaflet.js']=new Promise(()=>{});
  a.sayfaCiz();
  const select=w.document.querySelector('#hParkNative');
  select.value='İkinci';select.dispatchEvent(new w.Event('change'));
  assert.equal(a.S.hP,'İkinci');
  assert.equal(a.S._hmap,undefined);
 } finally { dom.window.close(); }
});

test('document import opens KML geometry preview for the chosen park and does not write on read',async()=>{
  const {dom,w,a}=preparedApp();
  try {
    a.S.owner=true;a.S.rol={duzenle:true};
    w.fetch=async()=>{throw Error('Unexpected write or external request');};
    a.BETIK['vendor/leaflet/leaflet.js']=Promise.resolve();
    a.BETIK['vendor/proj4.js']=Promise.resolve();
    const doc=w.document;
    a.AKSIYON.belgeEkle();
    const kml='<kml><Document><Placemark><name>M1</name><Point><coordinates>28.51,41.01</coordinates></Point></Placemark></Document></kml>';
    Object.defineProperty(doc.querySelector('#akDosya'),'files',{value:[{name:'plan.kml',size:kml.length,text:async()=>kml}]});
    await doc.querySelector('#akOku').onclick();
    assert.match(doc.querySelector('[data-a=aktarHarita]').textContent,/plan.kml/);
    await a.AKSIYON.aktarHarita(doc.querySelector('[data-a=aktarHarita]'));
    assert.match(doc.querySelector('#hk_on').textContent,/1 çizim okundu \(0 alan, 0 çizgi, 1 nokta\)/);
    assert.equal(doc.querySelector('#hkOk').disabled,false);
    assert.equal(a.S.dirty,0);
  } finally { dom.window.close(); }
});
test('kaynak güncelleme yetki ister; 120 ve 127 dökümünü birlikte tanır, onaysız kaydetmez ve kaybolan satır için ayrıca onay ister',async()=>{
 const {dom,w,a}=preparedApp();try{
  w.TextDecoder=TextDecoder;const d=w.document,dosya=(ad,txt)=>({name:ad,arrayBuffer:async()=>new TextEncoder().encode(txt).buffer});
  assert.equal(a.GEREK.kaynakGuncelle,'duzenle');
  a.S.owner=true;a.S.rol={duzenle:true,muhasebe:true};a.S.veri.muhasebe=[{kaynak:'120',yev:900,tarih:'2026-02-01',hesap:'120.99.99.02',vkn:'1',musteri:'Eski',vade:'2026-02-01',borc:5,alacak:0,borc_h:'',alacak_h:'',ek:false}];
  const once=JSON.stringify(a.S.veri.muhasebe);let yazabilir=false;
  w.AbortSignal=AbortSignal;w.fetch=async()=>({ok:yazabilir,status:yazabilir?200:401,headers:{get:()=>null},json:async()=>yazabilir?{permissions:{push:true}}:{message:'Bad credentials'}});
  const bekle=()=>new Promise(r=>setTimeout(r,20));a.S.token='deneme';a.S.authAdmin=true;
  a.AKSIYON.kaynakGuncelle();await bekle();await d.querySelector('#kg_f').onchange({target:{files:[dosya('b.csv',accountingCSV('127.01.03','7,00','13'))]}});
  assert.match(d.querySelector('#kg_bag').textContent,/Sunucuya kayıt kapalı.*süresi dolmuş/);assert.equal(d.querySelector('#kgOk').disabled,true);
  yazabilir=true;a.S.rol={duzenle:true,muhasebe:true};await d.querySelector('#kgBag').onclick();assert.equal(d.querySelector('#kg_bag').textContent,'');assert.equal(d.querySelector('#kgOk').disabled,false);
  a.AKSIYON.kaynakGuncelle();await bekle();
  // Ayrı klasörlerden ardışık seçim öncekini silmez.
  await d.querySelector('#kg_f').onchange({target:{files:[dosya('a.csv',accountingCSV())]}});await d.querySelector('#kg_f').onchange({target:{files:[dosya('b.csv',accountingCSV('127.01.03','7,00','13'))]}});
  assert.equal(d.querySelectorAll('.kg-dosya li').length,2);
  const metin=d.querySelector('#kg_on').textContent;assert.match(metin,/Muhasebe · 120/);assert.match(metin,/Muhasebe · 127/);assert.match(metin,/Sitedeki 1 döküm satırı yeni dosyalarda yok/);
  assert.equal(JSON.stringify(a.S.veri.muhasebe),once);assert.equal(a.S.dirty,0);assert.equal(d.querySelector('#kgOk').disabled,true);
  d.querySelector('#kgRisk').checked=true;d.querySelector('#kg_on').dispatchEvent(new w.Event('change'));assert.equal(d.querySelector('#kgOk').disabled,false);
  await d.querySelector('#kg_f').onchange({target:{files:[dosya('karma.csv',accountingCSV('600.01'))]}});assert.match(d.querySelector('#kg_on').textContent,/yalnız 120 veya 127/);assert.equal(d.querySelector('#kgOk').disabled,true);
  a.S.rol={duzenle:true};a.AKSIYON.kaynakGuncelle();await d.querySelector('#kg_f').onchange({target:{files:[dosya('a.csv',accountingCSV())]}});assert.match(d.querySelector('#kg_on').textContent,/muhasebe yetkisi/);
 }finally{dom.window.close();}
});
test('klasörden en yeni dökümler ve güncel ana harita bulunur; eski sürüm klasörüne girilmez',async()=>{
 const {dom,w,a}=preparedApp();try{
  w.TextDecoder=TextDecoder;w.AbortSignal=AbortSignal;w.fetch=async()=>({ok:true,status:200,headers:{get:()=>null},json:async()=>({permissions:{push:true}})});
  a.S.owner=true;a.S.authAdmin=true;a.S.token='deneme';a.S.rol={duzenle:true,muhasebe:true};const d=w.document,girilen=[];
  const dosya=(name,txt)=>({kind:'file',name,getFile:async()=>({name,lastModified:1,arrayBuffer:async()=>new TextEncoder().encode(txt).buffer})});
  const dizin=(name,ic)=>({kind:'directory',name,requestPermission:async()=>'granted',async*values(){girilen.push(name);yield*ic;}});
  w.showDirectoryPicker=async()=>dizin('Kök',[dizin('Eski ve ara sürümler',[dosya('Güncel Ana Harita.kmz','x')]),dizin('Kişisel',[]),dizin('2026',[dizin('Mesire muhasebe',[dizin('22.10.2026',[dosya('127 eski.csv','x')]),dizin('04.12.2026',[dosya('120.99 yeni.csv',accountingCSV()),dosya('127 yeni.csv',accountingCSV('127.01.03','7,00','13'))])])])]);
  a.AKSIYON.kaynakGuncelle();await d.querySelector('#kgKlasor').onclick();
  assert.deepEqual([...d.querySelectorAll('.kg-dosya li span')].map(x=>x.textContent),['120.99 yeni.csv','127 yeni.csv']);
  assert.equal(girilen.includes('Eski ve ara sürümler'),false);assert.equal(girilen.includes('Kişisel'),false);assert.match(d.querySelector('#kg_on').textContent,/Muhasebe · 120.*Muhasebe · 127/);assert.equal(a.S.dirty,0);
 }finally{dom.window.close();}
});
