# -*- coding: utf-8 -*-
"""RAIN 香水详情页 —— 全量重生成
数据源：直接从 build-final.py 导入（最可靠）
模板：超大中文名 Hero + 香调金字塔(Ⅰ/Ⅱ/Ⅲ) + 书页注记式叙事 + 金字塔渐显
"""
import json, re, os, importlib.util, types

ROOT = os.path.dirname(os.path.abspath(__file__))

# ═══════════════════════════════════════════
# 数据：从 build-final.py 导入
# ═══════════════════════════════════════════
spec = importlib.util.spec_from_file_location("bf", os.path.join(ROOT, "build-final.py"))
bf = types.ModuleType("bf")
spec.loader.exec_module(bf)

WORLD = [
    ('01','Pause','脉搏','粉红胡椒 · 藏红花 · 柑橘','土耳其玫瑰 · 五月玫瑰 · 番红花','麝香 · 琥珀 · 檀木'),
    ('02','Our Melody','共鸣','五月玫瑰 · 藏红花 · 荔枝','土耳其玫瑰 · 沉香 · 广藿香','琥珀 · 麝香 · 乳香'),
    ('03','Last Word','明日','杜松 · 柏树 · 柠檬皮','雪松 · 苔藓 · 冷杉香脂','檀木 · 香根草 · 琥珀种子'),
    ('04','Respiration','光合','绿叶 · 佛手柑 · 露水','铃兰 · 白茶 · 蕨类','白麝香 · 雪松木'),
    ('05','Rising Sunset','潮汐','海盐 · 柑橘 · 粉红胡椒','紫罗兰叶 · 鸢尾 · 鼠尾草','浮木 · 龙涎香 · 橡苔'),
    ('06','Past Dream','旧心事','焚香 · 佛手柑 · 红茶','鸢尾 · 纸莎草 · 紫罗兰','檀木 · 香草 · 麝香'),
    ('07','Prejudice','我独我','藏红花 · 粉红胡椒 · 孜然','大马士革玫瑰 · 沉香 · 没药','皮革 · 琥珀 · 劳丹脂'),
]

SERIES = [
    ('sojourn', '驻足苦旅', bf.sojourn),
    ('world', '世界之色', WORLD),
    ('feast', '灵感盛宴', bf.feast),
    ('cosmos', '宙宇寰星', bf.cosmos),
    ('seasons', '四季所生', bf.seasons_data),
    ('after', '雨后', bf.after),
]

COLLECTION = ['Figment','Adorn','Tonight','Entropy','Migration','Renew']

def _slug(en):
    return en.replace('&','and').replace(' ','-').replace("'",'').lower()

def load_bottle_map():
    """读取首页的唯一瓶图映射，避免详情页另建一份容易漂移的数据。"""
    homepage_path = os.path.join(ROOT, 'index.html')
    with open(homepage_path, 'r', encoding='utf-8') as f:
        homepage = f.read()
    match = re.search(r'<script id="perfumeBottleMap" type="application/json">([\s\S]*?)</script>', homepage)
    if not match:
        raise RuntimeError('index.html 中未找到 perfumeBottleMap')
    bottle_map = json.loads(match.group(1))
    if len(bottle_map) != 39:
        raise RuntimeError(f'perfumeBottleMap 应为 39 款，实际为 {len(bottle_map)} 款')
    return bottle_map

def rain_tag(en, pid, cn):
    """从叙事提取雨落标签"""
    items = bf.NARRATIVES.get(pid, {}).get('items', [])
    for item in items:
        if len(item) == 4:
            # collection: (cn, en, tag, text)
            if item[0] == cn:
                return bf.collection_rain(en)
        else:
            # 常规: (en, cn, text)
            if item[0] == en:
                m = re.search(r'rain-fall">([^<]+)</em>', item[2])
                return m.group(1) if m else ''
    return ''

