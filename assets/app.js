const $=id=>document.getElementById(id); let q=2,stage=1;const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});const NORMAL=[0,12,20,29,38,46,54];const PROMO_END=Date.parse('2026-12-29T02:59:59Z');const PROMO=[0,8.4,16.8,25.2,33.6,42,50.4];const promoOn=()=>Date.now()<=PROMO_END;let prices=promoOn()?PROMO:NORMAL;const price=n=>prices[n]??null;const short=n=>'R$ '+(Number.isInteger(n)?n:n.toFixed(2).replace('.',','));const label=()=>q>6?'Sob consulta':money(price(q));
const NORMAL_HREF='https://wa.me/5548920045330?text=Ol%C3%A1%21%20Gostaria%20de%20pedir%202%20pudins%20da%20Del%C3%ADcias%20da%20Raily.%20Gostaria%20de%20combinar%20a%20entrega%20e%20o%20pagamento%20pelo%20WhatsApp.';
const PROMO_HREF='https://wa.me/5548920045330?text=Ol%C3%A1!%20Quero%20aproveitar%20a%20oferta%20rel%C3%A2mpago%20de%20hoje%3A%20pudim%20artesanal%20por%20R%24%208%2C40%20a%20unidade.%20Gostaria%20de%20combinar%20a%20entrega%20e%20o%20pagamento%20pelo%20WhatsApp.';
const BOLT='<svg class="bolt" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h6l-2 8 9-12h-6l2-8z"/></svg>';
let promoTimer=null;
function fmtLeft(ms){const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor((s%3600)/60),r=s%60;return [h,m,r].map(v=>String(v).padStart(2,'0')).join(':')}
function updatePromoClock(){if(!promoOn())return;const left=fmtLeft(PROMO_END-Date.now());document.querySelectorAll('[data-promo-countdown]').forEach(el=>{el.textContent=left})}
const PROMO_VALID_UNTIL='2026-12-28T23:59:59-03:00';
const PROMO_OFFER_NOTE='Oferta relâmpago de 28/12/2026: preço promocional válido até 23h59 (horário de Brasília), enquanto durar o estoque. Entrega grátis na Ponte do Imaruim; acima de 6 pudins, consulte pelo WhatsApp.';
function syncStructuredData(on){
  const el=document.getElementById('ld-json');if(!el)return;
  try{
    const data=JSON.parse(el.textContent),graph=data['@graph']||[];
    const biz=graph.find(n=>n&&n['@type']==='LocalBusiness');if(!biz)return;
    biz.priceRange=on?'R$ 8,40–50,40':'R$ 12–54';
    const items=biz.hasOfferCatalog&&biz.hasOfferCatalog.itemListElement;
    if(!Array.isArray(items))return;
    items.forEach((prod,i)=>{
      const offer=prod&&prod.offers;if(!offer)return;
      const p=on?PROMO[i+1]:NORMAL[i+1];if(p==null)return;
      offer.price=p.toFixed(2);
      offer.priceCurrency='BRL';
      offer.availability='https://schema.org/InStock';
      if(on){offer.priceValidUntil=PROMO_VALID_UNTIL;offer.description=PROMO_OFFER_NOTE}
      else{delete offer.priceValidUntil;delete offer.description}
    });
    el.textContent=JSON.stringify(data);
  }catch(e){}
}
function applyPromoUI(){
  const on=promoOn();prices=on?PROMO:NORMAL;
  document.body.classList.toggle('promo-on',on);
  syncStructuredData(on);
  document.querySelectorAll('.menu-tile').forEach(b=>{
    const n=Number(b.dataset.choose),pr=on?PROMO[n]:NORMAL[n];
    b.setAttribute('aria-label','Escolher '+n+' '+(n>1?'pudins':'pudim')+' por '+short(pr).replace('R$ ','')+' reais');
    b.querySelector('strong').textContent=short(pr);
    b.querySelector('.tile-meta small').textContent=money(pr/n)+'/un.';
    let s=b.querySelector('.tile-saving'),sv=n*12-pr;
    if(sv>0){if(!s){s=document.createElement('span');s.className='tile-saving';b.querySelector('.tile-meta').append(s)}s.textContent='Poupe '+short(sv)}else if(s){s.remove()}
    const badge=b.querySelector('.tile-badge');if(badge)badge.textContent=on?'Maior economia':'Menor preço/un.';
  });
  const kick=$('dealKicker'),title=$('dealTitle'),note=$('dealNote'),wa=$('heroWa'),choose=$('heroChoose');
  if(kick&&title&&note&&wa&&choose){
    if(on){kick.innerHTML=BOLT+'Relâmpago · só hoje';title.innerHTML='Pudim a <span class="deal-price">R$ 8,40</span>';note.innerHTML='Só hoje (28/12) · antes <s>R$ 12</s>';wa.href=PROMO_HREF;choose.textContent='Quero aproveitar'}
    else{kick.textContent='Oferta da dupla';title.textContent='2 por R$ 20';note.textContent='Economize R$ 4 · sem taxas extras';wa.href=NORMAL_HREF;choose.textContent='Quero a dupla'}
  }
  const ck=$('combosKicker'),cn=$('combosNote');
  if(ck)ck.textContent=on?'Oferta relâmpago · só hoje':'Quanto mais, melhor';
  if(cn)cn.textContent=on?'Todos os pudins a R$ 8,40 a unidade, só hoje (28/12).':'Quanto mais você leva, menor o preço por unidade.';
  if(on){updatePromoClock();if(!promoTimer)promoTimer=setInterval(()=>{if(!promoOn()){clearInterval(promoTimer);promoTimer=null;applyPromoUI();render()}else updatePromoClock()},1000)}
  else if(promoTimer){clearInterval(promoTimer);promoTimer=null}
}
// Google Analytics 4: estatísticas opcionais, somente com consentimento.
const GA_ID='G-9W1TCD8Z56';
let analytics=false,gaLoaded=false;
function event(name,params={}){if(analytics&&typeof window.gtag==='function'){try{window.gtag('event',name,params)}catch(e){}}}
function consent(v){
  try{localStorage.setItem('raily_stats',v)}catch(e){}
  if(v==='yes'&&/^G-[A-Z0-9]+$/.test(GA_ID)){
    window['ga-disable-'+GA_ID]=false;
    if(!gaLoaded){
      window.dataLayer=window.dataLayer||[];
      window.gtag=function(){window.dataLayer.push(arguments)};
      window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      window.gtag('js',new Date());
      window.gtag('config',GA_ID,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname});
      const sc=document.createElement('script');sc.async=true;sc.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;document.head.append(sc);gaLoaded=true;
    }else if(!analytics){window.gtag('consent','update',{analytics_storage:'granted'})}
    analytics=true;
  }else if(v==='no'){
    analytics=false;
    if(gaLoaded){window.gtag('consent','update',{analytics_storage:'denied'});window['ga-disable-'+GA_ID]=true}
  }
  $('consent').hidden=true;
}
try{if(localStorage.getItem('raily_stats')==='yes')consent('yes');else if(!localStorage.getItem('raily_stats')&&GA_ID)$('consent').hidden=false}catch(e){}
$('privacy').onclick=()=>{$('consent').hidden=!$('consent').hidden};$('allow').onclick=()=>consent('yes');$('deny').onclick=()=>consent('no');
function positionDot(){const dot=document.querySelector('.combo-dot'),cards=document.querySelector('.cards'),active=document.querySelector('.menu-tile[aria-pressed="true"]');if(!dot||!cards)return;if(!active){dot.style.opacity='0';return}const r=active.getBoundingClientRect(),c=cards.getBoundingClientRect();dot.style.opacity='1';dot.style.transform=`translateX(${r.left-c.left+r.width/2-4.5}px)`}

