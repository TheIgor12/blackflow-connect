import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
const req=createRequire((process.env.CONNECT_QA_DEPS||'/tmp/connectqa')+'/package.json');
const pw=req('playwright-core'), mod=req('@sparticuz/chromium'), bin=mod.default||mod;
const path=new Map(Object.entries({'/':'index.html','/404.html':'404.html','/ativos/consentimento-connect.js':'ativos/consentimento-connect.js','/ativos/consentimento-connect.css':'ativos/consentimento-connect.css','/ativos/connect.css':'ativos/connect.css','/ativos/connect.js':'ativos/connect.js','/ativos/metricas-connect.js':'ativos/metricas-connect.js','/ativos/rota-perfil.js':'ativos/rota-perfil.js','/ativos/blackflow-icone.png':'ativos/blackflow-icone.png'}));
const tipo={html:'text/html; charset=utf-8',css:'text/css',js:'application/javascript',png:'image/png'};
const srv=createServer((q,r)=>{
 const file=path.get(new URL(q.url,'http://localhost').pathname);
 if(!file){r.writeHead(404).end();return}
 r.writeHead(200,{'Content-Type':tipo[file.split('.').at(-1)]});r.end(readFileSync(new URL('../'+file,import.meta.url)));
});
await new Promise((resolve,reject)=>{srv.once('error',reject);srv.listen(0,'127.0.0.1',resolve);});
const url='http://127.0.0.1:'+srv.address().port+'/';
const dados=[
 {nome:'Clínica de Podologia QA',cidade:'Jaraguá do Sul',uf:'SC',endereco:'Rua Fictícia',segmento:'podologia',agenda:'clinica-de-podologia-happyfeet',disponivel:true,servicos:['Podoprofilaxia','Limpeza dos pés']},
 {nome:'Consultório QA',cidade:'Joinville',uf:'SC',segmento:'odontologia',endereco:'Rua Fictícia Odonto, 27',agenda:'consultorio-qa',disponivel:false,servicos:['Limpeza dental']}
];
let browser;
try{
 for(const viewport of [{width:1366,height:900},{width:390,height:840},{width:320,height:680}]){
  browser=await pw.chromium.launch({executablePath:process.env.CONNECT_CHROMIUM||await bin.executablePath(),args:bin.args});
  const page=await browser.newPage({viewport,serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.policyWarnings=[];addEventListener('securitypolicyviolation',e=>policyWarnings.push(e.effectiveDirective))});
  let tagLoads=0;
  let chamadas=0,tentativa1;
  const aguardando=new Promise(r=>{tentativa1=r});
  await page.route('**/*',async route=>{
   const endereco=route.request().url();
   if(endereco.startsWith(url))return route.continue();
   if(endereco.endsWith('/rpc/bf_connect_diretorio_v2')){
    chamadas++;
    if(chamadas===1){await aguardando;return route.fulfill({status:503})}
    return route.fulfill({json:dados});
   }
   if(endereco.startsWith('https://www.googletagmanager.com/gtag/js?')){
    tagLoads++;return route.fulfill({contentType:'application/javascript',body:'window.tagFixture=true'});
   }
   if(endereco==='https://blackflow.app.br/a/?c=clinica-de-podologia-happyfeet'){
    assert.equal(route.request().headers().referer,undefined);
    return route.fulfill({contentType:'text/html; charset=utf-8',body:'<h1>Agenda fictícia</h1>'});
   }
   return route.abort();
  });
  await page.goto(url+'?utm_source=instagram&busca=nome-de-teste');
  assert.equal(tagLoads,0);
  await page.getByRole('button',{name:'Recusar',exact:true}).click();
  assert.equal(tagLoads,0);
  const busca=page.getByRole('form',{name:'Filtrar resultados de atendimento'});
  const submit=busca.getByRole('button',{name:'Buscar'});
  const termo=busca.getByLabel('Serviço ou nome');
  const cidade=busca.getByLabel('Cidade');
  const status=page.locator('#resultado');
  await termo.fill('podoprofilaxia');await cidade.selectOption('Jaraguá do Sul');
  await submit.click();
  assert.match(await status.innerText(),/Carregando/);
  assert.equal(await page.getByText(/Nenhum resultado/).count(),0);
  tentativa1();
  await status.filter({hasText:'Não foi possível carregar'}).waitFor();
  await submit.click();
  assert.match(await status.innerText(),/Não foi possível carregar/);
  await page.getByRole('button',{name:'Tentar novamente'}).click();
  await status.filter({hasText:'1 resultado'}).waitFor();
  assert.equal(chamadas,2);
  assert.equal(await termo.inputValue(),'podoprofilaxia');
  assert.equal(await cidade.inputValue(),'Jaraguá do Sul');
  const card=page.getByRole('article').filter({hasText:'Clínica de Podologia QA'});
  assert.equal(await page.locator('#perfis article').count(),1);
  const agenda=card.getByRole('link',{name:/Ver horários/});
  assert.equal(await agenda.getAttribute('href'),'https://blackflow.app.br/a/?c=clinica-de-podologia-happyfeet');
  await card.getByRole('button',{name:/Ver perfil/}).click();
  await page.getByRole('listitem').getByText('Podoprofilaxia',{exact:true}).waitFor();
  const site=page.locator('#perfil').getByRole('link',{name:'Visitar site oficial'});
  assert.equal(await site.getAttribute('href'),'https://clinicahappyfeet.com.br/?utm_source=blackflow_connect&utm_medium=referral&utm_campaign=happyfeet_agendamento');
  assert.equal(await site.getAttribute('rel'),'noreferrer');
  await page.keyboard.press('Escape');
  await termo.fill('pes');await submit.click();
  assert.match(await status.innerText(),/^1 resultado$/);
  await termo.fill('Nome inexistente');await submit.click();
  assert.match(await status.innerText(),/^0 resultados$/);
  await page.getByText(/Nenhum resultado/).waitFor();
  await page.getByRole('button',{name:'Limpar filtros'}).click();
  assert.equal(await page.locator('#perfis article').count(),2);
  const semAgenda=page.getByRole('article').filter({hasText:'Consultório QA'});
  await semAgenda.getByText('Rua Fictícia Odonto, 27',{exact:true}).waitFor();
  await semAgenda.getByText('Agenda ainda não configurada',{exact:true}).waitFor();
  assert.equal(await semAgenda.getByRole('link').count(),0);
  await semAgenda.getByRole('button',{name:/Ver perfil/}).click();
  const perfil=page.locator('#perfil');
  await perfil.getByText('Rua Fictícia Odonto, 27',{exact:true}).waitFor();
  await perfil.getByText(/Agenda ainda não configurada/).waitFor();
  assert.equal(await perfil.getByRole('link').count(),0);
  await page.keyboard.press('Escape');
  assert.deepEqual(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1?[]:[innerWidth,...[...document.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>[e.tagName,e.className,e.getBoundingClientRect().right])].slice(0,15)),[]);
  assert.equal(tagLoads,0);
  await page.locator('#preferencias-cookies').click();
  await page.getByRole('button',{name:'Aceitar',exact:true}).click();
  await page.waitForFunction(()=>window.tagFixture===true);
  assert.equal(tagLoads,1);
  assert.doesNotMatch(await page.evaluate(()=>JSON.stringify(window.dataLayer)),/nome-de-teste/);
  await page.locator('#preferencias-cookies').click();
  await page.getByRole('button',{name:'Recusar',exact:true}).click();
  assert.deepEqual(await page.evaluate(()=>policyWarnings),[]);
  assert.deepEqual(errors,[]);
  await agenda.click();await page.getByRole('heading',{name:'Agenda fictícia'}).waitFor();
  await page.goto(url+'404.html');
  await page.getByRole('heading',{name:'Página não encontrada'}).waitFor();
  assert.equal(await page.getByRole('link',{name:'Voltar ao início'}).getAttribute('href'),'https://connectblackflow.app.br/');
  assert.equal(await page.locator('body').evaluate(e=>getComputedStyle(e).display),'grid');
  assert.deepEqual(await page.evaluate(()=>policyWarnings),[]);
  await browser.close();browser=null;
 }
 console.log('Chromium: 1366, 390 e 320 px; carregamento, erro persistente, retentativa, filtros, serviços por nome/acentos, perfil, endereço sem agenda e agenda direta, consentimento/recusa de métricas, referrer omitido e 404 passaram.');
}finally{if(browser)await browser.close();await new Promise(resolve=>srv.close(resolve));}
