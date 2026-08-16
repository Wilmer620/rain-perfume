# -*- coding: utf-8 -*-
"""臻品雨酿长廊：加左右滚动按钮"""
with open('build-final.py', 'r', encoding='utf-8') as f:
    c = f.read()

# ═══ 1. CSS：画廊导航按钮 ═══
anchor_css = "@keyframes re-vault-glint"
nav_css = """.re-gallery-wrap{position:relative}
.re-gallery-nav{position:absolute;top:50%;transform:translateY(-50%);z-index:12;width:46px;height:46px;border-radius:50%;border:1px solid rgba(212,182,96,.32);background:rgba(248,239,224,.62);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:var(--gold-d);font-size:1.05rem;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .3s;box-shadow:0 4px 14px rgba(139,105,30,.08)}
.re-gallery-nav:hover{background:rgba(184,148,62,.1);border-color:var(--gold);color:var(--gold-d);transform:translateY(-50%) scale(1.08)}
.re-gallery-nav:disabled{opacity:.22;pointer-events:none}
.re-gallery-prev{left:-10px}
.re-gallery-next{right:-10px}
@media(max-width:768px){.re-gallery-prev{left:2px}.re-gallery-next{right:2px}}
"""
assert anchor_css in c, "CSS 锚点未匹配"
c = c.replace(anchor_css, nav_css + anchor_css, 1)

# ═══ 2. JS：长廊初始化时包 wrapper + 注入按钮 ═══
old = """  gallery.classList.add('re-collection-gallery');
  var vaultCards=Array.prototype.slice.call(gallery.querySelectorAll('.frag-link'));"""
new = """  gallery.classList.add('re-collection-gallery');
  /* 包 wrapper + 左右按钮 */
  var gw=document.createElement('div');gw.className='re-gallery-wrap';
  gallery.parentNode.insertBefore(gw,gallery);gw.appendChild(gallery);
  var prevBtn=document.createElement('button');prevBtn.className='re-gallery-nav re-gallery-prev';prevBtn.setAttribute('aria-label','上一张');prevBtn.innerHTML='&#10094;';
  var nextBtn=document.createElement('button');nextBtn.className='re-gallery-nav re-gallery-next';nextBtn.setAttribute('aria-label','下一张');nextBtn.innerHTML='&#10095;';
  gw.appendChild(prevBtn);gw.appendChild(nextBtn);
  prevBtn.addEventListener('click',function(){gallery.scrollBy({left:-430,behavior:'smooth'})});
  nextBtn.addEventListener('click',function(){gallery.scrollBy({left:430,behavior:'smooth'})});
  var vaultCards=Array.prototype.slice.call(gallery.querySelectorAll('.frag-link'));"""
assert old in c, "长廊 JS 锚点未匹配"
c = c.replace(old, new, 1)

# focusVault 里更新按钮禁用状态
old2 = """  function focusVault(){
    if(window.innerWidth<=768){vaultCards.forEach(function(c){c.classList.remove('is-center','is-near','is-far')});return}"""
new2 = """  function focusVault(){
    if(window.innerWidth<=768){vaultCards.forEach(function(c){c.classList.remove('is-center','is-near','is-far')});return}
    prevBtn.disabled=gallery.scrollLeft<=8;
    nextBtn.disabled=gallery.scrollLeft>=gallery.scrollWidth-gallery.clientWidth-8;"""
assert old2 in c, "focusVault 锚点未匹配"
c = c.replace(old2, new2, 1)

with open('build-final.py', 'w', encoding='utf-8') as f:
    f.write(c)
print("长廊左右按钮已加入")