function render(){ document.querySelectorAll('.menu-tile').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.choose)===q)));positionDot(); $('quantity').textContent=q;$('minus').disabled=q<=1;$('plus').disabled=q>=999;const t=label();['total','stickyTotal'].forEach(id=>{const el=$(id);const changed=el.textContent&&el.textContent!==t;el.textContent=t;if(changed){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}});$('stickyQty').textContent=q+(q===1?' pudim':' pudins');$('upsell').hidden=q>=6;$('upsellText').textContent=q<6?'Por apenas mais '+money(price(q+1)-price(q))+', leve '+(q+1)+' pudins!':'';$('unitPrice').textContent=q<=6?money(price(q)/q)+' por unidade':'Preço final a combinar';$('next').textContent=q>6?'Solicitar orçamento':'Continuar para entrega';$('saving').textContent=q>6?'Desconto especial: confirme o valor final pelo WhatsApp, sem taxas extras.':(q>1||promoOn())?'Você economiza '+money(q*12-price(q))+'!':'';$('stickyAction').textContent=q>6?'Consultar preço':stage===2?'Dados de entrega':'Fazer pedido';$('send').textContent=q>6?'Consultar desconto pelo WhatsApp':'Enviar pedido pelo WhatsApp'}function setQty(n){q=Math.max(1,Math.min(999,n));render();event('select_quantity',{quantity:q})}function go(n){stage=n;$('stage1').hidden=n!==1;$('stage2').hidden=n!==2;[$('stage1'),$('stage2')].forEach(p=>p.classList.remove('panel-in'));const shown=n===1?$('stage1'):$('stage2');void shown.offsetWidth;shown.classList.add('panel-in');$('s1').classList.toggle('active',n===1);$('s2').classList.toggle('active',n===2);$('s1').setAttribute('aria-current',n===1?'step':'false');$('s2').setAttribute('aria-current',n===2?'step':'false');render();if(n===2)$('name').focus({preventScroll:true});else $('minus').focus({preventScroll:true})}document.querySelectorAll('[data-choose]').forEach(b=>b.onclick=()=>{setQty(Number(b.dataset.choose));go(1);$('pedido').scrollIntoView()});$('minus').onclick=()=>setQty(q-1);$('plus').onclick=$('add').onclick=()=>setQty(q+1);$('next').onclick=()=>{go(2);$('pedido').scrollIntoView({block:'start'});event('begin_checkout',{quantity:q})};$('back').onclick=()=>go(1);
$('gps').onclick=()=>{if(!navigator.geolocation||!window.isSecureContext){$('gpsStatus').textContent='GPS indisponível. Digite o endereço ou cole um link.';return}$('gps').disabled=true;$('gpsStatus').textContent='Buscando localização…';navigator.geolocation.getCurrentPosition(p=>{$('location').value='https://www.google.com/maps?q='+p.coords.latitude+','+p.coords.longitude;$('address').setCustomValidity('');$('gpsStatus').textContent='Localização adicionada. Confira e informe o complemento, se necessário.';$('gps').disabled=false},()=>{$('gpsStatus').textContent='Não foi possível obter a localização. Digite o endereço ou cole um link.';$('gps').disabled=false},{timeout:12000,maximumAge:0,enableHighAccuracy:true})};$('stage2').onsubmit=e=>{e.preventDefault();const name=$('name').value.trim(),address=$('address').value.trim(),loc=$('location').value.trim();if(!name){$('name').focus();return}if(!$('combine').checked&&!address&&!loc){$('address').setCustomValidity('Informe o endereço, a localização ou marque que vai combinar pelo WhatsApp.');$('address').reportValidity();return}const msg=['Olá! Gostaria de pedir '+q+' pudim(ns) da Delícias da Raily.','Nome: '+name,address?'Endereço: '+address:'',loc?'Localização: '+loc:'',$('combine').checked?'Entrega: a combinar pelo WhatsApp.':'',q>6?'Gostaria de consultar um desconto especial e o valor final, sem taxas extras.':'Total a pagar (sem taxas extras): '+money(price(q)),promoOn()&&q<=6?'Oferta relâmpago aplicada: R$ 8,40 por unidade (válida só hoje, 28/12/2026, até 23h59).':'',$('note').value.trim()?'Observações: '+$('note').value.trim():'','Gostaria de confirmar a disponibilidade e a entrega, sem custos adicionais.'].filter(Boolean).join('\n');event('whatsapp_click',{placement:'order_form',quantity:q,quote:q>6?'yes':'no'});try{fetch('/api/alerta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:q,total:q>6?'':money(price(q))}),keepalive:true}).catch(function(){})}catch(e){}window.location.href='https://wa.me/5548920045330?text='+encodeURIComponent(msg)};['address','location'].forEach(id=>$(id).addEventListener('input',()=>$('address').setCustomValidity('')));$('share').onclick=async()=>{const url='https://deliciasdaraily.com.br/';try{if(navigator.share)await navigator.share({title:'Delícias da Raily',url});else{await navigator.clipboard.writeText(url);$('shareStatus').textContent='Link copiado!'}}catch(e){$('shareStatus').textContent='Compartilhe: '+url}};applyPromoUI();render();/* Movimento: barra fixa aparece ao sair do hero */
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
    event('whatsapp_click',{placement:'suggestion_form'});
    try{fetch('/api/alerta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({label:'Enviar sugestão'}),keepalive:true}).catch(function(){})}catch(e){}
    window.location.href='https://wa.me/5548920045330?text='+encodeURIComponent(msg);
  });
})();

/* Aviso de alarma: qualquer link que abra o WhatsApp com um recado */
(function(){
  var enviar=function(label){try{fetch('/api/alerta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({label:String(label||'WhatsApp').slice(0,60)}),keepalive:true}).catch(function(){})}catch(e){}};
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;
    if(!a) return;
    var host;try{host=new URL(a.href).hostname}catch(err){return}
    if(host==='www.ifood.com.br'||host==='ifood.com.br'){event('ifood_click',{placement:'hero'});return}
    if(host!=='wa.me') return;
    var placement=a.id==='heroWa'?'hero':a.closest('#combos')?'combos':a.closest('#opinioes')?'feedback':a.closest('footer')?'footer':a.closest('.promo-bar')?'promotion':'other';
    event('whatsapp_click',{placement:placement});
    var label=(a.textContent||'').replace(/\s+/g,' ').trim()||a.getAttribute('aria-label')||'WhatsApp';
    enviar(label);
  },true);
})();