def narrative_html(en, pid, cn):
    items = bf.NARRATIVES.get(pid, {}).get('items', [])
    for item in items:
        if len(item) == 4:
            if item[0] == cn:
                return item[3]
        else:
            if item[0] == en:
                return item[2]
    return ''

def chips_html(name_key):
    """从 PRODUCT_NOTES 生成香料解析 chips"""
    chips = bf.PRODUCT_NOTES.get(name_key, [])
    out = ''
    for note_name, note_desc in chips:
        out += f'<div class="chip"><div class="chip-name">{note_name}</div><div class="chip-desc">{note_desc}</div></div>'
    return out

def family_cn(note):
    return bf.NOTE_FAMILY_CN.get(bf.note_family(note), '')

# ═══════════════════════════════════════════
# 模板（CSS / 导航 / JS）
# ═══════════════════════════════════════════
CSS = '''<style>:root{--bg:#f8efe0;--bg2:#fbf3e4;--ink:#2a241a;--ink2:#5c5750;--ink3:#8a857b;--gold:#b8943e;--gold-l:#d4b660;--gold-d:#8b691e}*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}html{scroll-behavior:smooth;font-size:16px}body{font-family:'Inter','Noto Serif SC',sans-serif;background:var(--bg);color:var(--ink);line-height:1.6;-webkit-font-smoothing:antialiased;overflow-x:hidden}a{text-decoration:none}
.top-nav{position:fixed;top:0;left:0;right:0;z-index:200;padding:1rem 3rem;display:flex;justify-content:space-between;align-items:center;background:rgba(248,239,224,.6);backdrop-filter:blur(30px);-webkit-backdrop-filter:blur(30px);border-bottom:1px solid rgba(184,148,62,.08)}
.top-nav-brand{display:flex;align-items:center;color:var(--ink);transition:color .4s}.top-nav-brand:hover{color:var(--gold)}
.nav-logo-svg{flex-shrink:0}
.top-nav-links{display:flex;gap:2rem;list-style:none}
.top-nav-links a{color:var(--ink3);font-family:'Inter',sans-serif;font-size:.58rem;letter-spacing:.2em;transition:color .4s;position:relative}
.top-nav-links a:hover{color:var(--gold)}
.top-nav-links a::after{content:'';position:absolute;bottom:-5px;left:50%;width:3px;height:3px;border-radius:50%;background:var(--gold);transform:translateX(-50%) scale(0);transition:transform .35s}
.top-nav-links a:hover::after{transform:translateX(-50%) scale(1)}
@media(max-width:768px){.top-nav{padding:.9rem 1.2rem}.top-nav-links{display:none}.nav-logo-svg{width:120px;height:29px}}
/* ══ Hero ══ */
.hero{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;text-align:center;padding:clamp(6.5rem,14vh,9rem) 1.5rem clamp(6rem,14vh,8rem);background:radial-gradient(58% 44% at 72% 18%,rgba(212,182,96,.1),transparent 62%),radial-gradient(46% 38% at 26% 68%,rgba(184,148,62,.08),transparent 60%),var(--bg)}
.hero::before{content:'';position:absolute;top:0;left:50%;width:1px;height:clamp(3rem,10vh,6rem);background:linear-gradient(180deg,var(--gold-l),rgba(212,182,96,0));opacity:.65;transform:translateX(-50%)}
.hero-kicker{display:inline-flex;align-items:center;gap:.9rem;font-family:'Inter',sans-serif;font-size:.62rem;font-weight:500;letter-spacing:.42em;text-transform:uppercase;color:var(--gold-d);margin-bottom:clamp(1.6rem,4vh,2.4rem)}
.hero-kicker::before,.hero-kicker::after{content:'';width:2rem;height:1px;background:var(--gold-l);opacity:.8}
.hero-cn{font-family:'Noto Serif SC',serif;font-weight:600;font-size:clamp(2.2rem,7vw,3.2rem);letter-spacing:.08em;line-height:1.05;color:var(--ink)}
.hero-en{font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-weight:400;font-size:clamp(1.2rem,3vw,1.6rem);letter-spacing:.05em;color:var(--gold-d);opacity:.72;margin-top:.9rem}
.hero-gold{width:3rem;height:1px;background:var(--gold);opacity:.7;margin:1.9rem auto 0}
.hero-rain{font-family:'Noto Serif SC',serif;font-style:italic;font-weight:300;font-size:clamp(.95rem,2vw,1.1rem);letter-spacing:.06em;color:var(--gold);margin-top:1.4rem}
.hero-tags{display:flex;flex-wrap:wrap;justify-content:center;gap:.6rem;margin-top:1.8rem}
.hero-tag{font-family:'Inter','Noto Serif SC',sans-serif;font-size:.6rem;font-weight:500;letter-spacing:.08em;color:var(--ink3);padding:.4rem 1rem;border:1px solid rgba(184,148,62,.28);border-radius:999px;background:rgba(248,239,224,.4);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
/* ══ 中央藏品台 · 瓶图 ══ */
.detail-bottle-stage{--detail-tone:184,148,62;--detail-scale:1;--detail-enter-scale:.92;--detail-y:0px;position:relative;width:clamp(15rem,24vw,20rem);height:clamp(13.5rem,25vh,14.8rem);display:grid;place-items:center;margin:-.45rem auto 1.2rem;isolation:isolate}
.detail-bottle-stage::before{content:'';position:absolute;z-index:-2;width:82%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(var(--detail-tone),.2) 0,rgba(var(--detail-tone),.095) 34%,rgba(var(--detail-tone),0) 70%);filter:blur(7px);opacity:0;transform:scale(.8);animation:detail-halo-arrive .9s .08s cubic-bezier(.22,1,.36,1) forwards}
.detail-bottle-stage::after{content:'';position:absolute;z-index:-1;left:50%;bottom:7%;width:58%;height:10%;border-radius:50%;background:radial-gradient(ellipse,rgba(var(--detail-tone),.2),rgba(var(--detail-tone),.055) 48%,transparent 74%);filter:blur(5px);transform:translateX(-50%);opacity:.86}
.detail-bottle{position:relative;z-index:1;display:block;width:auto;height:clamp(10.4rem,19vh,11rem);object-fit:contain;opacity:0;transform:translate3d(0,var(--detail-y),0) scale(var(--detail-enter-scale));transform-origin:50% 72%;filter:drop-shadow(0 22px 18px rgba(48,35,17,.16)) drop-shadow(0 7px 5px rgba(var(--detail-tone),.08));will-change:transform,opacity;animation:detail-bottle-arrive .9s .12s cubic-bezier(.22,1,.36,1) forwards}
.detail-bottle-stage.is-unavailable{display:none}
@keyframes detail-bottle-arrive{0%{opacity:0;transform:translate3d(0,calc(var(--detail-y) + 18px),0) scale(var(--detail-enter-scale));filter:drop-shadow(0 8px 8px rgba(48,35,17,0)) blur(1.5px)}55%{opacity:1}100%{opacity:1;transform:translate3d(0,var(--detail-y),0) scale(var(--detail-scale));filter:drop-shadow(0 22px 18px rgba(48,35,17,.16)) drop-shadow(0 7px 5px rgba(var(--detail-tone),.08))}}
@keyframes detail-halo-arrive{to{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.detail-bottle,.detail-bottle-stage::before{animation:none!important}.detail-bottle{opacity:1;transform:translate3d(0,var(--detail-y),0) scale(var(--detail-scale))}.detail-bottle-stage::before{opacity:1;transform:scale(1)}}
/* ══ 香调金字塔 ══ */
.notes{position:relative;padding:clamp(3rem,6vh,4.5rem) 1.5rem;max-width:860px;margin:0 auto}
.notes-eyebrow{text-align:center;font-family:'Inter',sans-serif;font-size:.52rem;letter-spacing:.42em;text-transform:uppercase;color:var(--gold-d);opacity:.7;margin-bottom:1.6rem}
.pyramid{position:relative;max-width:720px;margin:0 auto;display:flex;flex-direction:column;align-items:center;gap:1.6rem}
.pyramid::before{content:'';position:absolute;left:50%;top:24px;bottom:24px;width:1px;transform:translateX(-50%) scaleY(0);transform-origin:top;background:linear-gradient(to bottom,var(--gold-l),var(--gold) 45%,var(--gold-d));opacity:.3;transition:transform 1.4s cubic-bezier(.4,0,.2,1)}
.pyramid.draw-line::before{transform:translateX(-50%) scaleY(1)}
.nb{position:relative;width:var(--w,70%);padding:1.9rem 2rem 1.6rem;border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.55),rgba(248,239,224,.3));backdrop-filter:blur(18px) saturate(1.1);-webkit-backdrop-filter:blur(18px) saturate(1.1);border:1px solid rgba(184,148,62,.18);box-shadow:0 16px 40px -22px rgba(139,105,30,.26);opacity:0;transform:translateX(var(--from,0)) translateY(18px);transition:opacity .7s ease,transform .7s cubic-bezier(.22,1,.36,1),border-color .45s,box-shadow .45s}
.nb--top{--from:-44px}.nb--heart{--from:0}.nb--base{--from:44px}
.nb.reveal-note{opacity:1;transform:translateX(0) translateY(0)}
.nb:hover{transform:translateY(-3px);border-color:rgba(184,148,62,.4);box-shadow:0 24px 50px -24px rgba(139,105,30,.34)}
.nb--top{--w:58%}.nb--heart{--w:78%}.nb--base{--w:100%}
.nb-index{position:absolute;top:.9rem;right:1.3rem;font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;font-size:3rem;line-height:1;color:var(--gold);opacity:.18;transition:opacity .45s,color .45s,transform .45s;user-select:none}
.nb:hover .nb-index{opacity:.8;color:var(--gold-d);transform:translateY(-2px)}
.nb-stage{display:flex;align-items:baseline;gap:.7rem;margin-bottom:.6rem}
.nb-stage .zh{font-family:'Noto Serif SC',serif;font-weight:600;font-size:1.05rem;letter-spacing:.06em;color:var(--ink)}
.nb-stage .en{font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-size:.72rem;letter-spacing:.16em;color:var(--gold-d);opacity:.75}
.nb-rule{width:2.4rem;height:1px;background:var(--gold);opacity:.45;margin-bottom:1rem}
.nb-note{font-family:'Noto Serif SC',serif;font-size:.68rem;line-height:1.9;letter-spacing:.03em;color:var(--ink2)}
@media(max-width:640px){.pyramid::before{display:none}.nb,.nb--top,.nb--heart,.nb--base{--w:100%!important}.nb-index{font-size:2.4rem}}
/* ══ 叙事 · 书页注记 ══ */
.narr{position:relative;max-width:46rem;margin:0 auto;padding:clamp(3rem,7vh,5rem) 2rem clamp(3.5rem,8vh,5.5rem) 5rem}
.narr::before{content:'\\201C';display:block;font-family:'Cormorant Garamond',Georgia,serif;font-size:4.5rem;line-height:.5;color:var(--gold-l);opacity:.8;margin-left:-.4rem;margin-bottom:2rem;user-select:none}
.narr-text{position:relative;font-family:'Noto Serif SC',serif;font-size:.74rem;line-height:2.3;letter-spacing:.02em;color:var(--ink2)}
.narr-text::before{content:'';position:absolute;top:.5em;bottom:.5em;left:-2.2rem;width:1px;background:linear-gradient(to bottom,transparent,var(--gold) 18%,var(--gold-d) 82%,transparent)}
.narr-text em{font-style:normal;color:var(--gold-d);background:linear-gradient(to top,rgba(212,182,96,.16),rgba(212,182,96,.16) 42%,transparent 42%);padding:0 .1em}
.narr-text p{margin:0 0 1.7em}.narr-text p:last-child{margin-bottom:0}
.narr-text p:first-of-type::first-letter{float:left;font-family:'Cormorant Garamond','Noto Serif SC',Georgia,serif;font-size:3rem;line-height:1;font-weight:500;color:var(--gold);padding:.05em .15em 0 0}
@media(max-width:560px){.narr{padding:2.5rem 1.2rem 3rem 3rem}.narr-text{font-size:.68rem;line-height:2.2}.narr-text::before{left:-1.4rem}.narr-text p:first-of-type::first-letter{font-size:2.4rem}}
/* ══ 香料解析（折叠） ══ */
.chips{max-width:880px;margin:0 auto 2rem;padding:0 1.5rem}
.chips-label{text-align:center;font-family:'Inter',sans-serif;font-size:.5rem;letter-spacing:.4em;color:var(--gold-d);text-transform:uppercase;margin-bottom:1rem;opacity:.7}
.chips-toggle{display:block;margin:0 auto 1rem;font-family:'Inter',sans-serif;font-size:.52rem;letter-spacing:.3em;color:var(--gold-d);text-transform:uppercase;background:rgba(255,253,250,.3);border:1px solid rgba(184,148,62,.16);border-radius:100px;padding:.5rem 1.7rem;cursor:pointer;transition:.3s}
.chips-toggle:hover{border-color:var(--gold);background:rgba(184,148,62,.06)}
.chips-grid{display:none;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:.6rem}
.chips-grid.open{display:grid}
.chip{padding:.7rem .9rem;background:rgba(255,253,250,.3);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(184,148,62,.06);border-radius:10px;transition:.25s}
.chip:hover{border-color:rgba(184,148,62,.16);background:rgba(255,253,250,.45)}
.chip-name{font-family:'Noto Serif SC',serif;font-size:.56rem;color:var(--ink);font-weight:500;margin-bottom:.15rem}
.chip-desc{font-family:'Noto Serif SC',serif;font-size:.48rem;color:var(--ink2);line-height:1.8;opacity:.7}
/* ══ 巡回导航 ══ */
.snav{max-width:860px;margin:2.5rem auto .5rem;padding:0 1.5rem;text-align:center}
.snav-label{font-family:'Inter',sans-serif;font-size:.5rem;letter-spacing:.4em;color:var(--gold-d);text-transform:uppercase;margin-bottom:1.1rem;opacity:.7}
.snav-pn{display:flex;justify-content:center;gap:1.1rem}
.snav-pn a{font-family:'Noto Serif SC',serif;font-size:.62rem;color:var(--gold);padding:.55rem 1.6rem;border:1px solid rgba(184,148,62,.16);border-radius:100px;background:rgba(255,253,250,.3);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:.3s}
.snav-pn a:hover{background:rgba(184,148,62,.06);border-color:var(--gold);color:var(--gold-d)}
.ret{text-align:center;margin:1.8rem 0 3rem}
.ret a{font-family:'Noto Serif SC',serif;font-size:.62rem;color:var(--gold);padding:.55rem 2rem;border:1px solid rgba(184,148,62,.12);border-radius:100px;background:rgba(255,253,250,.3);transition:.3s}
.ret a:hover{background:rgba(184,148,62,.06);border-color:var(--gold)}
.rain-c{position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:.12}
.ft{padding:2rem 1.5rem;text-align:center;border-top:1px solid rgba(184,148,62,.04)}
.ft-text{font-size:.48rem;color:var(--ink3);opacity:.25;letter-spacing:.05em}
/* ══ 典藏深色 Hero ══ */
.hero.collection{background:radial-gradient(58% 44% at 72% 18%,rgba(212,182,96,.14),transparent 62%),linear-gradient(168deg,#2e271a,#241d11 46%,#181207)}
.hero.collection .hero-kicker{color:#d4b660}
.hero.collection .hero-cn{color:#e8d5a0}
.hero.collection .hero-en{color:#d4b660}
.hero.collection .hero-rain{color:rgba(212,182,96,.7)}
.hero.collection .detail-bottle-stage::before{background:radial-gradient(circle,rgba(var(--detail-tone),.3) 0,rgba(212,182,96,.1) 38%,transparent 72%)}
.hero.collection .detail-bottle-stage::after{background:radial-gradient(ellipse,rgba(212,182,96,.26),rgba(var(--detail-tone),.07) 50%,transparent 75%)}
.hero.collection .detail-bottle{filter:drop-shadow(0 24px 20px rgba(0,0,0,.34)) drop-shadow(0 7px 8px rgba(var(--detail-tone),.12))}
.hero.collection .hero-tag{color:#c9b98a;border-color:rgba(212,182,96,.32);background:rgba(30,24,14,.4)}
</style>'''

