const $=id=>document.getElementById(id); let q=2,stage=1;const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});const prices=[0,12,20,29,38,46,54];const price=n=>prices[n]??null;const label=()=>q>6?'Sob consulta':money(price(q));
// Configure o ID de medição GA4 antes de publicar. Estatísticas só após consentimento.
const GA_ID='';let analytics=false;function event(name,params={}){if(analytics)window.gtag('event',name,params)}function consent(v){try{localStorage.setItem('raily_stats',v)}catch(e){}if(v==='yes'&&/^G-[A-Z0-9]+$/.test(GA_ID)&&!analytics){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',GA_ID);const sc=document.createElement('script');sc.async=true;sc.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;document.head.append(sc);analytics=true}else if(v==='no'&&analytics){window['ga-disable-'+GA_ID]=true;analytics=false} $('consent').hidden=true}try{if(localStorage.getItem('raily_stats')==='yes')consent('yes');else if(!localStorage.getItem('raily_stats')&&GA_ID)$('consent').hidden=false}catch(e){}$('privacy').onclick=()=>{$('consent').hidden=!$('consent').hidden};$('allow').onclick=()=>{window['ga-disable-'+GA_ID]=false;consent('yes')};$('deny').onclick=()=>consent('no');
function positionDot(){const dot=document.querySelector('.combo-dot'),cards=document.querySelector('.cards'),active=document.querySelector('.menu-tile[aria-pressed="true"]');if(!dot||!cards)return;if(!active){dot.style.opacity='0';return}const r=active.getBoundingClientRect(),c=cards.getBoundingClientRect();dot.style.opacity='1';dot.style.transform=`translateX(${r.left-c.left+r.width/2-4.5}px)`}

function render(){ document.querySelectorAll('.menu-tile').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.choose)===q)));positionDot(); $('quantity').textContent=q;$('minus').disabled=q<=1;$('plus').disabled=q>=999;const t=label();['total','stickyTotal'].forEach(id=>{const el=$(id);const changed=el.textContent&&el.textContent!==t;el.textContent=t;if(changed){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}});$('stickyQty').textContent=q+(q===1?' pudim':' pudins');$('upsell').hidden=q>=6;$('upsellText').textContent=q<6?'Por apenas mais '+money(price(q+1)-price(q))+', leve '+(q+1)+' pudins!':'';$('unitPrice').textContent=q<=6?money(price(q)/q)+' por unidade':'Preço final a combinar';$('next').textContent=q>6?'Solicitar orçamento':'Continuar para entrega';$('saving').textContent=q>6?'Desconto especial: confirme o valor final pelo WhatsApp, sem taxas extras.':q>1?'Você economiza '+money(q*12-price(q))+'!':'';$('stickyAction').textContent=q>6?'Consultar preço':stage===2?'Dados de entrega':'Fazer pedido';$('send').textContent=q>6?'Consultar desconto pelo WhatsApp':'Enviar pedido pelo WhatsApp'}function setQty(n){q=Math.max(1,Math.min(999,n));render();event('select_quantity',{quantity:q})}function go(n){stage=n;$('stage1').hidden=n!==1;$('stage2').hidden=n!==2;[$('stage1'),$('stage2')].forEach(p=>p.classList.remove('panel-in'));const shown=n===1?$('stage1'):$('stage2');void shown.offsetWidth;shown.classList.add('panel-in');$('s1').classList.toggle('active',n===1);$('s2').classList.toggle('active',n===2);$('s1').setAttribute('aria-current',n===1?'step':'false');$('s2').setAttribute('aria-current',n===2?'step':'false');render();if(n===2)$('name').focus({preventScroll:true});else $('minus').focus({preventScroll:true})}document.querySelectorAll('[data-choose]').forEach(b=>b.onclick=()=>{setQty(Number(b.dataset.choose));go(1);$('pedido').scrollIntoView()});$('minus').onclick=()=>setQty(q-1);$('plus').onclick=$('add').onclick=()=>setQty(q+1);$('next').onclick=()=>{go(2);$('pedido').scrollIntoView({block:'start'});event('begin_checkout',{quantity:q})};$('back').onclick=()=>go(1);
$('gps').onclick=()=>{if(!navigator.geolocation||!window.isSecureContext){$('gpsStatus').textContent='GPS indisponível. Digite o endereço ou cole um link.';return}$('gps').disabled=true;$('gpsStatus').textContent='Buscando localização…';navigator.geolocation.getCurrentPosition(p=>{$('location').value='https://www.google.com/maps?q='+p.coords.latitude+','+p.coords.longitude;$('address').setCustomValidity('');$('gpsStatus').textContent='Localização adicionada. Confira e informe o complemento, se necessário.';$('gps').disabled=false},()=>{$('gpsStatus').textContent='Não foi possível obter a localização. Digite o endereço ou cole um link.';$('gps').disabled=false},{timeout:12000,maximumAge:0,enableHighAccuracy:true})};$('stage2').onsubmit=e=>{e.preventDefault();const name=$('name').value.trim(),address=$('address').value.trim(),loc=$('location').value.trim();if(!name){$('name').focus();return}if(!$('combine').checked&&!address&&!loc){$('address').setCustomValidity('Informe o endereço, a localização ou marque que vai combinar pelo WhatsApp.');$('address').reportValidity();return}const msg=['Olá! Gostaria de pedir '+q+' pudim(ns) da Delícias da Raily.','Nome: '+name,address?'Endereço: '+address:'',loc?'Localização: '+loc:'',$('combine').checked?'Entrega: a combinar pelo WhatsApp.':'',q>6?'Gostaria de consultar um desconto especial e o valor final, sem taxas extras.':'Total a pagar (sem taxas extras): '+money(price(q)),$('note').value.trim()?'Observações: '+$('note').value.trim():'','Gostaria de confirmar a disponibilidade e a entrega, sem custos adicionais.'].filter(Boolean).join('\n');event('whatsapp_click',{quantity:q,quote:q>6});try{fetch('/api/alerta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:q,total:q>6?'':money(price(q))}),keepalive:true}).catch(function(){})}catch(e){}window.location.href='https://wa.me/5548920045330?text='+encodeURIComponent(msg)};['address','location'].forEach(id=>$(id).addEventListener('input',()=>$('address').setCustomValidity('')));$('share').onclick=async()=>{const url='https://deliciasdaraily.com.br/';try{if(navigator.share)await navigator.share({title:'Delícias da Raily',url});else{await navigator.clipboard.writeText(url);$('shareStatus').textContent='Link copiado!'}}catch(e){$('shareStatus').textContent='Compartilhe: '+url}};render();
/* Movimento: barra fixa aparece ao sair do hero */
(function(){
  const sticky=document.querySelector('.sticky'), hero=document.querySelector('.hero');
  if(!sticky||!hero) return;
  let limit=0;
  const update=()=>{ sticky.classList.toggle('is-hidden',window.scrollY<limit); };
  const measure=()=>{ limit=hero.offsetTop+hero.offsetHeight-120; update(); };
  measure();
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',measure,{passive:true});
  window.addEventListener('load',measure);
})();
/* Progreso de lectura y navegación de fotos */
(function(){
  const bar=document.querySelector('.scroll-progress');
  if(!bar) return;
  const update=()=>{
    const h=document.documentElement.scrollHeight-window.innerHeight;
    const p=h>0?Math.min(1,window.scrollY/h):0;
    bar.style.transform=`scaleX(${p})`;
  };
  update();
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update,{passive:true});
})();

/* Sugestões e recomendações: monta a mensagem e abre o WhatsApp */
(function(){
  const form=document.getElementById('suggestionForm');
  if(!form) return;
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const name=document.getElementById('sugName').value.trim();
    const text=document.getElementById('sugText').value.trim();
    if(!name||!text) return;
    const publish=document.getElementById('sugPublish').checked?'Autorizo publicar a mensagem na página.':'Não autorizo publicação.';
    const msg=['Olá! Gostaria de deixar uma recomendação ou sugestão para a Delícias da Raily.','Nome: '+name,'','Mensagem: '+text,'',publish].join('\n');
    try{fetch('/api/alerta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({label:'Enviar sugestão'}),keepalive:true}).catch(function(){})}catch(e){}
    window.location.href='https://wa.me/5548920045330?text='+encodeURIComponent(msg);
  });
})();

/* Aviso de alarma: qualquer link que abra o WhatsApp com um recado */
(function(){
  var enviar=function(label){try{fetch('/api/alerta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({label:String(label||'WhatsApp').slice(0,60)}),keepalive:true}).catch(function(){})}catch(e){}};
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest?e.target.closest('a[href*="wa.me"]'):null;
    if(!a) return;
    var label=(a.textContent||'').replace(/\s+/g,' ').trim()||a.getAttribute('aria-label')||'WhatsApp';
    enviar(label);
  },true);
})();