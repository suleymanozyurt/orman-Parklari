const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom'),E=require('../js/engine.js');
function ortam(){const dom=new JSDOM('',{runScripts:'outside-only'}),w=dom.window;for(const f of ['geo','ana-harita'])w.eval(fs.readFileSync('js/'+f+'.js','utf8'));return{dom,w,A:w.OPAna};}
const duz=x=>JSON.parse(JSON.stringify(x));
const kare=(lo,la,d=.001)=>[[lo,la],[lo+d,la],[lo+d,la+d],[lo,la+d],[lo,la]].map(q=>q.join(',')+',0').join(' ');
const pol=k=>'<Polygon><outerBoundaryIs><LinearRing><coordinates>'+k+'</coordinates></LinearRing></outerBoundaryIs></Polygon>';
const nok=(lo,la)=>'<Point><coordinates>'+lo+','+la+',0</coordinates></Point>',ciz=k=>'<LineString><coordinates>'+k+'</coordinates></LineString>';
const desc=(r)=>'<description><![CDATA[<div>Kart</div><table>'+r.map(x=>'<tr><td><font>'+x[0]+'</font></td><td>'+x[1]+'</td></tr>').join('')+'</table><div>Kurum · 43. sürüm</div>]]></description>';
const pm=(ad,g,r=[])=>'<Placemark><name>'+ad+'</name>'+desc(r)+g+'</Placemark>',kl=(ad,i)=>'<Folder><name>'+ad+'</name>'+i+'</Folder>',mg=(...g)=>'<MultiGeometry>'+g.join('')+'</MultiGeometry>';
const belge=i=>'<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Orman Parkları</name>'+i+'</Document></kml>';
const sinir=(lo=28.9,la=41.1)=>kl('01 – Güncel Sınır',pm('X – güncel sınır (dolgulu)',pol(kare(lo,la,.01)),[['Alan','93,10 ha'],['Onaylı plan','1. Revize']])+kl('Park sınırı',pm('X – sınır',ciz(kare(lo,la,.01)))));
const ornek=(ek='')=>belge(kl('Deneme Orman İşletme Şefliği',
 kl('Örnek Konaklamasız Orman Parkı',pm('Örnek',nok(28.9,41.1))+sinir()+
  kl('02 – Tesisler · 1. Revize GYP (OGM onayı 04.02.2019)',
   kl('A · Mevcut – sahada bulunmalı (2)',pm('M1 Giriş kontrol ünitesi (24 m²)',mg(nok(28.9005,41.1005),pol(kare(28.9004,41.1004,.0002))),[['Ölçü','4 x 6 m'],['Açıklama','Bir<br>İki']])+pm('Büfe',nok(28.902,41.102)))+
   kl('B · Planlanan – işletmeci yapacak / yapıldı mı bak (2)',pm('T3 Kır kahvesi',pol(kare(28.903,41.103,.0002)))+kl('Önceki onaylı planda olup henüz yapılmamış (devam eden) (1)',pm('T4 Büfe',nok(28.904,41.104))))+
   kl('C · Kaldırılacak / eski yer – sahada kalmamalı (1)',pm('M9 Depo',nok(28.905,41.105)))+
   kl('D · Yollar, yaya yolları ve otoparklar (1)',pm('Yaya yolu',mg(ciz('28.9,41.1,0 28.901,41.101,0'),ciz('28.902,41.1,0 28.903,41.101,0'))))+
   kl('E · Diğer plan unsurları – kodsuz alan ve çizgiler (1)',pm('Yeşil alan',nok(28.906,41.106))))+
  kl('F · Önceki plan (GEÇERSİZ): İlk plan 2009 – karşılaştırma (1)',pm('Eski büfe',nok(28.907,41.107)))+
  kl('03 – Onaylı Pafta (görüntü)',''))+
 kl('İkinci Konaklamasız Orman Parkı – İPTAL (saha geri teslim alındı)',sinir(28.95))+ek)+kl('Kuruluş ve Revizyon Teklifleri',kl('Taslak',pm('Teklif',nok(28.9,41.1)))));