RAIN_JS = '''<script>(function(){var c=document.getElementById("rc"),x=c.getContext("2d"),w,h,d=[];function rs(){w=c.width=window.innerWidth;h=c.height=window.innerHeight;}rs();window.addEventListener("resize",rs);for(var i=0;i<20;i++)d.push({x:Math.random()*w,y:Math.random()*h,s:.5+Math.random()*2,l:5+Math.random()*15,o:.02+Math.random()*.04,w:(Math.random()-.5)*.15});function dr(){x.clearRect(0,0,w,h);d.forEach(function(r){x.beginPath();x.strokeStyle="rgba(184,148,62,"+r.o+")";x.moveTo(r.x,r.y);x.lineTo(r.x+r.w,r.y+r.l);x.lineWidth=.3;x.stroke();r.y+=r.s;if(r.y>h+r.l){r.y=-r.l;r.x=Math.random()*w;}});requestAnimationFrame(dr);}dr();})();</script>'''

REVEAL_NOTES_JS = '''<script>(function(){
var pyr=document.querySelector('.pyramid');
if(!pyr)return;
var io=new IntersectionObserver(function(es){
  es.forEach(function(en){
    if(en.isIntersecting){
      pyr.classList.add('draw-line');
      var nbs=pyr.querySelectorAll('.nb');
      nbs.forEach(function(nb,i){
        setTimeout(function(){nb.classList.add('reveal-note');},200+i*160);
      });
      io.disconnect();
    }
  });
},{threshold:.25});
io.observe(pyr);
})();</script>'''

