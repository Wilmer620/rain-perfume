(() => {
 const form=document.getElementById('nlForm'),input=document.getElementById('nlInput'),msg=document.getElementById('nlMsg');
 let type='email';
 if(input){input.setAttribute('aria-label','邮箱或手机号');input.autocomplete='email';}
 if(msg){msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');}
 for(const [id,value]of [['nlToggleEmail','email'],['nlTogglePhone','phone']])document.getElementById(id)?.addEventListener('click',()=>{type=value;input.type=value==='email'?'email':'tel';input.placeholder=value==='email'?'你的邮箱地址':'你的手机号码';input.autocomplete=value==='email'?'email':'tel';document.getElementById('nlToggleEmail')?.classList.toggle('active',value==='email');document.getElementById('nlTogglePhone')?.classList.toggle('active',value==='phone');});
 form?.addEventListener('submit',async e=>{e.preventDefault();if(!form.reportValidity())return;const button=form.querySelector('button');button.disabled=true;msg.textContent='正在登记…';msg.classList.add('show');try{const response=await fetch('/api/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contact:input.value,type})});const data=await response.json();if(!response.ok||!data.ok)throw Error(data.message||'暂时无法登记，请重试。');msg.textContent=data.message;input.value='';}catch(error){msg.textContent='未能登记，填写内容已保留，请稍后重试。';}finally{button.disabled=false;}});
 document.getElementById('qrNarrBtn')?.addEventListener('click',async e=>{e.stopImmediatePropagation();const name=document.getElementById('qrCn').textContent;try{const response=await fetch('/assets/catalog.json');const catalog=await response.json();const product=catalog.products.find(p=>name===p.cn+' · '+p.key);if(product)location.href='/perfume/'+product.id+'.html';}catch{}},true);
 for(const [id,label]of [['rtPrev','上一个系列'],['rtNext','下一个系列'],['musicBtn','切换雨声'],['backTop','回到页首']])document.getElementById(id)?.setAttribute('aria-label',label);
 if(location.hash==='#simRain'){document.getElementById('entrance')?.remove();setTimeout(()=>document.getElementById('simRain')?.scrollIntoView(),100);}
})();
