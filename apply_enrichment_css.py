# -*- coding: utf-8 -*-
"""把 Codex enrichment.css 追加到 build-final.py 的 CSS 区"""
with open('build-final.py', 'r', encoding='utf-8') as f:
    c = f.read()

css_end = c.rfind("'''", 0, c.find('\nJS = '))

enrichment_css = """
/* ══ Codex enrichment 层 ══ */
#rainTime .rain-time-inner{position:relative;isolation:isolate;max-width:780px!important;padding:2.3rem 2.5rem 2rem!important;overflow:hidden;transition:border-color .8s ease,box-shadow .8s ease;background:rgba(255,253,250,.13)}
#rainTime .rain-time-inner::before{content:"";position:absolute;inset:-35% -20%;z-index:-3;background:radial-gradient(ellipse at calc(50% + var(--re-mx,0px)) calc(38% + var(--re-my,0px)),rgba(var(--re-series-rgb),.12),transparent 34%),radial-gradient(ellipse at 15% 55%,rgba(255,255,255,.58),transparent 30%),radial-gradient(ellipse at 82% 45%,rgba(var(--re-series-rgb),.08),transparent 29%);filter:blur(22px);transition:background 1s ease,transform .4s cubic-bezier(.16,1,.3,1);transform:translate3d(calc(var(--re-mx,0px)*.1),calc(var(--re-my,0px)*.1),0)}
#rainTime .rain-time-inner::after{content:"";position:absolute;inset:0;z-index:-2;pointer-events:none;opacity:.42;background-image:linear-gradient(103deg,transparent 0 47%,rgba(var(--re-series-rgb),.09) 49%,transparent 51%);background-size:15px 100%;animation:re-cloud-rain 9s linear infinite;mask-image:linear-gradient(to bottom,transparent 6%,#000 35%,transparent 90%)}
@keyframes re-cloud-rain{to{background-position:-100px 120px}}
#rainTime .rt-desc{position:relative;z-index:4;margin-bottom:1rem}
#rainTime .rt-img-wrap{height:min(58vh,520px);aspect-ratio:5/4;margin-bottom:1rem;background:transparent;overflow:hidden;border:1px solid rgba(var(--re-series-rgb),.055);box-shadow:inset 0 0 70px rgba(255,255,255,.44);cursor:crosshair;transition:border-color .8s ease}
#rainTime .rt-img{visibility:hidden;position:absolute}
.re-bottle-stage{position:absolute;inset:0;z-index:1;display:grid;place-items:center;overflow:hidden;perspective:1000px}
.re-bottle-stage::before,.re-bottle-stage::after{content:"";position:absolute;left:50%;bottom:9%;width:48%;height:9%;border:1px solid rgba(var(--re-series-rgb),.22);border-radius:50%;transform:translateX(-50%) scale(.82);opacity:.5;animation:re-water-breathe 5s ease-in-out infinite}
.re-bottle-stage::after{width:68%;height:13%;opacity:.18;animation-delay:-2.5s}
@keyframes re-water-breathe{50%{transform:translateX(-50%) scale(1.08);opacity:.08}}
.re-series-bottle{position:relative;z-index:2;width:auto;height:84%;max-width:74%;object-fit:contain;object-position:center top;filter:saturate(.86) contrast(.98);transform:translateY(-5%) scale(.96);transition:opacity .45s ease,filter .8s ease,transform .8s cubic-bezier(.16,1,.3,1);mix-blend-mode:multiply}
.re-series-bottle.is-changing{opacity:0;filter:blur(10px) saturate(.75);transform:translateY(10px) scale(.985)}
.re-cloud{position:absolute;z-index:3;width:62%;height:24%;border-radius:50%;background:radial-gradient(ellipse,rgba(255,253,248,.84),rgba(255,253,248,.36) 55%,transparent 72%);filter:blur(16px);pointer-events:none;opacity:.62;animation:re-cloud-drift 12s ease-in-out infinite alternate}
.re-cloud-a{left:-11%;top:27%}.re-cloud-b{right:-18%;top:50%;animation-delay:-6s;opacity:.48}
@keyframes re-cloud-drift{to{transform:translate3d(42px,-8px,0) scale(1.08)}}
.re-series-index{position:absolute;left:1rem;top:1rem;z-index:5;font-family:'Cormorant Garamond',serif;font-size:.52rem;letter-spacing:.34em;color:rgba(var(--re-series-rgb),.75)}
.re-series-status{position:absolute;right:1rem;bottom:1rem;z-index:5;font-family:'Inter',sans-serif;font-size:.42rem;letter-spacing:.24em;color:var(--ink3);text-transform:uppercase}
.re-ripple{position:absolute;z-index:7;width:12px;height:12px;border:1px solid rgba(var(--re-series-rgb),.48);border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);animation:re-ripple-out .95s cubic-bezier(.16,1,.3,1) forwards}
@keyframes re-ripple-out{to{width:190px;height:190px;opacity:0;border-width:.3px}}
#rainTime .rt-info{display:none}
.re-series-info{position:relative;z-index:4;min-height:5.3em;text-align:center}.re-info-tag{display:inline-block;font-family:'Inter',sans-serif;font-size:.42rem;letter-spacing:.25em;color:var(--gold-d);background:rgba(var(--re-series-rgb),.05);border:1px solid rgba(var(--re-series-rgb),.1);border-radius:100px;padding:.12rem .6rem;margin-bottom:.4rem;text-transform:uppercase}.re-series-info h3{font-family:'Cormorant Garamond',serif;font-size:1.22rem;font-weight:400;letter-spacing:.12em;color:var(--ink);margin:0 0 .12rem}.re-info-cn{font-family:'Noto Serif SC',serif;font-size:.75rem;font-weight:300;color:var(--ink3);letter-spacing:.1em;margin:0}.re-info-line{font-family:'Noto Serif SC',serif;font-size:.62rem;font-weight:300;color:var(--gold-d);letter-spacing:.06em;line-height:1.8;margin:.3rem auto 0;min-height:1.2em}.rt-tabs{position:relative;z-index:4}
#rainTime .rt-tab{min-height:32px;transition:color .3s,border-color .3s,background .3s,transform .3s cubic-bezier(.16,1,.3,1)}
#rainTime .rt-tab.active{transform:translateY(-1px);box-shadow:0 5px 18px rgba(var(--re-series-rgb),.06)}
#rainTime .rt-arrow{z-index:7}
/* 臻品雨酿：镀金拱顶长廊 */
.re-collection-gallery{position:relative;display:flex!important;flex-wrap:nowrap!important;gap:clamp(1.1rem,2.4vw,2.2rem)!important;width:min(1120px,calc(100% - 3rem));margin:1.5rem auto 4.5rem;padding:2.8rem max(4vw,2.2rem) 3.4rem;overflow-x:auto;overflow-y:visible;scroll-snap-type:x mandatory;scroll-padding-inline:max(4vw,2.2rem);perspective:1400px;isolation:isolate;scrollbar-width:thin;scrollbar-color:rgba(184,148,62,.25) transparent}
.re-collection-gallery::before{content:"COLLECTION  ·  PRIVATE VIEW";position:absolute;left:max(4vw,2.2rem);top:.8rem;font-family:'Inter',sans-serif;font-size:.42rem;letter-spacing:.36em;color:#8b691e;opacity:.48}
.re-collection-gallery::after{content:"";position:sticky;right:0;flex:0 0 1px;align-self:stretch;background:linear-gradient(transparent,rgba(212,182,96,.28),transparent);box-shadow:0 0 50px 24px rgba(212,182,96,.05);pointer-events:none}
.re-collection-gallery .frag-link{position:relative;flex:0 0 clamp(300px,31vw,390px);scroll-snap-align:center;perspective:1100px;transition:filter .8s ease,opacity .8s ease,transform .8s cubic-bezier(.16,1,.3,1);z-index:1}
.re-collection-gallery .collection-card-v2{min-height:230px!important;padding:2.3rem 1.8rem 1.8rem!important;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.16,1,.3,1),box-shadow .9s ease,border-color .7s ease,filter .8s ease!important;overflow:hidden}
.re-collection-gallery .collection-card-v2::after{content:""!important;position:absolute!important;inset:8px!important;height:auto!important;background:none!important;border:1px solid rgba(232,201,122,.52)!important;opacity:0;transform:scaleX(.06);transform-origin:center;pointer-events:none;animation:none!important;transition:none!important}
.re-collection-gallery .lux::before{left:-70%;animation:none!important;opacity:0}
.re-collection-gallery .re-vault-sealed .collection-card-v2{opacity:.01;transform:translate3d(0,32px,-170px) rotateX(5deg) scale(.92);clip-path:inset(48% 5% 48% 5%);filter:brightness(.55)}
.re-collection-gallery .re-vault-open .collection-card-v2{animation:re-vault-open 1.35s cubic-bezier(.16,1,.3,1) both;animation-delay:var(--vault-delay)}
.re-collection-gallery .re-vault-open .collection-card-v2::after{animation:re-gild-frame 1.05s cubic-bezier(.16,1,.3,1) both;animation-delay:calc(var(--vault-delay) + 210ms)!important}
.re-collection-gallery .re-vault-open .lux::before{animation:re-vault-glint 1.15s ease-out both!important;animation-delay:calc(var(--vault-delay) + 540ms)!important}
.re-collection-gallery .frag-link.is-center{opacity:1;filter:brightness(1.08) saturate(1.03);transform:translateY(-8px) scale(1.025);z-index:4}
.re-collection-gallery .frag-link.is-center .collection-card-v2{border-color:rgba(232,201,122,.58)!important;box-shadow:inset 0 1px rgba(255,239,193,.22),0 34px 64px -30px rgba(31,20,3,.72),0 0 34px rgba(212,182,96,.1)!important}
.re-collection-gallery .frag-link.is-near{opacity:.74;filter:brightness(.8) saturate(.84);transform:translateY(5px) scale(.965)}
.re-collection-gallery .frag-link.is-far{opacity:.46;filter:brightness(.62) saturate(.7);transform:translateY(12px) scale(.91)}
.re-collection-gallery .frag-link:hover{opacity:1;filter:brightness(1.08) saturate(1);transform:translateY(-8px) scale(1.025);z-index:6}
.re-collection-gallery .frag-link:hover .collection-card-v2{border-color:rgba(232,201,122,.6)!important}
@keyframes re-vault-open{0%{opacity:.01;transform:translate3d(0,32px,-170px) rotateX(5deg) scale(.92);clip-path:inset(48% 5% 48% 5%);filter:brightness(.55)}58%{opacity:1;clip-path:inset(0);filter:brightness(.9)}100%{opacity:1;transform:translate3d(0,0,0) rotateX(0) scale(1);clip-path:inset(0);filter:none}}
@keyframes re-gild-frame{0%{opacity:0;transform:scaleX(.06)}42%{opacity:.72}100%{opacity:.26;transform:scaleX(1)}}
@keyframes re-vault-glint{0%{left:-70%;opacity:0}22%{opacity:.75}100%{left:140%;opacity:0}}
@media(max-width:768px){#rainTime .rain-time-inner{padding:1.5rem 1rem 1.4rem!important}#rainTime .rt-img-wrap{height:430px;max-height:58vh}.re-series-bottle{height:82%;max-width:86%;object-position:center top;transform:translateY(-4%) scale(.94)}.re-cloud{filter:blur(20px);opacity:.44}.re-series-status{display:none}}
@media(max-width:768px){.re-collection-gallery{display:grid!important;grid-template-columns:1fr!important;width:auto;margin:1rem 1rem 3.5rem;padding:2.4rem 0 0;overflow:visible;perspective:none}.re-collection-gallery::before{left:.25rem;top:.55rem}.re-collection-gallery::after{display:none}.re-collection-gallery .frag-link{width:auto;transform:none!important;filter:none!important;opacity:1!important}.re-collection-gallery .collection-card-v2{min-height:190px!important;padding:1.8rem 1.35rem 1.45rem!important}}
@media(prefers-reduced-motion:reduce){#rainTime .rain-time-inner::after,.re-bottle-stage::before,.re-bottle-stage::after,.re-cloud{animation:none!important}.re-series-bottle{transform:none!important}.re-collection-gallery .frag-link,.re-collection-gallery .collection-card-v2{animation:none!important;opacity:1;transform:none!important;filter:none!important;clip-path:none}.re-collection-gallery .collection-card-v2::after,.re-collection-gallery .lux::before{animation:none!important}.re-ripple{display:none}}
"""

c = c[:css_end] + enrichment_css + c[css_end:]
with open('build-final.py', 'w', encoding='utf-8') as f:
    f.write(c)
print("enrichment.css 已追加到 build-final.py")