TOGGLE_JS = '''<script>document.querySelectorAll('.chips-toggle').forEach(function(b){b.addEventListener('click',function(){var g=this.parentElement.querySelector('.chips-grid');var open=g.classList.toggle('open');this.textContent=open?'收起香料解析':'展开香料解析';});});</script>'''

NAV = '''<nav class="top-nav"><a href="../index.html" class="top-nav-brand"><svg viewBox="0 0 260 64" width="175" height="43" class="nav-logo-svg"><line x1="122" y1="4" x2="122" y2="18" stroke="currentColor" stroke-width=".7" stroke-linecap="round"/><line x1="130" y1="2" x2="130" y2="20" stroke="currentColor" stroke-width=".9" stroke-linecap="round"/><line x1="138" y1="6" x2="138" y2="16" stroke="currentColor" stroke-width=".5" stroke-linecap="round"/><circle cx="130" cy="1" r=".8" fill="#b8943e"/><text x="130" y="40" text-anchor="middle" font-family="Georgia,serif" font-size="26" letter-spacing="10" fill="currentColor">RAIN</text><line x1="28" y1="43.5" x2="232" y2="43.5" stroke="#b8943e" stroke-width=".25" stroke-linecap="round"/><text x="130" y="53" text-anchor="middle" font-family="Inter,Helvetica Neue,sans-serif" font-weight="300" font-size="6" letter-spacing="6" fill="currentColor" opacity=".4">PERFUME AS RAIN</text><text x="130" y="62" text-anchor="middle" font-family="Noto Serif SC,serif" font-weight="200" font-size="7" letter-spacing="4" fill="currentColor" opacity=".3">香水之雨</text></svg></a><ul class="top-nav-links"><li><a href="../index.html">首页</a></li><li><a href="../index.html#series">雨的衍生</a></li><li><a href="../index.html#collection">臻品雨酿</a></li><li><a href="../index.html#quiz">寻雨之路</a></li></ul></nav>'''

