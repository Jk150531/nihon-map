const VER='v193';
/* 页面内联的版本哨兵会拿 data-build 与 version.json 的 build 比对，不一致就整页重载一次。
   静态页里那个值是手工写的（nihon35），SW 装好之前的那一次导航拿到的就是它，
   于是每个新访客都要白跑一次 70KB 的整页加载（线上实测 document 级两跳）。
   现在把 version.json 的 build 一律对齐静态页这个值（PAGE_BUILD），改由 SW 负责新旧：
   navigate 走网络优先、资源缓存按 VER 分桶，HTML 不再需要靠哨兵自跳来刷新。
   注入后的 HTML 也改写成同一个值，两边相等，哨兵任何路径下都不再触发。
   v173：VER 升到 v173 —— 只是为了让 js/nihon_ports.js 换桶。RUNTIME 是 cache-first
   （cache.match 按完整带 ?v=p6 的 URL 命中），不升桶的话老访问者会一直拿 v172 桶里的旧
   ports.js，首访语言守卫（lg2）永远到不了他们。 */
/* v174：VER 再升一档，这次是为 js/nihon_first_visit.js —— 它在 ⋯ 菜单里补了「考証図志」
   入口（八篇考据页原先只能从 about.html 页脚进）。该文件同样落在 RUNTIME 缓存桶
   （URL 带 ?v=fv15），不换桶老访问者拿到的还是旧内容，菜单里不会出现这一项。
   PRECACHE 里同一条目会在新桶 install 时以 cache:'reload' 重取，无需另改 URL。 */
/* v179：VER 升到 v179 —— manifest.webmanifest 落在 RUNTIME 缓存桶（正则里含 webmanifest，
   cache-first，按完整 URL 命中），不换桶老访问者会一直拿到缺 id / dir / display_override 的旧
   manifest，装到桌面还是那张被遮罩切边的图标。maskable 192/512 换成满铺新图，URL 带 ?v=ico3
   一并换桶；PRECACHE 里的 './' 会在新桶 install 时以 reload 重取，新一轮 HTML 随之落地。 */
/* v181：色带十格补 role=img（js/nihon_band_role.js?v=br1，新增预缓存）——aria-label 挂在
   裸 div 上是禁止命名，挂在 img 上才合法；样式没动，VER 换桶只为让老访客拿到新脚本。
   v180：VER 升一档只为 css/style.css 换桶 —— n29j 把窄屏（≤1080）被关掉的比例尺
   恢复回来（进 canvas-br-dock，竖排时 order:-1 排到 Reset 上面）。PRECACHE 里那条
   带版本的 CSS 键变了，老访问者要换桶才会拿到新样式，否则手机端依旧没有比例尺。 */
/* v187：势力配色 v3 并入 js/nihon_heian_phase_fix.js（江户四帧单色 / 明治主政权单色 /
   幕末·战国·南北朝按势力）、index.html 里该脚本参数 h1→h2。RUNTIME 是 cache-first，
   不换桶老访客会一直拿到不带配色的旧文件。 */