test('ana harita: klasör kodları duruma çevrilir, etiket noktası ikinci tesis sayılmaz, teklif alınmaz',()=>{const {dom,A}=ortam();try{
 const h=duz(A.oku(ornek()));assert.equal(h.surum,43);assert.deepEqual(h.parklar.map(p=>[p.kisa,p.iptal,p.sinir.length]),[['Örnek',false,1],['İkinci',true,1]]);
 const p=h.parklar[0],yeni=p.f.filter(f=>f.p==='AH');assert.equal(p.seflik,'Deneme');
 assert.deepEqual(yeni.map(f=>[f.ad,f.g,f.d]),[['M1','A','M'],['Büfe','N','M'],['T3','A','P'],['T4','N','O'],['M9','N','K'],['Yaya yolu','L','Y'],['Yaya yolu','L','Y'],['Yeşil alan','N','B']]);
 assert.equal(yeni[0].t,'Giriş kontrol ünitesi');assert.deepEqual(yeni[0].b,[['Kod','M1'],['Ölçü','4 x 6 m'],['Açıklama','Bir · İki']]);assert.deepEqual(yeni[0].c[0],[41.1004,28.9004]);
 assert.deepEqual(p.plan,{id:'AH',ad:'1. Revize GYP',onay_metni:'OGM onayı 04.02.2019',onay:'2019-02-04',durum:'guncel'});assert.deepEqual(p.onceki,[{id:'AHF1',ad:'İlk plan 2009',n:1}]);assert.equal(h.parklar[1].plan,null);
}finally{dom.window.close();}});
test('ana harita: 45. sürüm klasör adları okunur; eski plan arşive, taslak ve tanınmayan klasör bildirilir',()=>{const {dom,A}=ortam();try{
 const p=duz(A.oku(belge(kl('S Orman İşletme Şefliği',kl('Yeni Konaklamasız Orman Parkı',sinir()+
  kl('02 – YENİ PLAN (geçerli) · II. Revize GYP (Bölge Müdürü onayı 15.12.2026)',kl('A · Mevcut – sahada bulunmalı (1)',pm('M1 Büfe',nok(28.901,41.101))))+kl('03 – YENİ PLAN paftası (geçerli planın görüntüsü)','')+
  kl('05 – ESKİ PLAN (GEÇERSİZ) · 1. Revize GYP (OGM onayı 04.02.2019)',kl('Tesisler (1)',pm('M1 Eski büfe',nok(28.902,41.102))))+
  kl('06 – TASLAK PLAN (ONAYSIZ) · 2026 çizimi (1)',pm('Taslak',nok(28.903,41.103)))+kl('07 – Başka',pm('Bilinmeyen',nok(28.904,41.104)))))))).parklar[0];
 assert.deepEqual(p.plan,{id:'AH',ad:'II. Revize GYP',onay_metni:'Bölge Müdürü onayı 15.12.2026',onay:'2026-12-15',durum:'guncel'});
 assert.deepEqual(p.onceki,[{id:'AHF1',ad:'1. Revize GYP (OGM onayı 04.02.2019)',n:1}]);assert.deepEqual(p.f.map(f=>[f.p,f.ad,f.d]),[['AH','M1','M'],['AHF1','M1','B']]);
 assert.deepEqual(p.alinmayan,[{ad:'06 – TASLAK PLAN (ONAYSIZ) · 2026 çizimi',n:1,taslak:true},{ad:'07 – Başka',n:1,taslak:false}]);
 const k=A.plan('02 – MEVCUT TESİSLER (2024 paftası) · onaylı planlar 2014 + 27.03.2017 – paftaları elde yok');assert.equal(k.ad,'MEVCUT TESİSLER (2024 paftası) · onaylı planlar 2014 + 27.03.2017 – paftaları elde yok');assert.equal(k.durum,'belirsiz');
}finally{dom.window.close();}});
test('ana harita: onay tarihi yazmayan plan güncel sayılmaz',()=>{const {dom,A}=ortam();try{assert.equal(A.plan('02 – Tesisler · 2. Revize GYP (onaylı) (12)').durum,'belirsiz');assert.equal(A.plan('02 – Tesisler · 2. Revize GYP (onaylı)').onay,'');}finally{dom.window.close();}});
test('ana harita: bozuk koordinat ve kendini kesen dış hat bildirilir, sessizce düzeltilmez',()=>{const {dom,A}=ortam();try{
 const kel='28.9,41.1,0 28.901,41.101,0 28.901,41.1,0 28.9,41.101,0 28.9,41.1,0';
 const p=duz(A.oku(belge(kl('S Orman İşletme Şefliği',kl('Bozuk Konaklamasız Orman Parkı',sinir()+kl('02 – Tesisler · Plan (01.01.2020)',kl('A · Mevcut (2)',pm('M1 Büfe',pol(kel))+pm('M2 Büfe',nok('x','41'))))))))).parklar[0];
 assert.deepEqual(p.f.map(f=>[f.ad,f.g]),[['M1','L']]);assert.equal(p.atlanan,1);assert.ok(p.sorun.some(s=>/M1.*kesişiyor/.test(s)));assert.ok(p.sorun.some(s=>/M2.*Koordinatı yok/.test(s)));
}finally{dom.window.close();}});
test('ana harita: eski klasör düzeni ve ilgisiz KML reddedilir',()=>{const {dom,A}=ortam();try{
 assert.throws(()=>A.oku(belge(kl('S Orman İşletme Şefliği',kl('X Konaklamasız Orman Parkı',sinir()+kl('02 – Güncel Tesisler',kl('Mevcut',pm('M1',nok(28.9,41.1)))))))),/eski klasör düzeninde/);
 assert.throws(()=>A.oku(belge(pm('a',nok(28.9,41.1)))),/bulunamadı/);assert.throws(()=>A.oku('<kml><Document>'),/XML/);
}finally{dom.window.close();}});
test('ana harita: ad eşleşmesi yazım farkını tanır, kısaltmayı yalnız öneri olarak verir',()=>{const {dom,A}=ortam();try{
 const parks=[{kisa:'Hacı Bektaşi Veli'},{kisa:'AYKO',ad:'Avrupa Yakası Kent Ormanı'},{kisa:'Işıklar'},{kisa:'Göktürk'}];
 assert.deepEqual(duz(A.esle({kisa:'IŞIKLAR'},parks)),{park:'Işıklar',kesin:true});assert.deepEqual(duz(A.esle({kisa:'Hacı Bektaş-ı Veli'},parks)),{park:'Hacı Bektaşi Veli',kesin:false});
 assert.deepEqual(duz(A.esle({kisa:'Avrupa Yakası Uluslararası Kent Ormanı'},parks)),{park:'AYKO',kesin:false});assert.deepEqual(duz(A.esle({kisa:'Şuşa'},parks)),{park:'',kesin:false});
}finally{dom.window.close();}});
test('ana harita: uygulama eski planı arşive alır, bilgi katmanını korur, tekrar aktarım çiftleme yapmaz',()=>{const {dom,A}=ortam();try{
 const hp=A.oku(ornek()).parklar[0],ust={etiket:'43. sürüm',dosya:'a.kmz',tarih:'2026-12-22',kim:'T'};
 const g0={f:[{g:'N',c:[41,28.9],t:'Eski',d:'M',s:'E',p:'E'},{g:'N',c:[41,28.91],t:'Not',d:'A',s:'B',p:'B'}],kaynak:[{k:'E'},{k:'B'}],planlar:[{id:'E',durum:'guncel'},{id:'B',durum:'bilgi'}],not:[]},once=JSON.stringify(g0);
 const g1=duz(A.uygula(g0,hp,ust));assert.equal(JSON.stringify(g0),once);assert.deepEqual(g1.planlar.map(x=>[x.id,x.durum]),[['E','arsiv'],['B','bilgi'],['AH','guncel'],['AHF1','arsiv']]);assert.equal(g1.f.length,2+hp.f.length);
 const g2=duz(A.uygula(g1,hp,ust));assert.equal(g2.f.length,g1.f.length);assert.equal(g2.planlar.length,4);assert.equal(g2.kaynak.length,4);
 const iptal=duz(A.uygula(g0,{iptal:true,plan:null,onceki:[],f:[]},ust));assert.equal(iptal.planlar[0].durum,'arsiv');assert.equal(iptal.f.length,2);
 assert.deepEqual(duz(A.uygula(g0,{plan:null,onceki:[],f:[]},ust)),g0);
}finally{dom.window.close();}});
test('ana harita: sınır klasöründeki sahipli arazi park sınırına katılmaz, delik korunur',()=>{const {dom,A}=ortam();try{
 const ic=kare(28.904,41.104,.001),dis=kare(28.9,41.1,.01),delikli='<Polygon><outerBoundaryIs><LinearRing><coordinates>'+dis+'</coordinates></LinearRing></outerBoundaryIs><innerBoundaryIs><LinearRing><coordinates>'+ic+'</coordinates></LinearRing></innerBoundaryIs></Polygon>';
 const x=belge(kl('Deneme Orman İşletme Şefliği',kl('Örnek Konaklamasız Orman Parkı',kl('01 – Güncel Sınır',kl('Park sınırı',pm('X – sınır',ciz(dis)))+pm('X – güncel sınır (dolgulu)',delikli)+kl('Saha içindeki sahipli arazi – orman parkı DIŞI (1)',pm('Sahipli arazi A – park dışı',pol(ic)))))));
 const p=duz(A.oku(x)).parklar[0];assert.equal(p.sinir.length,1);assert.equal(p.sinir_holes[0].length,1);assert.deepEqual(p.sinir[0][0],[41.1,28.9]);
 assert.deepEqual(p.sorun,['Sınır: Saha içindeki sahipli arazi – orman parkı DIŞI sınıra katılmadı (1 çizim).']);
}finally{dom.window.close();}});
test('sınır sapması metre olarak iki yönlü ölçülür',()=>{const {dom,A}=ortam();try{
 const a=[[[41,29],[41,29.01],[41.01,29.01],[41.01,29]]],b=JSON.parse(JSON.stringify(a));assert.equal(A.sapma(a,b),0);assert.equal(A.sapma(null,b),null);
 b[0][2]=[41.0101,29.01];const s=A.sapma(a,b);assert.ok(s>10&&s<12,String(s));
}finally{dom.window.close();}});

