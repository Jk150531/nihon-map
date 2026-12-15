const VER = 'v155';
var INLINE_FIX = "(function(){try{var m=/[?&]lang=(zh|en)(?:&|$)/.exec(location.search);if(m){document.documentElement.lang=m[1]==='zh'?'zh-CN':'en';}}catch(e){}"
+ "var JA={'Ashikaga Yoshiaki expelled':'足利義昭の追放','Onin War':'応仁の乱','Battle of Sekigahara':'関ヶ原の戦い'};"
+ "var ZH={'Ashikaga Yoshiaki expelled':'足利义昭追放','Onin War':'应仁之乱','Battle of Sekigahara':'关原之战'};"
+ "var K=/[\u3040-\u30ff]/;"
+ "function fixList(){var loc=document.documentElement.getAttribute('data-locale');if(loc!=='ja'&&loc!=='zh')return;var map=loc==='ja'?JA:ZH;var ul=document.getElementById('milestone-list');if(!ul)return;var ls=ul.querySelectorAll('li');for(var i=0;i<ls.length;i++){var n=ls[i];for(var k in map){if(n.textContent.indexOf(k)>=0){n.textContent=n.textContent.split(k).join(map[k]);}}}}"
+ "function burned(){var D=window.DYNASTY_DATA;if(!D)return false;var L=D.length?D:Object.keys(D).map(function(k){return D[k]});for(var i=0;i<L.length;i++){var ms=L[i]&&L[i].milestones;if(!ms||!ms.length)continue;for(var j=0;j<ms.length;j++){if(ms[j]&&K.test(String(ms[j].headline||'')))return true}return false}return false}"
+ "function tick(){try{fixList();var loc=document.documentElement.getAttribute('data-locale');if(loc==='ja'){var uj=new URL(location.href);var vj=uj.searchParams.get('lang');if(vj&&vj!=='ja'){uj.searchParams.set('lang','ja');history.replaceState(history.state,'',uj.toString());}}if(loc==='zh'||loc==='en'){if(burned()){var key='__ni_rl2_'+loc;var n=+(sessionStorage.getItem(key)||0);if(n<3){sessionStorage.setItem(key,String(n+1));var u=new URL(location.href);u.searchParams.set('lang',loc);location.replace(u.toString());return;}}else{sessionStorage.removeItem('__ni_rl2_'+loc);}}}catch(e){}setTimeout(tick,1500);}"
+ "if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',function(){setTimeout(tick,1200);});}else{setTimeout(tick,1200);}})();";
const CORE = 'nihon-core-' + VER;
const RUNTIME = 'nihon-rt-' + VER;
const PRECACHE = [
  './',
  'css/style.css?v=n29f',
  'css/china_link.css?v=cn1',
  'css/tiktok_link.css?v=tt4',
  'js/n29_glue.js?v=n29h',
  'js/nihon_ports.js?v=p6',
  'js/nihon_more.js?v=m3',
  'js/nihon_lang_default.js?v=ld6',
  'js/nihon_polish.js?v=po3',
  'js/nihon_locale_nav.js?v=ln3',
  'js/nihon_gest.js?v=g3',
  'js/nihon_load.js?v=l3',
  'js/nihon_lang_align.js?v=la2',
  'js/nihon_first_visit.js?v=fv15',
  'js/nihon_event_theater.js?v=et12',
  'js/nihon_legend_delta.js?v=ld2',
  'js/nihon_mobile_hdr.js?v=mh4',
  'js/nihon_seat_chip.js?v=sc1',
  'js/nihon_events_gap.js?v=eg5',
  'js/nihon_clause_pairs.js?v=cp1',
  'js/nihon_passes.js?v=ps1',
  'js/nihon_era_en.js?v=ee1',
  'js/nihon_milestone_en.js?v=me1',
  'js/nihon_bio_en.js?v=be1',
  'js/nihon_event_en.js?v=es1',
  'js/nihon_place_names_en.js?v=pn2',
  'js/nihon_phase_head_en.js?v=phe1',
  'js/nihon_polity_terms_en.js?v=ptm1',
  'js/nihon_geo_remark_en.js?v=rmk1',
  'js/nihon_note_en.js?v=nte1',
  'js/nihon_note_click.js?v=nck1',
  'js/nihon_ms_en_guard.js?v=msg1',
  'js/nihon_pl_note_en.js?v=pln1',
  'js/nihon_fullmap.js?v=f1',
  'js/nihon_diag.js?v=d1',
  'js/nihon_polity.js?v=p1',
  'js/nihon_brand.js?v=bd1',
  'js/nihon_neighbor_era.js?v=e1',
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
      /* 注入两件事：
         ① 首帧语言对齐：静态页是 <html lang="ja">，带 ?lang=zh / ?lang=en 进来时，
            日语层会在应用启动前按 lang 判成日语、把日文写进史志数据本体。
         ② 页面起来以后兜底：数据被烧成日文而界面是中文/英文时带 lang 重载一次；
            日语界面里被英文补丁顶掉的那三条事件名换回日文；切回日语时地址栏也改回 lang=ja。
         另插入史志点击定位脚本、史事名搜索补漏脚本、史事「释/釋」注脚本、繁简互换脚本、史事播报卡、
         图例「较上一帧」行、语言对齐层（三条英文名/地点在首访也换回日文或中文）、史事原文对读、名所关隘、英文年号、英文年表标题、英文人物略传、英文史事卡、英文要地标签与分期名、英文史事注、史事注点击不带动取景、英文年表残行自愈、英文全书面板当期说明、英文分期抬头补漏、英文势力名补译、英文要地地望注与今市名。
         首访时 nihon_first_visit.js 会按同一批 URL 先补一遍。 */
      try {
        const ct0 = res.headers.get('content-type') || '';
        if (res.ok && ct0.indexOf('text/html') >= 0) {
          const html = await res.text();
          const tag = '<' + 'script>' + INLINE_FIX + '</' + 'script>'
            + '<' + 'script defer src="js/nihon_lang_align.js?v=la2"></' + 'script>'
            + '<' + 'script defer src="js/nihon_focus.js?v=f4"></' + 'script>'
            + '<' + 'script defer src="js/nihon_search_boost.js?v=sb1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_milestone_note.js?v=nt5"></' + 'script>'
            + '<' + 'script defer src="js/nihon_note_click.js?v=nck1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_hant.js?v=ht1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_event_theater.js?v=et12"></' + 'script>'
            + '<' + 'script defer src="js/nihon_legend_delta.js?v=ld2"></' + 'script>'
            + '<' + 'script defer src="js/nihon_mobile_hdr.js?v=mh4"></' + 'script>'
            + '<' + 'script defer src="js/nihon_seat_chip.js?v=sc1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_events_gap.js?v=eg5"></' + 'script>'
            + '<' + 'script defer src="js/nihon_clause_pairs.js?v=cp1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_passes.js?v=ps1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_era_en.js?v=ee1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_milestone_en.js?v=me1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_bio_en.js?v=be1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_event_en.js?v=es1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_place_names_en.js?v=pn2"></' + 'script>'
            + '<' + 'script defer src="js/nihon_phase_head_en.js?v=phe1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_polity_terms_en.js?v=ptm1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_geo_remark_en.js?v=rmk1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_note_en.js?v=nte1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_ms_en_guard.js?v=msg1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_pl_note_en.js?v=pln1"></' + 'script>'
            + '<' + 'script defer src="js/nihon_wall_gh.js?v=wg2"></' + 'script>';
          const out = html.replace(/<head([^>]*)>/i, function (s2) { return s2 + tag; });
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