STAGE_DESC = {'top':'雨滴坠落的一瞬，清冽上扬。','heart':'雨雾在指尖温润弥漫。','base':'雨水渗入泥土，留下悠长余韵。'}
ROMAN = {'top':'Ⅰ','heart':'Ⅱ','base':'Ⅲ'}
STAGE_ZH = {'top':'前调','heart':'中调','base':'尾调'}
STAGE_EN = {'top':'Top Note','heart':'Heart Note','base':'Base Note'}

# ═══════════════════════════════════════════
# 生成
# ═══════════════════════════════════════════
def build_products():
    """组装 39 个产品的完整数据"""
    products = []
    # 6 系列
    for pid, series_cn, data in SERIES:
        for num, en, cn, top, heart, base in data:
            products.append(dict(
                en=en, cn=cn, num=num, series_cn=series_cn,
                top=top, heart=heart, base=base,
                anchor='series', panel='series',
                narrative=narrative_html(en, pid, cn),
                rain=rain_tag(en, pid, cn),
                chips=chips_html(en),
                is_collection=False,
            ))
    # 6 典藏
    for i, en in enumerate(COLLECTION):
        cn = bf.collection_cn(en)
        top, heart, base = bf.collection_data(en)
        sen, scn = bf.collection_series(en)
        products.append(dict(
            en=bf.collection_en_full(en), en_slug=en, cn=cn, num='0'+str(i+1), series_cn='臻品雨酿',
            top=top, heart=heart, base=base,
            anchor='collection', panel='collection',
            narrative=narrative_html(en, 'collection', cn),
            rain=bf.collection_rain(en),
            chips=chips_html(cn),
            is_collection=True,
        ))
    bottle_map = load_bottle_map()
    missing = []
    for product in products:
        key = product.get('en_slug', product['en'])
        bottle = bottle_map.get(key)
        if not bottle:
            missing.append(key)
        else:
            product['bottle'] = bottle
    if missing:
        raise RuntimeError('瓶图映射缺失: ' + ', '.join(missing))
    return products