const Y18=['Şeflik Adı','Yevmiye No','Yevmiye Tarihi','Türü','Hesap No','Vergi No','Müşteri Adı','Vade Tarihi','Temin Türü','Daire','E, faturamı','Nedeni','Açıklama','Borç','Alacak','Kalan','Borç Hesaplar','Alacak Hesaplar'];
const E19=['Birim Adı','Şeflik Adı',...Y18.slice(1)];
test('muhasebe dökümü 18 ve 19 sütunlu düzende aynı kaydı verir',()=>{
 const s18=['ŞEF','12',46030,'Mahsup','120.99.99.02','123','Test',46052,'','','E','Kira','2026/1  kira\nbedeli',1234.5,0,1234.5,'120','600'],s19=['BİRİM',...s18];
 const b={kaynak:'120',yev:12,tarih:'2026-01-08',hesap:'120.99.99.02',vkn:'123',musteri:'Test',vade:'2026-01-30',neden:'Kira',aciklama:'2026/1 kira bedeli',borc:1234.5,alacak:0,borc_h:'120',alacak_h:'600',not_:'',ek:false};
 assert.deepEqual(E.dokumSatir([Y18,s18],'120'),[b]);assert.deepEqual(E.dokumSatir([E19,s19],'120'),[b]);assert.deepEqual(E.dokumSatir([[],['Rapor'],Y18,s18],null),[b]);assert.deepEqual(E.dokumSatir([s19],'120'),[b]);
});
test('eksik sütunlu döküm açık hata verir',()=>{assert.throws(()=>E.dokumSatir([Y18.filter(x=>x!=='Alacak'),[]],'120'),/Alacak/);});

