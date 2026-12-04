/* 日本分支覆盖层：在 app.js 之前替换中国数据 */
(function(){
'use strict';

window.DYNASTY_DATA = [
{"key":"wa","title":"倭国","badge":"古坟","fromYear":250,"toYear":592,"focusYear":350,"tint":"#8a977f","seat":"大和（邪馬台国）",
"summary":"三世纪至六世纪，列岛未成一统。畿内大和势力渐次抬头，吉備、出雲、筑紫、毛野诸国造并立；东国与北陆多为未服之地，东北称虾夷。此期无律令国界，图中色块据《三国志·魏志倭人传》《古事记》《日本书纪》与考古分布示意，非精确疆界。",
"phases":[{"until": 530, "snap": "s_wa_350", "overview": "古坟中期 · 邪马台与诸国造"}, {"until": 592, "snap": "s_wa_530", "overview": "雄略 · 氏姓制"}],"milestones":[
{"year":239,"headline":"卑弥呼遣使诣魏","note":"邪马台国女王卑弥呼遣使至带方郡，魏明帝封「亲魏倭王」，赐金印紫绶。此为列岛与中原王朝最早的确切通使记录。","site":"邪馬台国","siteCoords":[[135.83,34.55]]},
{"year":391,"headline":"倭五王遣使南朝","note":"五世纪倭王赞、珍、济、兴、武相继遣使南朝宋，求封「安东大将军」，倭国之名始见于中国正史纪年。","site":"平城京","siteCoords":[[135.76,34.68]]},
{"year":512,"headline":"任那经营","note":"倭势力介入朝鲜半岛南部任那，与百济、新罗相争；畿内豪族以渡海经略为权力来源。","site":"難波宮","siteCoords":[[135.5,34.6]]},
{"year":552,"headline":"佛教传入","note":"百济圣明王献佛像与经论于大和朝廷，佛教自此东传，苏我氏与物部氏围绕奉佛展开政争。","site":"平城京","siteCoords":[[135.76,34.68]]},
{"year":587,"headline":"苏我氏灭物部氏","note":"苏我马子灭物部守屋，佛教得以外护，大和朝廷的氏姓贵族格局重编。","site":"平城京","siteCoords":[[135.76,34.68]]}]},

{"key":"asuka","title":"飞鸟","badge":"律令","fromYear":592,"toYear":710,"focusYear":672,"tint":"#a8906e","seat":"飛鳥（大和）· 難波（摂津）",
"summary":"推古朝遣隋使通好，佛教东传；大化改新废部民制、行公地公民，壬申之乱后天武朝集权。大宝元年（701）律令厘定五畿七道六十八国，国界大体沿用至明治，本图自此前推。",
"phases":[{"until": 672, "snap": "s_asuka_600", "overview": "推古 · 遣隋使与佛教东传"}, {"until": 701, "snap": "s_asuka_672", "overview": "壬申之乱 · 天武朝集权"}, {"until": 710, "snap": "s_asuka_701", "overview": "大宝律令 · 国郡里制"}],"milestones":[
{"year":593,"headline":"圣德太子摄政","note":"厩户皇子（圣德太子）摄政，定冠位十二阶、十七条宪法，遣隋使小野妹子通好，以佛教与律令整备国政。","site":"飛鳥","siteCoords":[[135.82,34.48]]},
{"year":645,"headline":"大化改新","note":"中大兄皇子与中臣镰足诛苏我入鹿，改元大化，废部民制、行公地公民，设国司，日本始有律令国家之雏形。","site":"飛鳥","siteCoords":[[135.82,34.48]]},
{"year":663,"headline":"白村江之战","note":"倭军援百济，于白村江为唐罗联军所败，势力退出朝鲜半岛，转而固守本土，国防重心西移筑大宰府。","site":"大宰府","siteCoords":[[130.52,33.51]]},
{"year":672,"headline":"壬申之乱","note":"大海人皇子起兵于吉野，破大友皇子于近江，即位为天武天皇，皇权集中，八色姓与律令编纂并进。","site":"吉野","siteCoords":[[135.85,34.4]]},
{"year":701,"headline":"大宝律令","note":"刑部亲王、藤原不比等撰大宝律令，定五畿七道六十八国，国郡里制确立，令制国界自此大体沿袭至明治。","site":"藤原京","siteCoords":[[135.81,34.5]]}]},

{"key":"nara","title":"奈良","badge":"天平","fromYear":710,"toYear":794,"focusYear":750,"tint":"#c4a986","seat":"平城京（大和）",
"summary":"元明天皇迁都平城京，仿唐长安坊制。圣武天皇诏诸国建国分寺，正仓院与天平文化鼎盛；东北设多贺城、出羽柵，坂上田村麻吕征夷，胆沢城置镇，虾夷地仍在化外。",
"phases":[{"until": 794, "snap": "s_nara_750", "overview": "天平 · 国分寺与城柵"}],"milestones":[
{"year":710,"headline":"迁都平城京","note":"元明天皇迁都平城京，仿唐长安左京右京坊制，律令国家体制完备，日本进入奈良时代。","site":"平城京","siteCoords":[[135.79,34.69]]},
{"year":724,"headline":"多贺城筑城","note":"按察使大野东人筑多贺城，置陆奥镇守府，东北经营以城柵为节点渐次北进。","site":"陸奥国府","siteCoords":[[141.01,38.3]]},
{"year":741,"headline":"国分寺建立","note":"圣武天皇诏诸国建国分寺、国分尼寺，以佛法护国，列岛寺院网络自此成形。","site":"東大寺","siteCoords":[[135.84,34.69]]},
{"year":752,"headline":"东大寺大佛开眼","note":"东大寺卢舍那大佛开眼供养，天平文化达于顶点，正仓院宝物与遣唐使交流并盛。","site":"東大寺","siteCoords":[[135.84,34.69]]},
{"year":794,"headline":"迁都平安京","note":"桓武天皇迁都平安京，奈良旧都降为南都，日本都城格局自此千余年不易。","site":"平安京","siteCoords":[[135.76,35.01]]}]},

{"key":"heian","title":"平安","badge":"院政","fromYear":794,"toYear":1185,"focusYear":1050,"tint":"#bc8960","seat":"平安京（山城）",
"summary":"桓武迁都平安京，律令制渐弛，庄园与国司受领并起。摄关政治、院政相继；前九年、后三年之役后奥州藤原氏据陆奥出羽，平泉为政。治承寿永之际源平争乱，平家据西国，源氏据东国。",
"phases":[{"until": 1050, "snap": "s_heian_900", "overview": "延喜 · 国司受领制"}, {"until": 1180, "snap": "s_heian_1050", "overview": "院政 · 奥州藤原氏据平泉"}, {"until": 1185, "snap": "s_heian_1180", "overview": "治承寿永 · 源平争乱"}],"milestones":[
{"year":794,"headline":"迁都平安京","note":"桓武天皇迁都，平安时代启幕；律令制渐弛，庄园与受领制并起。","site":"平安京","siteCoords":[[135.76,35.01]]},
{"year":858,"headline":"摄关政治确立","note":"藤原良房以外戚摄政，其子基经为关白，摄关政治成形，藤原氏与皇室婚姻网络成权力枢纽。","site":"平安京","siteCoords":[[135.76,35.01]]},
{"year":1051,"headline":"前九年之役","note":"源赖义受命讨陆奥安倍氏，苦战九年而定；其子义家继平后三年之役，奥州诸豪渐服。","site":"平泉","siteCoords":[[141.11,39.0]]},
{"year":1086,"headline":"院政开始","note":"白河上皇让位而仍掌权，院政与摄关并立，平安后期政治转入院厅主导。","site":"平安京","siteCoords":[[135.76,35.01]]},
{"year":1160,"headline":"平治之乱","note":"源义朝与平清盛相攻，义朝败死，平家独揽朝政；源氏孤儿赖朝流伊豆，为日后举兵之始。","site":"平安京","siteCoords":[[135.76,35.01]]},
{"year":1180,"headline":"源平争乱","note":"以仁王举兵，源氏诸流并起；平家据西国，源氏据东国，富士川、一之谷诸战接连。","site":"鎌倉","siteCoords":[[139.55,35.32]]}]},

{"key":"kamakura","title":"鎌倉","badge":"幕府","fromYear":1185,"toYear":1333,"focusYear":1274,"tint":"#859873","seat":"鎌倉（相模）",
"summary":"源赖朝受封征夷大将军，置守护地头，御家人制确立。承久之乱后幕府置六波羅探题监视朝廷；文永、弘安两役拒元。元弘三年新田义贞陷镰仓，得宗北条氏灭亡。",
"phases":[{"until": 1274, "snap": "s_kamakura_1221", "overview": "承久之乱 · 幕府隆盛"}, {"until": 1333, "snap": "s_kamakura_1274", "overview": "文永之役 · 元寇与异国警固"}, {"until": 1336, "snap": "s_kamakura_1333", "overview": "元弘 · 幕府灭亡与建武新政"}],"milestones":[
{"year":1185,"headline":"守护地头设置","note":"源赖朝灭平家后奏请设置守护、地头，全国武士土地支配体制确立，幕府权力制度化。","site":"鎌倉","siteCoords":[[139.55,35.32]]},
{"year":1192,"headline":"征夷大将军","note":"赖朝受封征夷大将军，镰仓幕府正式成立，朝廷与幕府二元并存。","site":"鎌倉","siteCoords":[[139.55,35.32]]},
{"year":1221,"headline":"承久之乱","note":"后鸟羽上皇举兵讨幕失败，幕府废立天皇、置六波羅探题监视朝廷，公武关系逆转。","site":"平安京","siteCoords":[[135.76,35.01]]},
{"year":1274,"headline":"文永之役","note":"元军自高丽渡海攻对马、壹岐，登陆博多湾，遭暴风雨与日军抗击而退；幕府设异国警固番役。","site":"對馬国府","siteCoords":[[129.3,34.2]]},
{"year":1281,"headline":"弘安之役","note":"元再兴大军来袭，于博多湾外遭台风覆没，日本免于登陆战；此后神国思想与御家人制财政危机并起。","site":"博多","siteCoords":[[130.4,33.59]]},
{"year":1333,"headline":"镰仓陷落","note":"新田义贞自稻村崎攻入镰仓，北条高时自尽，得宗政权灭亡，建武新政启幕。","site":"鎌倉","siteCoords":[[139.55,35.32]]}]},

{"key":"nanbokucho","title":"南北朝","badge":"両朝","fromYear":1336,"toYear":1467,"focusYear":1350,"tint":"#9fa9bc","seat":"京都（山城）· 吉野（大和）",
"summary":"足利尊氏另立北朝于京都，后醍醐奔吉野，两朝并立近六十年。观应扰乱中幕府内讧，守护领国化；应永年间南北朝合一，足利义满掌权，管领细川、斯波、畠山三家轮执。",
"phases":[{"until": 1400, "snap": "s_nanboku_1350", "overview": "南北朝并立 · 观应之扰"}, {"until": 1467, "snap": "s_muromachi_1400", "overview": "応永 · 室町安定期与守护领国"}],"milestones":[
{"year":1336,"headline":"南北朝分立","note":"足利尊氏入京立光明天皇，后醍醐奔吉野开南朝，两朝对峙近六十年。","site":"平安京","siteCoords":[[135.76,35.01]]},
{"year":1339,"headline":"后醍醐崩御","note":"南朝后醍醐天皇崩于吉野，北畠亲房撰《神皇正统记》，南朝以正统自任。","site":"吉野","siteCoords":[[135.85,34.4]]},
{"year":1392,"headline":"南北朝合一","note":"足利义满促南朝后龟山让位，两朝合一，室町幕府权威达于顶点。","site":"平安京","siteCoords":[[135.76,35.01]]},
{"year":1404,"headline":"日明勘合贸易","note":"足利义满受明册封为「日本国王」，勘合贸易开通，铜钱与宋明文物输入，北山文化兴盛。","site":"花の御所","siteCoords":[[135.76,35.03]]},
{"year":1467,"headline":"应仁之乱","note":"细川胜元与山名宗全以将军继嗣之争开战，京都化为焦土，守护大名领国化，战国时代启幕。","site":"平安京","siteCoords":[[135.76,35.01]]}]},

{"key":"sengoku","title":"戦国","badge":"乱世","fromYear":1467,"toYear":1573,"focusYear":1560,"tint":"#c29f7e","seat":"京都（山城）· 各据其国",
"summary":"应仁之乱后幕府权威尽失，守护代与国人崛起，下克上成风。细川、大内、尼子、武田、北条诸氏各据一方；永禄三年织田信长破今川义元于桶狭间，天正元年追放足利义昭，室町幕府终结。",
"phases":[{"until": 1493, "snap": "s_sengoku_1467", "overview": "应仁 · 应仁之乱与守护领国化"}, {"until": 1502, "snap": "s_sengoku_1493", "overview": "明应 · 明应之政变"}, {"until": 1520, "snap": "s_sengoku_1500", "overview": "永正 · 战国乱世与下克上"}, {"until": 1545, "snap": "s_sengoku_1520", "overview": "大永 · 管领失坠与群雄割据"}, {"until": 1560, "snap": "s_sengoku_1545", "overview": "天文 · 铁炮传来与下克上"}, {"until": 1568, "snap": "s_sengoku_1560", "overview": "永禄 · 桶狭间与群雄并立"}, {"until": 1573, "snap": "s_sengoku_1568", "overview": "永禄十一年 · 信長入京"}],"milestones":[
{"year":1493,"headline":"明应政变","note":"细川政元废将军义材，改立义澄，幕府沦为管领傀儡，战国乱世全面展开。","site":"平安京","siteCoords":[[135.76,35.01]]},
{"year":1543,"headline":"铁炮传入","note":"葡萄牙人漂至种子岛，传入火绳枪；铁炮与铁炮足轻渐次改变战法，城郭由土垒转石垣。","site":"薩摩国府","siteCoords":[[130.95,30.75]]},
{"year":1555,"headline":"严岛之战","note":"毛利元就破陶晴贤于严岛，安艺毛利氏崛起为西国霸主。","site":"安芸国府","siteCoords":[[132.2,34.3]]},
{"year":1560,"headline":"桶狭间之战","note":"织田信长以寡击众，于桶狭间袭杀今川义元，东海格局逆转，织田势力抬头。","site":"尾張国府","siteCoords":[[136.9,35.1]]},
{"year":1568,"headline":"信长入京","note":"织田信长拥足利义昭入京都，挟将军以号令诸国，天下布武之局初成。","site":"平安京","siteCoords":[[135.76,35.01]]},
{"year":1573,"headline":"足利义昭追放","note":"信长逐足利义昭出京，室町幕府灭亡，安土桃山时代启幕。","site":"山城国府","siteCoords":[[135.75,35.01]]}]},

{"key":"azuchi","title":"安土桃山","badge":"統一","fromYear":1573,"toYear":1603,"focusYear":1590,"tint":"#cba377","seat":"安土（近江）· 大坂（摂津）· 伏見（山城）",
"summary":"信长荡平畿内，毛利、武田、北条犹为劲敌；天正十年本能寺之变，羽柴秀吉中国大返还继承其业。天正十八年平定小田原，全国统一；庆长三年秀吉殁，五大老五奉行并立，德川家康移封关东。",
"phases":[{"until": 1582, "snap": "s_sengoku_1573", "overview": "天正 · 织田畿内一统"}, {"until": 1585, "snap": "s_azuchi_1575", "overview": "天正三年 · 长篠之战"}, {"until": 1590, "snap": "s_azuchi_1582", "overview": "天正十年 · 本能寺与山崎"}, {"until": 1598, "snap": "s_azuchi_1590", "overview": "天正十八 · 小田原与全国统一"}, {"until": 1603, "snap": "s_azuchi_1598", "overview": "庆长之役 · 五大老体制"}],"milestones":[
{"year":1575,"headline":"长篠之战","note":"织田德川联军以铁炮队破武田骑马队，战国战法转向火器密集射击，城郭与军队编制随之革新。","site":"遠江国府","siteCoords":[[137.6,34.9]]},
{"year":1582,"headline":"本能寺之变","note":"明智光秀弑织田信长于本能寺，羽柴秀吉自中国地方急返，山崎之战破光秀，承织田霸业。","site":"山城国府","siteCoords":[[135.75,35.0]]},
{"year":1583,"headline":"贱岳之战","note":"秀吉破柴田胜家，织田旧部归附，畿内一统，大坂城筑成。","site":"安土城","siteCoords":[[136.1,35.4]]},
{"year":1590,"headline":"小田原征伐","note":"秀吉动员二十余万围小田原，北条氏政降，关东入版，全国统一之形确立；诸大名移封与检地并行。","site":"小田原城","siteCoords":[[139.15,35.25]]},
{"year":1592,"headline":"文禄之役","note":"秀吉遣军侵朝鲜，名护屋为出兵本营；明军援朝，战事胶着六年，诸大名负担沉重。","site":"名護屋城","siteCoords":[[129.87,33.53]]},
{"year":1598,"headline":"秀吉殁","note":"秀吉崩于伏见城，五大老五奉行体制成立，德川家康移封关东八国，权力真空引发关原之战。","site":"伏見城","siteCoords":[[135.78,34.93]]}]},

{"key":"nihon","title":"江戸","badge":"幕藩","fromYear":1603,"toYear":1868,"focusYear":1868,"tint":"#7b8770","seat":"江戸（武蔵）· 大坂（摂津）· 京（山城）",
"summary":"庆长八年德川家康开幕江户，至明治元年（1868）王政复古，二百六十余年间日本行幕藩体制。全国划五畿七道，置六十八国（含壹岐、对马），另虾夷地十国与琉球。国为律令制以来的古行政区分，实际治权归藩；幕末全国二百六十余藩，表高约四千万石。国界自大宝律令（701）厘定后大体沿袭至明治废藩置县，故以幕末为断代基准。",
"phases":[{"until": 1700, "snap": "s_nihon_1603", "overview": "庆长八年 · 德川开幕，幕藩体制初立"}, {"until": 1780, "snap": "s_nihon_1700", "overview": "元禄 · 锁国秩序下的列岛"}, {"until": 1840, "snap": "s_nihon_1780", "overview": "天明 · 田沼时代与天明饥馑"}, {"until": 1867, "snap": "s_nihon_1840", "overview": "天保 · 内忧外患与海防论"}, {"until": 1868.5, "snap": "s_nihon_1868", "overview": "幕末 · 黑船来航与大政奉还"}],"milestones":[
{"year":1600,"headline":"关原之战","note":"德川家康于关原破石田三成，西军瓦解，天下归于德川，诸大名改易与减封自此展开。","site":"美濃国府","siteCoords":[[136.35,35.37]]},
{"year":1603,"headline":"江户开幕","note":"家康受封征夷大将军，江户幕府成立，幕藩体制与五畿七道六十八国之名并用。","site":"江戸","siteCoords":[[139.7,35.69]]},
{"year":1639,"headline":"锁国完成","note":"幕府禁葡萄牙船来航，仅长崎一港对荷兰、中国通商，锁国体制确立二百余年。","site":"肥前国府","siteCoords":[[129.87,32.75]]},
{"year":1707,"headline":"宝永喷发","note":"富士山宝永大喷发，火山灰落于江户，饥馑与地震频仍，幕府财政与救灾能力受考验。","site":"伊豆国府","siteCoords":[[138.73,35.36]]},
{"year":1853,"headline":"黑船来航","note":"佩里舰队入浦贺，叩关要求开国；翌年《日美亲善条约》签订，锁国体制崩解。","site":"安房国府","siteCoords":[[139.87,35.26]]},
{"year":1868,"headline":"大政奉还","note":"德川庆喜奉还政权，王政复古；戊辰战争后废藩置县，令制国名自此转为地理称谓。","site":"平安京","siteCoords":[[135.76,35.01]]}]},

{"key":"meiji","title":"明治","badge":"维新","fromYear":1868,"toYear":1912,"focusYear":1889,"tint":"#98ab93","seat":"東京（武蔵）· 京都（山城）",
"summary":"明治元年王政复古，二年版籍奉还，四年废藩置县，全国三府七十二县，令制国名自此转为地理称谓。北海道设开拓使，明治十二年改琉球为冲绳县；二十二年颁大日本帝国宪法，市町村制施行。图中府县色块以明治二十二年四十七县界示意。",
"phases":[{"until": 1871, "snap": "s_meiji_1869", "overview": "明治二年 · 版籍奉还"}, {"until": 1889, "snap": "s_meiji_1871", "overview": "明治四年 · 废藩置县"}, {"until": 1912, "snap": "s_meiji_1889", "overview": "明治二十二年 · 立宪与市町村制"}],"milestones":[
{"year":1868,"headline":"王政复古","note":"明治天皇颁五条誓文，迁都东京；戊辰战争讨平东北诸藩，旧幕府体制终结。","site":"平安京","siteCoords":[[135.76,35.01]]},
{"year":1869,"headline":"版籍奉还","note":"诸藩奉还版籍，知藩事由中央任命；北海道设开拓使，虾夷地正式纳入行政体系。","site":"江戸","siteCoords":[[139.7,35.69]]},
{"year":1871,"headline":"废藩置县","note":"全国废藩置县，设三府七十二县，令制国界失去行政意义，转为地理与史地称谓。","site":"江戸","siteCoords":[[139.7,35.69]]},
{"year":1877,"headline":"西南战争","note":"西乡隆盛举兵于鹿儿岛，为政府军所平，土族叛乱终结，中央集权与征兵制确立。","site":"薩摩国府","siteCoords":[[130.55,31.6]]},
{"year":1889,"headline":"明治宪法","note":"颁大日本帝国宪法，设帝国议会；市町村制施行，地方自治与近代行政成型。","site":"江戸","siteCoords":[[139.7,35.69]]},
{"year":1895,"headline":"下关条约","note":"甲午战后签《马关条约》，割台湾；日本由岛国转向帝国，列岛行政体系亦随之扩张。","site":"豊前国府","siteCoords":[[130.95,33.95]]}]}
];

window.SETTLEMENTS_DATA = window.SETTLEMENTS_DATA || {};
window.RAILWAY_STATIONS = [];
window.CORRIDOR_DATA = [];
window.PROVINCE_OUTLINES = [];
window.HYDRO_DATA = { rivers: [], lakes: [], labels: [], paleoSea: [] };
window.ATLAS_FULL_SNAPSHOTS_LOADED = true;

/* title-guard: 防止框架按中国 SEO 常量回写标题 */
(function(){
function wantTitle(){
var lg = document.documentElement.lang || 'zh-CN';
if (lg === 'en') return 'Japanese Historical Atlas · Wa 250 to Meiji 1912';
if (lg === 'ja') return '日本歴史地図 · 倭から明治（五畿七道・令制国）';
return '日本历史地图 · 倭国至明治（五畿七道 · 令制国）';
}
function fix(){ var T = wantTitle(); if(document.title !== T) document.title = T; }
var obs = new MutationObserver(function(){ fix(); });
document.addEventListener('DOMContentLoaded', function(){
  fix();
  var h = document.querySelector('head');
  if(h) obs.observe(h, {subtree:true, childList:true, characterData:true});
  setInterval(fix, 1200);
});
})();

})();
