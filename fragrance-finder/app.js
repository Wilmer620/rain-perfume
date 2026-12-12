'use strict';
(()=>{
const $=s=>document.querySelector(s),catalog=window.RAIN_CATALOG,byId=new Map(catalog.map(p=>[p.id,p]));
const panels=['intro','conversation','loading','conclusion','results'];const reduceQuery=matchMedia('(prefers-reduced-motion: reduce)');
let state='intro',messages=[],recommendations=[],active=0,muted=false,reduced=reduceQuery.matches,requestController=null,recognition=null,voicePending=false,saved=new Set(),toastTimer;
try{const ids=JSON.parse(localStorage.getItem('rain-finder-saved')||'[]');if(Array.isArray(ids))saved=new Set(ids.filter(id=>byId.has(id)))}catch{}
const firstQuestion='有什么气味，让你想起一段往事？';
const firstQuestionEn='Is there a scent that brings back a memory?';
function subtitle(id,text){const el=$('#'+id);el.textContent=typeof text==='string'?text.trim():'';el.hidden=!el.textContent;el.classList.remove('subtitle-enter');if(el.textContent){void el.offsetWidth;el.classList.add('subtitle-enter')}}
if(window.self!==window.top)document.documentElement.classList.add('embedded');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2300)}
function words(el,text){el.replaceChildren();const parts=/\s/.test(text)?text.split(/\s+/):[...text];const step=Math.min(70,2600/Math.max(parts.length,1));el.style.setProperty('--word-step',step+'ms');el.parentElement.style.setProperty('--subtitle-delay',Math.min(2200,parts.length*step*.65)+'ms');parts.forEach((word,i)=>{const span=document.createElement('span');span.className='word';span.style.setProperty('--i',i);span.textContent=word;el.append(span);if(/\s/.test(text))el.append(document.createTextNode(' '))});el.setAttribute('aria-label',text)}
function syncMotion(){$('#finder').classList.toggle('reduced',reduced);$('#finder').classList.toggle('motion-paused',reduced||document.hidden);$('#motion-toggle').setAttribute('aria-pressed',String(reduced));$('#motion-toggle').setAttribute('aria-label',reduced?'继续落雨':'暂停落雨')}
function show(next){state=next;const stage=next==='intro'?'intro':['conversation','loading'].includes(next)?'conversation':'results';document.querySelectorAll('[data-journey]').forEach(el=>{if(el.dataset.journey===stage)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});for(const id of panels)$('#'+id).hidden=id!==next;$('#sound-toggle').hidden=next==='intro'||next==='results';$('#background').hidden=next==='results';$('#finder').dataset.state=next;syncMotion();if(next==='results')window.scrollTo({top:0,behavior:'instant'})}
function speak(text){if(muted||!('speechSynthesis'in window))return;speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang=/[\u3400-\u9fff]/.test(text)?'zh-CN':'en-GB';utterance.rate=.95;const voices=speechSynthesis.getVoices();const voice=voices.find(v=>v.lang===utterance.lang&&/female|Sonia|Xiaoxiao|Susan/i.test(v.name))||voices.find(v=>v.lang===utterance.lang);if(voice)utterance.voice=voice;speechSynthesis.speak(utterance)}
function stopVoice(){voicePending=false;if(recognition){recognition.abort();recognition=null}$('#speak').classList.remove('listening');$('#speak-label').textContent='点击说话'}
function error(text){$('#input-error').textContent=text;$('#input-error').hidden=false}
function clearError(){$('#input-error').hidden=true;$('#input-error').textContent=''}
function keyboard(on=true){stopVoice();$('#voice-method').hidden=on;$('#text-method').hidden=!on;if(on)$('#memory').focus()}
function reset(){if(requestController)requestController.abort();requestController=null;stopVoice();if('speechSynthesis'in window)speechSynthesis.cancel();messages=[];recommendations=[];active=0;subtitle('question-subtitle','');subtitle('conclusion-subtitle','');$('#memory').value='';$('#send').disabled=true;clearError();show('intro');$('#start').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}
function start(){messages=[];recommendations=[];clearError();keyboard(false);words($('#question'),firstQuestion);subtitle('question-subtitle',firstQuestionEn);show('conversation');$('#question').focus({preventScroll:true});speak(firstQuestion)}
function recoveryWait(signal){return new Promise((resolve,reject)=>{const done=()=>{signal.removeEventListener('abort',abort);resolve()};const timer=setTimeout(done,1500);function abort(){clearTimeout(timer);signal.removeEventListener('abort',abort);reject(new DOMException('Cancelled','AbortError'))}if(signal.aborted)abort();else signal.addEventListener('abort',abort,{once:true})})}
async function requestReply(draft,signal){
 for(let attempt=0;attempt<2;attempt++){
  try{
   const r=await fetch('/api/fragrance-finder',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:draft}),signal});
   const data=await r.json();
   if(!r.ok){const e=new Error(data.message);e.code=data.code||'SERVICE_UNAVAILABLE';throw e}
   if(!data||typeof data.message!=='string'||!data.message.trim()||!['result','question'].includes(data.type))throw new Error('Invalid guide response');
   if(data.type==='result'&&(!Array.isArray(data.recommendations)||data.recommendations.length!==3||data.recommendations.some(x=>!x||!byId.has(x.id))||new Set(data.recommendations.map(x=>x.id)).size!==3))throw new Error('Invalid fragrance selection');
   return data;
  }catch(e){
   if(signal.aborted||e.code||attempt===1)throw e;
   $('#loading-caption').textContent='回答已保留，正在恢复连接…';
   await recoveryWait(signal);
  }
 }
}
async function sendMemory(){
 const value=$('#memory').value.trim();if(state!=='conversation'||!value)return;
 clearError();stopVoice();if('speechSynthesis'in window)speechSynthesis.cancel();
 const draft=[...messages,{role:'user',content:value}].slice(-11);
 while(draft.reduce((total,m)=>total+m.content.length,0)>12000&&draft.length>1)draft.splice(0,2);
 const controller=new AbortController();requestController=controller;
 $('#resume-request').hidden=true;$('#loading-caption').textContent='正在聆听你的故事…';
 $('#loading').setAttribute('aria-busy','true');$('#loading').classList.remove('waiting-for-guide');show('loading');
 try{
  const data=await requestReply(draft,controller.signal);
  if(controller.signal.aborted||requestController!==controller)return;
  messages=[...draft,{role:'assistant',content:data.message}];
  if(data.type==='result'){
   recommendations=data.recommendations;active=0;words($('#conclusion-text'),data.message);subtitle('conclusion-subtitle',data.messageEn);show('conclusion');$('#discover').focus({preventScroll:true});
  }else{
   words($('#question'),data.message);subtitle('question-subtitle',data.messageEn);$('#memory').value='';$('#send').disabled=true;
   keyboard(false);show('conversation');$('#question').focus({preventScroll:true});
  }
  speak(data.message);
 }catch(e){
  if(requestController!==controller||controller.signal.aborted)return;
  // A sustained outage parks the answer here; continuing never requires retyping it.
  $('#loading-caption').textContent=e.code==='RATE_LIMITED'?'回答已保留，稍候即可继续。':'连接暂时中断，你的回答已保留。';
  $('#loading').setAttribute('aria-busy','false');$('#loading').classList.add('waiting-for-guide');
  $('#resume-request').hidden=false;$('#resume-request').focus({preventScroll:true});
 }finally{if(requestController===controller)requestController=null}
}
$('#resume-request').onclick=()=>{show('conversation');sendMemory()};
function save(id){if(saved.has(id)){saved.delete(id);toast('已取消收藏')}else{saved.add(id);toast('已加入收藏')}try{localStorage.setItem('rain-finder-saved',JSON.stringify([...saved]))}catch{toast('已暂存本次收藏，关闭页面后将不保留。')}savedCount();if($('#save-result'))$('#save-result').textContent=saved.has(recommendations[active]?.id)?'已收藏 ✓':'收藏香水 ＋';if($('#save-result'))$('#save-result').setAttribute('aria-pressed',String(saved.has(recommendations[active]?.id)));if($('#saved-dialog').open)renderSaved()}
function savedCount(){$('#saved-count').textContent=saved.size}
function renderSaved(){$('#saved-list').innerHTML=saved.size?[...saved].map(id=>{const p=byId.get(id);return `<div class="saved-row"><img src="${p.image}" alt="${escape(p.en)}"><a href="${p.detail}">${escape(p.en)}<span>${escape(p.family)}</span></a><button data-remove="${id}" aria-label="取消收藏 ${escape(p.en)}">移除</button></div>`}).join(''):'<p class="saved-empty">还没有收藏。<br>遇到喜欢的香水，可以留在这里。</p>'}
function bottleCover(p){const b=p.bottle;return `<img class="bottle-image" src="${p.image}" alt="${escape(p.en)} 香水瓶" decoding="async" style="--asset-w:${b.w};--asset-h:${b.h};--asset-x:${b.x};--asset-y:${b.y}">`}
function renderResult(){
 const rec=recommendations[active],p=byId.get(rec.id);
 $('#result-counter').textContent=`0${active+1} / 03`;
 $('#previous').disabled=active===0;$('#next').disabled=active===recommendations.length-1;
 $('#result-dots').innerHTML=recommendations.map((r,i)=>{
  const item=byId.get(r.id),selected=i===active;
  return `<button class="recommendation-card" id="recommendation-${i}" role="tab" aria-controls="result-body" aria-selected="${selected}" tabindex="${selected?0:-1}" aria-label="${escape(item.en)}" data-slide="${i}">
  <span class="card-topline"><span>0${i+1}</span><span>${escape(item.family)}</span><span class="selection-mark" aria-hidden="true">${selected?'✓':'＋'}</span></span>
  <span class="card-visual" data-material-id="${item.id}">${bottleCover(item)}</span>
  <span class="card-copy"><span class="card-english" lang="en">${escape(item.en)}</span><span class="card-subtitle">${escape(item.tag)}</span><span class="card-bottomline"><span>${selected?'当前选择':'了解香调'}</span><span class="card-arrow" aria-hidden="true">${selected?'−':'↗'}</span></span></span></button>`;
 }).join('');
 $('#result-body').setAttribute('aria-labelledby',`recommendation-${active}`);
 $('#result-body').innerHTML=`<div class="selected-fragrance"><div class="selected-scene selected-bottle" data-material-id="${p.id}">${bottleCover(p)}</div><div class="selected-story"><p class="eyebrow">推荐理由</p><h3>${escape(p.line)}</h3><p class="recommendation-reason">${escape(rec.reason)}</p><div class="result-actions"><a class="detail-link" href="${p.detail}">了解这款香水 <span aria-hidden="true">↗</span></a><button id="save-result" aria-pressed="${saved.has(p.id)}">${saved.has(p.id)?'已收藏 ✓':'收藏香水 ＋'}</button></div></div><div class="selected-notes"><p class="eyebrow">香调</p><dl>${p.notes.map((n,i)=>`<div><dt>${['前调','中调','后调'][i]}</dt><dd>${escape(n)}</dd></div>`).join('')}</dl></div></div>`;
 $('#save-result').onclick=()=>save(p.id);
}
function slide(index,focusCard=false){active=Math.max(0,Math.min(recommendations.length-1,index));renderResult();if(focusCard)$('#result-dots').children[active].focus({preventScroll:true})}
$('#restart-result').onclick=reset;$('#start').onclick=start;$('#open-keyboard').onclick=()=>keyboard(true);$('#close-keyboard').onclick=()=>keyboard(false);$('#memory').addEventListener('input',()=>{$('#send').disabled=!$('#memory').value.trim()});$('#memory-form').addEventListener('submit',e=>{e.preventDefault();sendMemory()});$('#memory').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();sendMemory()}});
$('#speak').onclick=()=>{if(voicePending){recognition?.stop();return}clearError();if('speechSynthesis'in window)speechSynthesis.cancel();const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Recognition){keyboard(true);error('此浏览器不支持语音输入，可以用文字继续。');return}recognition=new Recognition();recognition.lang='zh-CN';recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onstart=()=>{voicePending=true;$('#speak').classList.add('listening');$('#speak-label').textContent='正在聆听，点击结束'};recognition.onresult=e=>{const text=e.results[0][0].transcript;keyboard(true);$('#memory').value=text;$('#send').disabled=!text.trim();toast('确认文字后即可发送。')};recognition.onerror=e=>{if(e.error==='aborted')return;voicePending=false;keyboard(true);error(e.error==='not-allowed'?'未获得麦克风权限，可以用文字继续。':'语音输入中断，可以用文字继续。')};recognition.onend=()=>{voicePending=false;$('#speak').classList.remove('listening');$('#speak-label').textContent='点击说话'};try{voicePending=true;recognition.start()}catch{keyboard(true);error('暂时无法开启语音，可以用文字继续。')}};
$('#cancel-request').onclick=()=>{if(requestController)requestController.abort();show('conversation');keyboard(true)};$('#discover').onclick=()=>{if('speechSynthesis'in window)speechSynthesis.cancel();renderResult();show('results');$('#result-dots').children[0].focus({preventScroll:true})};$('#previous').onclick=()=>slide(active-1);$('#next').onclick=()=>slide(active+1);$('#result-dots').addEventListener('click',e=>{const b=e.target.closest('[data-slide]');if(b)slide(Number(b.dataset.slide),true)});$('#result-dots').addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();slide(e.key==='Home'?0:e.key==='End'?2:active+(e.key==='ArrowRight'?1:-1));$('#result-dots').children[active].focus()}});
$('#sound-toggle').onclick=()=>{muted=!muted;$('#sound-toggle').classList.toggle('muted',muted);$('#sound-toggle').setAttribute('aria-label',muted?'开启语音':'关闭语音');$('#sound-toggle').setAttribute('aria-pressed',String(muted));if(muted&&'speechSynthesis'in window)speechSynthesis.cancel()};$('#motion-toggle').onclick=()=>{reduced=!reduced;syncMotion()};reduceQuery.addEventListener('change',e=>{reduced=e.matches;syncMotion()});document.addEventListener('visibilitychange',()=>{syncMotion();if(document.hidden&&'speechSynthesis'in window)speechSynthesis.cancel()});
$('#open-menu').onclick=()=>$('#menu-dialog').showModal();$('#restart-menu').onclick=()=>{$('#menu-dialog').close();reset()};$('#open-saved').onclick=()=>{renderSaved();$('#saved-dialog').showModal()};document.querySelectorAll('.dialog-close').forEach(b=>b.onclick=()=>b.closest('dialog').close());$('#saved-list').addEventListener('click',e=>{const b=e.target.closest('[data-remove]');if(b)save(b.dataset.remove)});window.addEventListener('pagehide',()=>{if(requestController)requestController.abort();stopVoice();if('speechSynthesis'in window)speechSynthesis.cancel()});savedCount();syncMotion();
})();
