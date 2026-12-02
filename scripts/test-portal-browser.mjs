import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
const req=createRequire((process.env.CONNECT_QA_DEPS||'/tmp/connectqa')+'/package.json');
const pw=req('playwright-core');
const mod=req('@sparticuz/chromium'), bin=mod.default||mod;
const files={'index.html':'text/html; charset=utf-8','ativos/connect.css':'text/css','ativos/connect.js':'application/javascript','404.html':'text/html; charset=utf-8','ativos/blackflow-icone.png':'image/png'};
const srv=createServer((req,res)=>{
 const name=String(req.url).split('?')[0].replace(/^\/blackflow-connect\//,'')||'index.html';
 const file=Object.hasOwn(files,name)?name:'404.html';
 res.writeHead(file===name?200:404,{'Content-Type':files[file]});
 res.end(readFileSync(new URL('../'+file,import.meta.url)));
});
await new Promise((resolve,reject)=>{srv.once('error',reject);srv.listen(0,'127.0.0.1',resolve);});
const ix='http://127.0.0.1:'+srv.address().port+'/blackflow-connect/';
let browser;
try{
 browser=await pw.chromium.launch({executablePath:process.env.CONNECT_CHROMIUM||await bin.executablePath(),args:bin.args});
 for(const viewport of [{width:1366,height:900},{width:390,height:840},{width:320,height:680}]){
  const page=await browser.newPage({viewport});
  const errors=[],external=[];
  await page.route('https://blackflow.app.br/a/?*',route=>route.fulfill({contentType:'text/html',body:'<h1>Agenda BlackFlow QA</h1>'}));
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith(ix))external.push(r.url());});
  await page.goto(ix);
  assert.equal(await page.locator('article.card').count(),4);
  const filtros=page.getByRole('form',{name:'Filtrar resultados de atendimento'});
  const cidade=filtros.getByLabel('Cidade');
  assert.equal(await cidade.locator('option').count(),296);
  for(const nova of ['Corupá','Massaranduba','Schroeder','Joinville']){
   await cidade.selectOption(nova);
   await filtros.getByRole('button',{name:'Buscar'}).click();
   await page.getByText('Nenhum resultado para essa busca',{exact:false}).waitFor();
   assert.equal(await cidade.inputValue(),nova);
  }
  await cidade.selectOption('Jaraguá do Sul');
  await filtros.getByLabel('Especialidade').selectOption('Podologia');
  await filtros.getByLabel('Serviço ou nome').fill('pes');
  await filtros.getByRole('button',{name:'Buscar'}).click();
  assert.equal(await page.locator('article.card').count(),1);
  await page.getByRole('button',{name:/Ver perfil de exemplo: Espaço Passo Leve/}).click();
  await page.getByRole('dialog',{name:'Espaço Passo Leve'}).waitFor();
  assert.match(await page.getByRole('dialog').innerText(),/Reservas não estão disponíveis/);
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('dialog').count(),0);
  await filtros.getByLabel('Serviço ou nome').fill('serviço inexistente');
  await filtros.getByRole('button',{name:'Buscar'}).click();
  await page.getByText('Nenhum resultado para essa busca', {exact:false}).waitFor();
  await page.getByRole('button',{name:'Limpar filtros'}).click();
  assert.equal(await page.locator('article.card').count(),4);
  assert.deepEqual(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth?[]:[innerWidth,...[...document.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>[e.tagName,e.className,e.getBoundingClientRect().right])].slice(0,15)),[]);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  assert.equal(await page.locator('#endereco-agenda').count(),0);
  await cidade.selectOption('Jaraguá do Sul');
  await filtros.getByLabel('Especialidade').selectOption('Podologia');
  await filtros.getByLabel('Serviço ou nome').fill('happyfeet');
  await filtros.getByRole('button',{name:'Buscar'}).click();
  const card=page.getByRole('article').filter({hasText:'Clínica de Podologia HappyFEET'});
  assert.equal(await page.locator('article.card').count(),1);
  const agenda=card.getByRole('link',{name:/Ver horários:.*HappyFEET/});
  const href='https://blackflow.app.br/a/?c=clinica-de-podologia-happyfeet';
  assert.equal(await agenda.getAttribute('href'),href);
  await card.getByRole('button',{name:/Ver perfil:.*HappyFEET/}).click();
  await page.getByRole('dialog',{name:'Clínica de Podologia HappyFEET'}).waitFor();
  assert.equal(await page.getByRole('dialog').getByRole('link',{name:/Ver horários/}).getAttribute('href'),href);
  await page.keyboard.press('Escape');
  await agenda.click();
  await page.waitForURL(href);
  assert.deepEqual(external,[href]);
  await page.goto(ix+'rota-inexistente');
  assert.equal(await page.getByRole('link',{name:'Voltar ao início'}).getAttribute('href'),'/blackflow-connect/');
  await page.close();
 }
 console.log('Chromium: 1366, 390 e 320 px; busca, filtro por acento, perfil, teclado, estado vazio, limpar, agenda direta de HappyFEET e 404 passaram.');
}finally{if(browser)await browser.close();await new Promise(resolve=>srv.close(resolve));}