const PAGE_BUILD = 'nihon35';
const BUILD = PAGE_BUILD;
var ERA_FIX = "(function(){try{var T='645 Taika;650 Hakuchi;686 Shuchō;701 Taihō;704 Keiun;708 Wadō;715 Reiki;717 Yōrō;724 Jinki;729 Tenpyō;749 Tenpyō-shōhō;757 Tenpyō-hōji;765 Tenpyō-jingo;767 Jingo-keiun;770 Hōki;781 Ten’ō;782 Enryaku;806 Daidō;810 Kōnin;824 Tenchō;834 Jōwa;848 Kashō;851 Ninju;854 Saikō;857 Tentoku;859 Jōgan;877 Gangyō;885 Ninna;889 Kanpyō;898 Shōtai;901 Engi;923 Enchō;931 Jōhei;938 Tengyō;947 Tenryaku;957 Tentoku;961 Ōwa;964 Kōhō;968 Anna;970 Tenroku;973 Ten’en;976 Jōgen;978 Tengen;983 Eikan;985 Kanna;987 Eien;989 Eiso;990 Shōryaku;995 Chōtoku;999 Chōhō;1004 Kankō;1012 Chōwa;1017 Kannin;1021 Jian;1024 Manju;1028 Chōgen;1037 Chōryaku;1040 Chōkyū;1044 Kantoku;1046 Eishō;1053 Tengi;1058 Kōhei;1065 Jiryaku;1069 Enkyū;1074 Jōhō;1077 Jōryaku;1081 Eihō;1084 Ōtoku;1087 Kanji;1094 Kahō;1096 Eichō;1097 Jōtoku;1099 Kōwa;1104 Chōji;1106 Kajō;1108 Tennin;1110 Ten’ei;1113 Eikyū;1118 Gen’ei;1120 Hōan;1124 Tenji;1126 Daiji;1131 Tenshō;1132 Chōshō;1135 Hōen;1141 Eiji;1142 Kōji;1144 Ten’yō;1145 Kyūan;1151 Ninpei;1154 Kyūju;1156 Hōgen;1159 Heiji;1160 Eiryaku;1161 Ōhō;1163 Chōkan;1165 Eiman;1166 Nin’an;1169 Kaō;1171 Jōan;1175 Angen;1177 Jishō;1181 Yōwa;1182 Juei;1184 Genryaku;1185 Bunji;1190 Kenkyū;1199 Shōji;1201 Kennin;1204 Genkyū;1206 Ken’ei;1207 Jōgen;1211 Kenryaku;1214 Kempō;1219 Jōkyū;1222 Jōō;1224 Gennin;1225 Karoku;1228 Antei;1229 Kangi;1232 Jōei;1233 Tenpuku;1234 Bunryaku;1235 Katei;1238 Ryakunin;1239 En’ō;1240 Ninji;1243 Kangen;1247 Hōji;1249 Kenchō;1256 Kōgen;1257 Shōka;1259 Shōgen;1260 Bun’ō;1261 Kōchō;1264 Bun’ei;1275 Kenji;1278 Kōan;1288 Shōō;1293 Einin;1299 Shōan;1302 Kengen;1303 Kagen;1306 Tokuji;1308 Enkyō;1311 Ōchō;1312 Shōwa;1317 Bunshō;1319 Gen’ō;1321 Genkō;1324 Shōchū;1326 Karyaku;1329 Gentoku;1331 Genkō;1334 Kenmu;1336 Engen;1338 Ryakuō;1342 Kōei;1345 Jōwa;1350 Kannō;1352 Bunna;1354 Enbun;1361 Kōan;1362 Jōji;1368 Ōan;1375 Eiwa;1379 Kōryaku;1381 Eitoku;1384 Shitoku;1387 Kakei;1389 Kōō;1390 Meitoku;1394 Ōei;1428 Shōchō;1429 Eikyō;1441 Kakitsu;1444 Bun’an;1449 Hōtoku;1452 Kyōtoku;1455 Kōshō;1457 Chōroku;1460 Kanshō;1466 Bunshō;1467 Ōnin;1469 Bunmei;1487 Chōkyō;1489 Entoku;1492 Meiō;1501 Bunki;1504 Eishō;1521 Daiei;1528 Kyōroku;1532 Tenbun;1555 Kōji;1558 Eiroku;1570 Genki;1573 Tenshō;1592 Bunroku;1596 Keichō;1615 Genna;1624 Kan’ei;1644 Shōhō;1648 Keian;1652 Jōō;1655 Meireki;1658 Manji;1661 Kanbun;1673 Enpō;1681 Tenna;1684 Jōkyō;1688 Genroku;1704 Hōei;1711 Shōtoku;1716 Kyōhō;1736 Genbun;1741 Kanpō;1744 Enkyō;1748 Kan’en;1751 Hōreki;1764 Meiwa;1772 An’ei;1781 Tenmei;1789 Kansei;1801 Kyōwa;1804 Bunka;1818 Bunsei;1830 Tenpō;1844 Kōka;1848 Kaei;1854 Ansei;1860 Man’en;1861 Bunkyū;1864 Genji;1865 Keiō;1868 Meiji';"
+ "var R={},P=T.split(';'),i,k,q;for(i=0;i<P.length;i++){q=P[i].indexOf(' ');k=+P[i].slice(0,q);R[k]=P[i].slice(q+1);}"
+ "var K=Object.keys(R).map(Number).sort(function(a,b){return a-b});"
+ "function eraAt(y){var lo=0,hi=K.length-1,idx=-1;while(lo<=hi){var m=(lo+hi)>>1;if(K[m]<=y){idx=m;lo=m+1}else{hi=m-1}}if(idx<0)return null;var s=K[idx];return {name:R[s],n:y-s+1}}"
+ "function wrapfn(fn){if(typeof fn!=='function')return fn;if(fn.__niEraW)return fn;var w=function(y){var l=document.documentElement.getAttribute('data-locale')||'';if(l.indexOf('en')!==0)return fn.apply(this,arguments);var v=+y;if(v!==v)return fn.apply(this,arguments);var e=eraAt(Math.round(v));return e?e.name+' '+e.n:fn.apply(this,arguments)};w.__niEraW=1;return w}"
+ "function hook(A){if(!A||A.__nihonEraEnPatched)return;A.__nihonEraEnPatched=1;var cur=wrapfn(A.formatEraLabel);try{Object.defineProperty(A,'formatEraLabel',{configurable:true,enumerable:true,get:function(){return cur},set:function(f){cur=wrapfn(f)}})}catch(e){try{A.formatEraLabel=cur}catch(e2){}}}"
+ "var d=Object.getOwnPropertyDescriptor(window,'atlasApp');"
+ "Object.defineProperty(window,'atlasApp',{configurable:true,enumerable:true,get:function(){return d&&d.get?d.get.call(window):undefined},set:function(v){try{hook(v)}catch(e){}if(d&&d.set)d.set.call(window,v);else Object.defineProperty(window,'atlasApp',{value:v,writable:true,configurable:true,enumerable:true})}});"
+ "}catch(e){}})();";
var AZUCHI_FIX = "(function(){if(window.__NIHON_AZUCHI_FIX__)return;window.__NIHON_AZUCHI_FIX__=1;var P=[{until:1575,snap:'s_sengoku_1573',overview:'\\u5929\\u6b63 \\u00b7 \\u7ec7\\u7530\\u757f\\u5185\\u4e00\\u7edf'},{until:1582,snap:'s_azuchi_1575',overview:'\\u5929\\u6b63\\u4e09\\u5e74 \\u00b7 \\u957f\\u7be0\\u4e4b\\u6218'},{until:1590,snap:'s_azuchi_1582',overview:'\\u5929\\u6b63\\u5341\\u5e74 \\u00b7 \\u672c\\u80fd\\u5bfa\\u4e0e\\u5c71\\u5d0e'},{until:1598,snap:'s_azuchi_1590',overview:'\\u5929\\u6b63\\u5341\\u516b \\u00b7 \\u5c0f\\u7530\\u539f\\u4e0e\\u5168\\u56fd\\u7edf\\u4e00'},{until:1603,snap:'s_azuchi_1598',overview:'\\u5e86\\u957f\\u4e4b\\u5f79 \\u00b7 \\u4e94\\u5927\\u8001\\u4f53\\u5236'}];function ap(){var d=window.DYNASTY_DATA;if(!d||!d.length)return false;for(var i=0;i<d.length;i++){var x=d[i];if(!x||x.key!=='azuchi'||!x.phases)continue;var g=x.phases.map(function(q){return q.until}).join(',');if(g==='1575,1582,1590,1598,1603')return true;if(g!=='1582,1585,1590,1598,1603')return false;x.phases=P.map(function(q){return{until:q.until,snap:q.snap,overview:q.overview}});window.__NIHON_AZUCHI_STATE__='patched';return true}return false}if(ap())return;var n=0,iv=setInterval(function(){n++;if(ap()||n>250)clearInterval(iv)},30);setTimeout(function(){clearInterval(iv)},9000)})();";
var INLINE_FIX = "(function(){/* 首帧语言：把 lang 在应用启动之前写进地址栏，否则应用按自己的默认起（英文壳），日语浏览器会被顶成英文，还会被 locale_nav 把 en 记成偏好。优先级与 lang_default 一致：手动选择 > 地址参数 > 浏览器语言 > 简体。 */try{var _K='ni-lang-pref';var _p=localStorage.getItem(_K)||'';var _n=(navigator.language||'').toLowerCase();var _j=_n.indexOf('ja')===0,_e=_n.indexOf('en')===0;var _man=localStorage.getItem('ni-lang-manual')==='1';var _m=/[?&]lang=(ja|en|zh|zh-tw)/.exec(location.search);try{var _ss=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){try{if(k===_K&&v==='en'&&_j&&localStorage.getItem('ni-lang-manual')!=='1')return}catch(e4){}return _ss.apply(this,arguments)}}catch(e6){}try{document.addEventListener('click',function(e){try{var t=e.target;if(t&&t.closest&&t.closest('#locale-menu .locale-item')){localStorage.setItem('ni-lang-manual','1')}}catch(e7){}},true)}catch(e8){}try{var _rs=History.prototype.replaceState;History.prototype.replaceState=function(st,t,u){try{if(u!=null){var _s=String(u);if(_s.indexOf('lang=en')>=0&&_j&&localStorage.getItem('ni-lang-manual')!=='1'){u=_s.replace(/lang=en/g,'lang=ja')}}}catch(eb){}return _rs.call(this,st,t,u)}}catch(ec){}try{var _sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(k,v){try{if(k==='data-locale'&&v==='en'&&_j&&localStorage.getItem('ni-lang-manual')!=='1'&&this===document.documentElement&&this.getAttribute('data-locale')!=='en'){v='ja'}}catch(e9){}return _sa.apply(this,arguments)}}catch(ea){}if(_j&&!_man&&_p!=='ja'){_p='ja';try{localStorage.setItem(_K,'ja')}catch(e5){}}var _w=(_p==='ja'||_p==='en'||_p==='zh'||_p==='zh-tw')?_p:(_m?_m[1]:(_j?'ja':(_e?'en':'zh')));var _u=new URL(location.href);if(_w&&_u.searchParams.get('lang')!==_w){_u.searchParams.set('lang',_w);history.replaceState(history.state||null,'',_u.toString())}}catch(e){}try{var m=/[?&]lang=(zh|en)(?:&|$)/.exec(location.search);if(m){document.documentElement.lang=m[1]==='zh'?'zh-CN':'en';}}catch(e){}"
+ "var JA={'Ashikaga Yoshiaki expelled':'足利義昭の追放','Onin War':'応仁の乱','Battle of Sekigahara':'関ヶ原の戦い'};"
+ "var ZH={'Ashikaga Yoshiaki expelled':'足利义昭追放','Onin War':'应仁之乱','Battle of Sekigahara':'关原之战'};"
+ "var K=/[\\u3040-\\u30ff]/;"
+ "function fixList(){var loc=document.documentElement.getAttribute('data-locale');if(loc!=='ja'&&loc!=='zh')return;var map=loc==='ja'?JA:ZH;var ul=document.getElementById('milestone-list');if(!ul)return;var ls=ul.querySelectorAll('li');for(var i=0;i<ls.length;i++){var n=ls[i];for(var k in map){if(n.textContent.indexOf(k)>=0){n.textContent=n.textContent.split(k).join(map[k]);}}}}"
+ "function burned(){var D=window.DYNASTY_DATA;if(!D)return false;var L=D.length?D:Object.keys(D).map(function(k){return D[k]});for(var i=0;i<L.length;i++){var ms=L[i]&&L[i].milestones;if(!ms||!ms.length)continue;for(var j=0;j<ms.length;j++){if(ms[j]&&K.test(String(ms[j].headline||'')))return true}return false}return false}"
+ "function tick(){try{fixList();var loc=document.documentElement.getAttribute('data-locale');if(loc==='ja'){var uj=new URL(location.href);var vj=uj.searchParams.get('lang');if(vj&&vj!=='ja'){uj.searchParams.set('lang','ja');history.replaceState(history.state,'',uj.toString());}}if(loc==='zh'||loc==='en'){if(burned()){var key='__ni_rl2_'+loc;var n=+(sessionStorage.getItem(key)||0);if(n<3){sessionStorage.setItem(key,String(n+1));var u=new URL(location.href);u.searchParams.set('lang',loc);location.replace(u.toString());return;}}else{sessionStorage.removeItem('__ni_rl2_'+loc);}}}catch(e){}setTimeout(tick,1500);}"
+ "if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',function(){setTimeout(tick,1200);});}else{setTimeout(tick,1200);}})();";
const CORE = 'nihon-core-' + VER;
const RUNTIME = 'nihon-rt-' + VER;
const PRECACHE = [
  './',
  'css/style.css?v=n29m',
  'css/china_link.css?v=cn1',
  'css/tiktok_link.css?v=tt4',
  'js/n29_glue.js?v=n29h',
  'js/nihon_ports.js?v=p15',
  'js/nihon_url_guard.js?v=ug3',
  'js/nihon_more.js?v=m7',
  'js/nihon_lang_default.js?v=ld10',
  'js/nihon_polish.js?v=po6',
  'js/nihon_locale_nav.js?v=ln3',
  'js/nihon_gest.js?v=g4',
  'js/nihon_load.js?v=l3',
  'js/nihon_lang_align.js?v=la2',
  'js/nihon_first_visit.js?v=fv22',
  'js/nihon_event_theater.js?v=et12',
  'js/nihon_trace_touch.js?v=tt1',
  'js/nihon_rail_year.js?v=ry1',
  'js/nihon_tap_guard.js?v=tg1',
  'js/nihon_hant_jp.js?v=hj2',
  'js/nihon_layer_lang.js?v=ll1',
  'js/nihon_ja_simp_fix.js?v=jsf1',
  'js/nihon_attr_l10n.js?v=al1',
  'js/nihon_a11y_hidden.js?v=ah1',
  'js/nihon_bio_a11y.js?v=ba2',
  'js/nihon_attr_sync.js?v=as2',
  'js/nihon_pass_ja.js?v=pj2',
  'js/nihon_search_ja.js?v=sj2',
  'js/nihon_legend_delta.js?v=ld9',
  'js/nihon_view_url.js?v=vu1',
  'js/nihon_ui_lang.js?v=ul1',
  'js/nihon_disc_zh.js?v=dz2',
  'js/nihon_brand_fix.js?v=bf2',
  'js/nihon_chronicle_head.js?v=ch2',
  'js/nihon_band_fit.js?v=nb1',
  'js/nihon_band_names.js?v=bn1',
  'js/nihon_band_role.js?v=br1',
  'js/nihon_scrub_eras.js?v=se1',
  'js/nihon_head_sync.js?v=hs1',
  'js/nihon_desc_ja.js?v=dj1',
  'js/nihon_canon_lang.js?v=cl4',
  'js/nihon_topics_i18n.js?v=ti2',
  'js/topic_lang.js?v=tl1',
  'js/nihon_topic_search.js?v=ts4',
  'js/nihon_mobile_hdr.js?v=mh5',
  'js/nihon_seat_chip.js?v=sc1',
  'js/nihon_events_gap.js?v=eg5',
  'js/nihon_clause_pairs.js?v=cp4',
  'js/nihon_en_source.js?v=src2',
  'js/nihon_gene_en.js?v=ge1',
  'js/nihon_placequiz.js?v=pq6',
  'js/nihon_polity_card.js?v=pc1',
  'js/nihon_polity_events.js?v=pe8',
  'js/nihon_passes.js?v=ps1',
  'js/nihon_era_en.js?v=ee1',
  'js/nihon_milestone_en.js?v=me1',
  'js/nihon_bio_en.js?v=be1',
  'js/nihon_event_en.js?v=es1',
  'js/nihon_event_card_fast.js?v=ecf1',
  'js/nihon_place_names_en.js?v=pn2',
  'js/nihon_phase_head_en.js?v=phe1',
  'js/nihon_polity_terms_en.js?v=ptm1',
  'js/nihon_snap_note_en.js?v=sn3',
  'js/nihon_geo_remark_en.js?v=rmk1',
  'js/nihon_license_note_en.js?v=dsl1',
  'js/nihon_note_en.js?v=nte1',
  'js/nihon_note_click.js?v=nck1',
  'js/nihon_ms_en_guard.js?v=msg1',
  'js/nihon_pl_note_en.js?v=pln1',
  'js/nihon_poem_quiz_en.js?v=pq1',
  'js/nihon_search_en.js?v=se1',
  'js/nihon_search_ms_en.js?v=ms3',
  'js/nihon_fullmap.js?v=f2',
  'js/nihon_diag.js?v=d1',
  'js/nihon_polity.js?v=p1',
  'js/nihon_brand.js?v=bd1',
  'js/nihon_neighbor_era.js?v=e2',
  'assets/nihon_wave_crest.webp?v=w5',
  'assets/nihon_sea_foam.webp?v=w4',
  'assets/nihon_sea_mask.webp?v=w4',
  'assets/nihon_relief_merc.webp?v=ja23b',
  'assets/icons/kiku_solid_192.webp'
];

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    const c = await caches.open(CORE);
    await Promise.all(PRECACHE.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.map(function (k) {
      if (k !== CORE && k !== RUNTIME) return caches.delete(k);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith((async function () {
      let res;
      try { res = await fetch(req); }
      catch (err) {
        const c = await caches.open(CORE);
        return (await c.match('./')) || (await c.match('index.html')) || Response.error();
      }
      /* 专题页是静态文章，自带 topic_lang.js，不吃站点级补丁：
         下面的注入是按站点根目录写的相对路径（js/…），在 /topics/ 下会全部 404；
         注入的首帧语言对齐还会拿浏览器语言改写地址栏 lang=，把「繁中进来」改回 zh、
         把英文浏览器顶到 lang=en。这里原样放行。 */
      if (/\/topics\//.test(url.pathname)) return res;
      /* 注入两件事：
         ① 首帧语言对齐：静态页是 <html lang="ja">，带 ?lang=zh / ?lang=en 进来时，
            日语层会在应用启动前按 lang 判成日语、把日文写进史志数据本体。
         ② 页面起来以后兜底：数据被烧成日文而界面是中文/英文时带 lang 重载一次；
            日语界面里被英文补丁顶掉的那三条事件名换回日文；切回日语时地址栏也改回 lang=ja。
         另把 lang_default（首访语言，按浏览器语言定 lang）挂到每一页 —— 它原先只在首访由 first_visit 装上，
         之后换年份进站就没有这层，日语浏览器会被应用默认的英文壳顶掉，再由 locale_nav 把 en 记成偏好。
         另把 data-build 改写成当前 build，免得静态页里那个旧值把版本哨兵顶起来、每个会话白跑一次整页重载。
         另插入首帧英文年号（内联，先于主包装配 year bubble）、史志点击定位脚本、史事名搜索补漏脚本、史事「释/釋」注脚本、繁简互换脚本、史事播报卡、
         图例「较上一帧」行、语言对齐层（三条英文名/地点在首访也换回日文或中文）、史事原文对读、名所关隘、英文年号、英文年表标题、英文人物略传、英文史事卡、英文要地标签与分期名、英文史事注、史事注点击不带动取景、英文年表残行自愈、英文全书面板当期说明、英文分期抬头补漏、英文势力名补译、图例当期说明（33 条快照注，英文界面放出该行）、英文要地地望注与今市名、侧栏许可正文三语、英文史事卡首现快接管、英文年号覆盖权守护、英文俳句挑战卡、英文搜索下拉（地名、史事标题、类型标签、要地名）。
         首访时 nihon_first_visit.js 会按同一批 URL 先补一遍。 */
      try {
        const ct0 = res.headers.get('content-type') || '';
        if (res.ok && ct0.indexOf('text/html') >= 0) {
          const html = await res.text();
          const tag = '<' + 'script>' + ERA_FIX + INLINE_FIX + AZUCHI_FIX + '</' + 'script>'
            + '<' + 'script defer src="js/nihon_lang_default.js?v=ld10"></' + 'script>'
            + '<' + 'script defer src="js/nihon_lang_align.js?v=la2"></' + 'script>'
            + '<' + 'script defer src="js/nihon_focus.js?v=f6"></' + 'script>'
            + '<' + 'script defer src="js/nihon_search_boost.js?v=sb3"></' + 'script>'
            + '<' + 'script defer src="js/nihon_milestone_note.js?v=nt5"></' + 'script>'
            + '<' + 'script defer src="js/nihon_note_click.js?v=nck1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_hant.js?v=ht4"></' + 'script>'
            + '<' + 'script defer src="js/nihon_aria_more.js?v=am6"></' + 'script>'
            + '<' + 'script defer src="js/nihon_attr_l10n.js?v=al1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_a11y_hidden.js?v=ah1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_bio_a11y.js?v=ba2"></' + 'script>'
            + '<' + 'script defer src="js/nihon_attr_sync.js?v=as2"></' + 'script>'
            + '<' + 'script defer src="js/nihon_placequiz.js?v=pq6"></' + 'script>'
            + '<' + 'script defer src="js/nihon_dialog_a11y.js?v=da2"></' + 'script>'
            + '<' + 'script defer src="js/nihon_search_keys.js?v=sk3"></' + 'script>'
            + '<' + 'script defer src="js/nihon_scrub_eras.js?v=se1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_head_sync.js?v=hs1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_desc_ja.js?v=dj1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_canon_lang.js?v=cl4"></' + 'script>'
            + '<' + 'script defer src="js/nihon_polity_card.js?v=pc1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_polity_events.js?v=pe8"></' + 'script>'
            + '<' + 'script defer src="js/nihon_event_theater.js?v=et12"></' + 'script>'
            + '<' + 'script defer src="js/nihon_mobile_hdr.js?v=mh5"></' + 'script>'
            + '<' + 'script defer src="js/nihon_seat_chip.js?v=sc1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_events_gap.js?v=eg5"></' + 'script>'
            + '<' + 'script defer src="js/nihon_clause_pairs.js?v=cp4"></' + 'script>'
            + '<' + 'script defer src="js/nihon_en_source.js?v=src2"></' + 'script>'
            + '<' + 'script defer src="js/nihon_gene_en.js?v=ge1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_passes.js?v=ps1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_era_en.js?v=ee1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_milestone_en.js?v=me1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_bio_en.js?v=be1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_event_en.js?v=es1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_event_card_fast.js?v=ecf1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_place_names_en.js?v=pn2"></' + 'script>'
            + '<' + 'script defer src="js/nihon_phase_head_en.js?v=phe1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_polity_terms_en.js?v=ptm1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_snap_note_en.js?v=sn3"></' + 'script>'
            + '<' + 'script defer src="js/nihon_geo_remark_en.js?v=rmk1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_license_note_en.js?v=dsl1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_note_en.js?v=nte1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_ms_en_guard.js?v=msg1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_pl_note_en.js?v=pln1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_poem_quiz_en.js?v=pq1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_search_en.js?v=se1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_search_ms_en.js?v=ms3"></' + 'script>'
            + '<' + 'script defer src="js/nihon_wall_gh.js?v=wg2"></' + 'script>';
          const out = html.replace(/<head([^>]*)>/i, function (s2) { return s2 + tag; })
            .replace(/data-build=("[^"]*"|'[^']*')/, function () { return 'data-build=' + String.fromCharCode(34) + BUILD + String.fromCharCode(34); });
          if (out !== html) {
            const h = new Headers();
            h.set('content-type', ct0);
            const cc = res.headers.get('cache-control');
            if (cc) h.set('cache-control', cc);
            return new Response(out, { status: res.status, statusText: res.statusText, headers: h });
          }
        }
      } catch (err) {}
      return res;
    })());
    return;
  }

  if (/\.(?:js|css|webp|png|jpg|jpeg|svg|woff2?|mp3|webmanifest)(?:\?|$)/.test(url.pathname + url.search)) {
    e.respondWith((async function () {
      const c = await caches.open(RUNTIME);
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req, { cache: 'reload' });
        if (res && res.status === 200) c.put(req, res.clone());
        return res;
      } catch (err) {
        const core = await caches.open(CORE);
        return (await core.match(req)) || Response.error();
      }
    })());
  }
});
