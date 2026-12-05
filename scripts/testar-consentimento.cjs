const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const asset=fs.readFileSync(path.join(__dirname,'..','ativos','metricas-connect.js'),'utf8');
const fakeCandidate='nome-ficticio-qa';
function executar(stored,source='instagram'){
 let click, cookie='', saved=stored;
 const loads=[];
 const doc={head:{appendChild:x=>loads.push(x.src)},createElement:()=>({}),
  querySelector:()=>({dataset:{ga4Connect:'G-013G8CH652'}}),addEventListener:(n,f)=>{if(n==='click')click=f},
  get cookie(){return cookie},set cookie(x){cookie=x}};
 const w={};
 vm.runInNewContext(asset,{URL,URLSearchParams,Set,document:doc,window:w,location:{search:'?utm_source='+encodeURIComponent(source)+'&agenda='+fakeCandidate+'&pesquisa='+fakeCandidate},localStorage:{getItem:()=>saved,setItem:(k,v)=>{saved=v}}});
 const dispatch=(selector,anchor)=>click({target:{closest:x=>x===selector?(anchor||{}):null}});
 return {w,loads,dispatch};
}
const cl={href:'https://blackflow.app.br/a/?c='+fakeCandidate,matches:x=>x==='.agenda-direta'};
const site={href:'https://clinicahappyfeet.com.br/?x='+fakeCandidate,matches:x=>x==='[data-site-oficial]'};
const e=executar(null);e.dispatch('a[href]',cl);e.dispatch('a[href]',site);assert.equal(e.loads.length,0);assert.equal(e.w.dataLayer,undefined);
e.dispatch('[data-consent-analytics="allow"]');assert.equal(e.loads.length,1);
e.dispatch('a[href]',cl);e.dispatch('a[href]',site);
assert.deepEqual(Array.from(e.w.dataLayer).filter(x=>x[0]==='event').map(x=>x[1]),['page_view','agenda_click','clinic_site_click']);
assert.doesNotMatch(JSON.stringify(e.w.dataLayer),new RegExp(fakeCandidate));
e.dispatch('[data-consent-analytics="deny"]');
const n=e.w.dataLayer.length;e.dispatch('a[href]',cl);assert.equal(e.w.dataLayer.length,n);
assert.equal(e.w['ga-disable-G-013G8CH652'],true);
assert.equal(executar('recusado').loads.length,0);
for(const source of ['senior_bem_estar','site_happyfeet']){
 const t=executar('aceito',source);
 const [, , bits]=Array.from(t.w.dataLayer).find(x=>x[0]==='event');
 assert.equal(bits.origem_canal,source);
 assert.equal(new URL(bits.page_location).searchParams.get('utm_medium'),'referral');
 assert.doesNotMatch(JSON.stringify(bits),new RegExp(fakeCandidate));
}
console.log('Consentimento: sem carregamento antes de aceitar; links públicos medidos sem nomes ou pesquisa; revogação e recusa impedem novos eventos. Rede real não utilizada.');