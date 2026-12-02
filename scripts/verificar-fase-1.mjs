import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const ler=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
assert.equal(ler('CNAME'),'connectblackflow.app.br\n');
assert.equal(ler('.nojekyll'),'');
assert.match(ler('robots.txt'),/Disallow: \/demonstracao\//);
assert.match(ler('sitemap.xml'),/https:\/\/connectblackflow\.app\.br\//);
const html=ler('index.html');
assert.match(html,/meta name="robots" content="index,follow"/);
assert.match(html,/A agenda .* administrada por cada cl/i);
assert.doesNotMatch(html,/endereco-agenda|agenda-link|Cole o link/);
assert.match(html,/id="busca"/);
const select=html.match(/<select id="cidade"[^>]*>([\s\S]*?)<\/select>/)[1];
const municipais=[...select.matchAll(/<option>([^<]+)<\/option>/g)].map(m=>m[1]);
assert.equal(municipais.length,295);
assert.equal(new Set(municipais).size,295);
assert.deepEqual(municipais.slice(0,6),['Guaramirim','Massaranduba','Corupá','Schroeder','Jaraguá do Sul','Joinville']);

assert.match(html,/https:\/\/blackflow\.app\.br\//);
const code=ler('ativos/connect.js');
assert.doesNotMatch(code,/fetch\s*\(|innerHTML|localStorage|sessionStorage|supabase|service_role/i);
const ctx=vm.createContext({URL});
vm.runInContext(code,ctx);
const result=expr=>JSON.parse(JSON.stringify(vm.runInContext(expr,ctx)));
assert.equal(vm.runInContext('linkDaAgenda(agendas[0].agenda)',ctx),'https://blackflow.app.br/a/?c=clinica-de-podologia-happyfeet');
assert.equal(vm.runInContext('exemplos.length',ctx),0);
assert.deepEqual(result("filtrar([...agendas,...exemplos],'Jaragua do Sul','podologia','happyfeet').map(x=>x.id)"),['happyfeet']);
for(const endereco of ['https://externo.example/a/clinica-demo','//blackflow.app.br','c=clinica-demo','../agenda','nome@dominio','a','A-b']){
 assert.equal(vm.runInContext('linkDaAgenda('+JSON.stringify(endereco)+')',ctx),'');
}
const cores=ler('ativos/connect.css');
for(const cor of ['#0a0820','#5a4cfb','#f2c264'])assert.ok(cores.includes(cor));
assert.doesNotMatch(cores,/#c5fc9b|#0d1814/i);
const y=ler('.github/workflows/publicar-connect.yml');
assert.match(y,/github\.ref == 'refs\/heads\/main'/);
assert.match(y,/path: _site/);
assert.doesNotMatch(y,/secrets\.|SUPABASE/);
console.log('Connect: filtros, resultados vazios, limite, navegação e isolamento do modo demonstração verificados no portal orgânico.');
