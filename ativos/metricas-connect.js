'use strict';
(() => {
 const tag = document.querySelector('script[data-ga4-connect]');
 const id = tag?.dataset.ga4Connect || '';
 const key = 'bf-connect-analytics-v1';
 const destino = 'https://connectblackflow.app.br/';
 const origens = new Map([['instagram','social'],['planetabrasileiro','referral'],
   ['senior_bem_estar','referral'],['site_happyfeet','referral'],['google','organic'],['bing','organic']]);
 const params = new URLSearchParams(location.search);
 const source = params.get('utm_source');
 const paid = source === 'site_happyfeet' && params.get('utm_medium') === 'paid_referral';
 const canal = paid ? 'site_happyfeet_ads' : origens.has(source) ? source : 'direto_ou_outro';
 const safeURL = new URL(destino);
 if (origens.has(source)) {
   safeURL.searchParams.set('utm_source', source);
   safeURL.searchParams.set('utm_medium', paid ? 'paid_referral' : origens.get(source));
 }
 let enabled = false, started = false;
 const eligible = /^G-[A-Z0-9]{8,15}$/.test(id);
 const bits = () => ({page_location:safeURL.href,page_referrer:destino,page_title:'BlackFlow Connect',origem_canal:canal});
 const read=()=>{try{return localStorage.getItem(key)}catch{return null}};
 const write=v=>{try{localStorage.setItem(key,v)}catch{}};
 function event(name) {
  if (!enabled || !eligible || !['page_view','agenda_click','whatsapp_click','clinic_site_click'].includes(name)) return;
  window.gtag('event', name, bits());
 }
 function allow(loud=true) {
  if (!eligible) return;
  if (loud) write('aceito');
  window['ga-disable-'+id]=false;enabled=true;
  if (started) {window.gtag('consent','update',{analytics_storage:'granted'});return}
  started=true;window.dataLayer=window.dataLayer||[];
  window.gtag=function(){window.dataLayer.push(arguments)};
  window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.gtag('js',new Date());
  window.gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,...bits()});
  const loader=document.createElement('script'); loader.async=true;
  loader.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);
  document.head.appendChild(loader); event('page_view');
 }
 function deny() {
  write('recusado'); enabled=false;
  if(eligible) window['ga-disable-'+id]=true;
  if(started) window.gtag('consent','update',{analytics_storage:'denied'});
  for(const a of document.cookie.split(';')){
   const name=a.trim().split('=')[0];
   if (/^_ga(?:_[A-Z0-9]+)?$/.test(name)){
    document.cookie=name+'=; Path=/; Max-Age=0; Secure; SameSite=Lax';
    document.cookie=name+'=; Domain=connectblackflow.app.br; Path=/; Max-Age=0; Secure; SameSite=Lax';
   }
  }
 }
 if(read()==='aceito') allow(false);
 document.addEventListener('click',e=>{
   if(e.target.closest('[data-consent-analytics="allow"]')){allow();return}
   if(e.target.closest('[data-consent-analytics="deny"]')){deny();return}
   const a=e.target.closest('a[href]');if(!a)return;
   const u=new URL(a.href);
   if(u.origin==='https://blackflow.app.br' && u.pathname==='/a/' && a.matches('.agenda-direta'))event('agenda_click');
   if(u.origin==='https://clinicahappyfeet.com.br' && u.pathname==='/' && a.matches('[data-site-oficial]'))event('clinic_site_click');
   if(u.origin==='https://wa.me' && a.matches('[data-contato-marca]'))event('whatsapp_click');
 });
})();