def gen_page(p):
    slug = _slug(p.get('en_slug', p['en']))
    kicker = p['series_cn']
    hero_cls = 'hero collection' if p['is_collection'] else 'hero'
    title = f"{p['cn']} · {p['en']} — RAIN | 香水之雨"

    # 香调金字塔
    notes_data = [('top', p['top']), ('heart', p['heart']), ('base', p['base'])]
    notes_html = ''
    for key, val in notes_data:
        notes_html += f'''<div class="nb nb--{key}"><span class="nb-index">{ROMAN[key]}</span><div class="nb-stage"><span class="zh">{STAGE_ZH[key]}</span><span class="en">{STAGE_EN[key]}</span></div><div class="nb-rule"></div><div class="nb-note">{STAGE_DESC[key]}<br>{val}</div></div>'''

    # 巡回导航（同系列环形）
    family = family_cn(p['top'].split('·')[0].strip())
    tags = [family, p['series_cn'], 'NO.'+p['num']]
    tags_html = ''.join(f'<span class="hero-tag">{t}</span>' for t in tags)

    # 同系列成员（环形 prev/next）
    siblings = [x for x in PRODUCTS if x['anchor'] == p['anchor']]
    idx = siblings.index(p)
    prev_p = siblings[(idx-1) % len(siblings)]
    next_p = siblings[(idx+1) % len(siblings)]
    prev_href = f"{_slug(prev_p.get('en_slug', prev_p['en']))}.html"
    next_href = f"{_slug(next_p.get('en_slug', next_p['en']))}.html"
    onclk_prev = f"onclick=\"try{{sessionStorage.setItem('_lastPanel','{p['panel']}')}}catch(e){{}}\""
    onclk_next = f"onclick=\"try{{sessionStorage.setItem('_lastPanel','{p['panel']}')}}catch(e){{}}\""
    snav_pn = f'''<a href="{prev_href}" {onclk_prev}>← {prev_p['cn']}</a><a href="{next_href}" {onclk_next}>{next_p['cn']} →</a>'''

    ret_text = '← 返回臻品雨酿' if p['anchor'] == 'collection' else '← 返回雨的衍生'
    ret_href = f"../index.html#{p['anchor']}"
    onclk_ret = f"onclick=\"try{{sessionStorage.setItem('_lastPanel','{p['panel']}')}}catch(e){{}}\""

    bottle = p['bottle']
    bottle_scale = float(bottle['scale'])
    bottle_enter_scale = round(bottle_scale * .92, 3)
    bottle_html = (f'<figure class="detail-bottle-stage" aria-label="{bottle["alt"]}" '
                   f'style="--detail-tone:{bottle["tone"]};--detail-scale:{bottle_scale};'
                   f'--detail-enter-scale:{bottle_enter_scale};--detail-y:{bottle["y"]}px">'
                   f'<img class="detail-bottle" src="../{bottle["src"]}" alt="{bottle["alt"]}" '
                   f'loading="eager" decoding="async" fetchpriority="high" '
                   f"onerror=\"this.parentElement.classList.add('is-unavailable')\"></figure>")

    # 叙事包装为 <p>（若没有）
    narr = p['narrative']
    if not narr.startswith('<p'):
        narr = f'<p>{narr}</p>'

    return f'''<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>{title}</title>
{CSS}</head>
<body>
<canvas class="rain-c" id="rc"></canvas>
{NAV}
<div class="{hero_cls}">
<p class="hero-kicker">{kicker}</p>
{bottle_html}
<h1 class="hero-cn">{p['cn']}</h1>
<p class="hero-en">{p['en']}</p>
<div class="hero-gold"></div>
<p class="hero-rain">{p['rain']}</p>
<div class="hero-tags">{tags_html}</div>
</div>
<div class="notes"><div class="notes-eyebrow">Fragrance Notes · 香调</div><div class="pyramid">{notes_html}</div></div>
<div class="narr"><div class="narr-text">{narr}</div></div>
<div class="chips"><div class="chips-label">香料解析</div><button class="chips-toggle">展开香料解析</button><div class="chips-grid">{p['chips']}</div></div>
<div class="snav"><div class="snav-label">巡回 · {kicker}</div><div class="snav-pn">{snav_pn}</div></div>
<div class="ret"><a href="{ret_href}" {onclk_ret}>{ret_text}</a></div>
<div class="ft"><p class="ft-text">RAIN · Perfume as Rain</p></div>
{RAIN_JS}
{REVEAL_NOTES_JS}
{TOGGLE_JS}
</body></html>'''

PRODUCTS = build_products()

def main():
    print(f"组装产品数据: {len(PRODUCTS)} 款")
    perfume_dir = os.path.join(ROOT, 'perfume')
    os.makedirs(perfume_dir, exist_ok=True)
    ok = 0
    for p in PRODUCTS:
        slug = _slug(p.get('en_slug', p['en']))
        path = os.path.join(perfume_dir, slug + '.html')
        with open(path, 'w', encoding='utf-8') as f:
            f.write(gen_page(p))
        ok += 1
    print(f"生成详情页: {ok}/39")

if __name__ == '__main__':
    main()
