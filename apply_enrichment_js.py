# -*- coding: utf-8 -*-
"""把 Codex enrichment.js 的 JS 追加到 build-final.py（跳过与已有功能重复的部分）"""
with open('build-final.py', 'r', encoding='utf-8') as f:
    c = f.read()

anchor = 'console.log("%c[RAIN] Perfume as Rain %c'
assert anchor in c, "console.log 锚点未找到"

enrichment_js = '''/* ══ Codex enrichment JS ══ */
(function(){
'use strict';
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var root=document.getElementById('rainTime'),wrap=root&&root.querySelector('.rt-img-wrap');
/* 瓶展台交互：鼠标视差光晕 + 点击涟漪 + 触摸滑动 */
(function(){
if(!root||!wrap)return;
var stage=wrap.querySelector('.re-bottle-stage');
var bottle=stage?stage.querySelector('.re-series-bottle'):null;
wrap.addEventListener('pointermove',function(e){if(e.pointerType==='touch'||reduced)return;var r=wrap.getBoundingClientRect();root.style.setProperty('--re-mx',((e.clientX-r.left)/r.width-.5)*24+'px');root.style.setProperty('--re-my',((e.clientY-r.top)/r.height-.5)*18+'px')});
wrap.addEventListener('pointerleave',function(){root.style.setProperty('--re-mx','0px');root.style.setProperty('--re-my','0px')});
wrap.addEventListener('click',function(e){if(e.target.closest('button')||reduced)return;var r=wrap.getBoundingClientRect(),rp=document.createElement('i');rp.className='re-ripple';rp.style.left=(e.clientX-r.left)+'px';rp.style.top=(e.clientY-r.top)+'px';wrap.appendChild(rp);setTimeout(function(){rp.remove()},1000)});
var touchX=0;wrap.addEventListener('touchstart',function(e){touchX=e.changedTouches[0].clientX},{passive:true});wrap.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>44){var ev=new CustomEvent('rainTouchSwipe',{detail:{dir:dx<0?1:-1}});root.dispatchEvent(ev)}},{passive:true});
root.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();document.getElementById('rtPrev').click()}if(e.key==='ArrowRight'){e.preventDefault();document.getElementById('rtNext').click()}});
root.addEventListener('rainTouchSwipe',function(e){if(e.detail.dir>0)document.getElementById('rtNext').click();else document.getElementById('rtPrev').click()});
})();
/* 臻品雨酿：镀金拱顶长廊 */
(function(){
var collection=document.getElementById('collection'),gallery=collection&&collection.nextElementSibling;
if(gallery&&gallery.classList.contains('frag-grid')){
  gallery.classList.add('re-collection-gallery');
  var vaultCards=Array.prototype.slice.call(gallery.querySelectorAll('.frag-link'));
  vaultCards.forEach(function(card,i){card.style.setProperty('--vault-delay',(i*115)+'ms');card.classList.add(reduced?'re-vault-open':'re-vault-sealed')});
  function focusVault(){
    if(window.innerWidth<=768){vaultCards.forEach(function(c){c.classList.remove('is-center','is-near','is-far')});return}
    var gr=gallery.getBoundingClientRect(),center=gr.left+gr.width/2,rank=vaultCards.map(function(c){var r=c.getBoundingClientRect();return{card:c,d:Math.abs(r.left+r.width/2-center)}}).sort(function(a,b){return a.d-b.d});
    rank.forEach(function(x,i){x.card.classList.toggle('is-center',i===0);x.card.classList.toggle('is-near',i===1);x.card.classList.toggle('is-far',i>1)});
  }
  if(!reduced&&'IntersectionObserver'in window){var vio=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){vaultCards.forEach(function(c){c.classList.remove('re-vault-sealed');c.classList.add('re-vault-open')});vio.disconnect()}})},{threshold:.16});vio.observe(gallery)}
  else vaultCards.forEach(function(c){c.classList.add('re-vault-open')});
  var vaultRaf=0;gallery.addEventListener('scroll',function(){cancelAnimationFrame(vaultRaf);vaultRaf=requestAnimationFrame(focusVault)},{passive:true});
  window.addEventListener('resize',function(){cancelAnimationFrame(vaultRaf);vaultRaf=requestAnimationFrame(focusVault)});
  setTimeout(focusVault,180);
}
})();
})();
'''

c = c.replace(anchor, enrichment_js + anchor, 1)
with open('build-final.py', 'w', encoding='utf-8') as f:
    f.write(c)
print("enrichment.js 已追加（瓶展台交互 + 镀金长廊）")
