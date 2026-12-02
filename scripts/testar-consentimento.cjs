const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const asset=fs.readFileSync(path.join(__dirname,'..','ativos','metricas-connect.js'),'utf8');
const fakeCandidate='nome-ficticio-qa';
function executar(stored){
 let click, cookie='', saved=stored;
 const loads=[];
 const doc={head:{appendChild:x=>loads.push(x.src)},createElement:()=>({}),
  querySelector:()=>({dataset:{ga4Connect:'G-013G8CH652'}}),addEventListener:(n,f)=>{if(n==='click')click=f},
  get cookie(){return cookie},set cookie(x){cookie=x}};
 const w={};
 vm.runInNewContext(asset,{URL,URLSearchParams,Set,document:doc,window:w,location:{search:'?utm_source=instagram&pesquisa='+fakeCandidate},localStorage:{getItem:()=>saved,setItem:(k,v)=>{saved=v}}});
 const dispatch=(selector,anchor)=>click({target:{closest:x=>x===selector?(anchor||{}):null}});
 return {w,loads,dispatch};
}
const cl={href:'https://blackflow.app.br/a/?c='+fakeCandidate,matches:x=>x==='.agenda-direta'};
const e=executar(null);e.dispatch('a[href]',cl);assert.equal(e.loads.length,0);assert.equal(e.w.dataLayer,undefined);
e.dispatch('[data-consent-analytics="allow"]');assert.equal(e.loads.length,1);
e.dispatch('a[href]',cl);
assert.deepEqual(Array.from(e.w.dataLayer).filter(x=>x[0]==='event').map(x=>x[1]),['page_view','agenda_click']);
assert.doesNotMatch(JSON.stringify(e.w.dataLayer),new RegExp(fakeCandidate));
e.dispatch('[data-consent-analytics="deny"]');
const n=e.w.dataLayer.length;e.dispatch('a[href]',cl);assert.equal(e.w.dataLayer.length,n);
assert.equal(e.w['ga-disable-G-013G8CH652'],true);
assert.equal(executar('recusado').loads.length,0);
console.log('Consentimento: sem carregamento antes de aceitar; links públicos medidos sem nomes ou pesquisa; revogação e recusa impedem novos eventos. Rede real não utilizada.');