test('yalnız arşivdeki eski planı değişen park değişmiş sayılır',()=>{const {dom,A}=ortam();try{
 const c=(x)=>({g:'A',p:'AHF1',c:[[41,29],[41,29+x],[41.01,29]]}),y={g:'A',p:'AH',c:[[41,29],[41,29.02],[41.02,29]]},plan={id:'AH'};
 const g={f:[y,c(.01)]};
 assert.equal(A.arsivDegisti(g,{plan,f:[y,c(.01)]}),false);
 assert.equal(A.arsivDegisti(g,{plan,f:[y,c(.01),c(.03)]}),true);
 assert.equal(A.arsivDegisti(g,{plan,f:[y,c(.02)]}),true);
 assert.equal(A.arsivDegisti(g,{plan,f:[y]}),true);
 assert.equal(A.arsivDegisti(g,{plan:null,f:[]}),false);
}finally{dom.window.close();}});

test('çizimi aynı, yalnız kart bilgisi veya durumu değişen tesis fark sayılır',()=>{const {dom,A}=ortam();try{
 const x=ornek(),hp=A.oku(x).parklar[0],ust={etiket:'46. sürüm',dosya:'a.kmz',tarih:'2026-12-22',kim:'T'},g=duz(A.uygula({},hp,ust));
 assert.equal(A.kartDegisen(g,hp),0);assert.equal(A.kartDegisen({f:[]},hp),0);
 assert.equal(A.kartDegisen(g,A.oku(x.replace('4 x 6 m','5 x 6 m')).parklar[0]),1);
 const alt=x.replace('<Folder><name>A · Mevcut – sahada bulunmalı (2)</name>','<Folder><name>A · Mevcut – sahada bulunmalı (2)</name><Folder><name>ÖNCE BUNA BAK (1)</name>').replace('</Folder><Folder><name>B ·','</Folder></Folder><Folder><name>B ·');
 const yeni=A.oku(alt).parklar[0];assert.equal(A.kartDegisen(g,yeni),2);assert.deepEqual(duz(yeni.f.filter(f=>f.p==='AH').slice(0,2).map(f=>f.d)),['M','M']);
 assert.equal(A.kartDegisen(g,A.oku(x.replace('C · Kaldırılacak','A · Mevcut kalan')).parklar[0]),1);
 assert.equal(A.arsivDegisti(g,yeni),false);
}finally{dom.window.close();}});
