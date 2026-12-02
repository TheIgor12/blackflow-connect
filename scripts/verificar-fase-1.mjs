import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const ler=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
assert.equal(ler('CNAME'),'connectblackflow.app.br\n');
assert.equal(ler('.nojekyll'),'');
assert.match(ler('robots.txt'),/Disallow: \//);
const html=ler('index.html');
assert.match(html,/meta name="robots" content="noindex,nofollow"/);
assert.match(html,/Nenhuma reserva será feita/);
assert.match(html,/id="busca"/);
const select=html.match(/<select id="cidade"[^>]*>([\s\S]*?)<\/select>/)[1];
const municipais=[...select.matchAll(/<option>([^<]+)<\/option>/g)].map(m=>m[1]);
assert.equal(municipais.length,295);
assert.equal(new Set(municipais).size,295);
assert.deepEqual(municipais.slice(0,6),['Guaramirim','Massaranduba','Corupá','Schroeder','Jaraguá do Sul','Joinville']);

assert.equal((html.match(/https?:\/\//g)||[]).length,2);
assert.match(html,/https:\/\/blackflow\.app\.br\//);
const code=ler('ativos/connect.js');
assert.doesNotMatch(code,/fetch\s*\(|innerHTML|localStorage|sessionStorage|supabase|service_role/i);
const ctx=vm.createContext({URL});
vm.runInContext(code,ctx);
const result=expr=>JSON.parse(JSON.stringify(vm.runInContext(expr,ctx)));
assert.deepEqual(result("filtrar(exemplos, 'Jaragua do Sul','podologia','PÉS').map(x=>x.id)"),['demo-podologia']);
assert.deepEqual(result("filtrar(exemplos, '', '', 'limpeza dental').map(x=>x.id)"),['demo-odontologia']);
assert.equal(result("filtrar(exemplos,'Guaramirim','Odontologia','').length"),0);
assert.equal(result("filtrar(exemplos,'','','').length"),3);
assert.equal(result("filtrar(Array(105).fill(exemplos[0]),'','','').length"),100);
for(const endereco of ['clinica-demo','https://blackflow.app.br/a/clinica-demo','https://blackflow.app.br/a/?c=clinica-demo']){
 assert.equal(vm.runInContext('linkDaAgenda('+JSON.stringify(endereco)+')',ctx),'https://blackflow.app.br/a/?c=clinica-demo');
}
for(const endereco of ['https://externo.example/a/clinica-demo','https://blackflow.app.br.externo.example/a/clinica-demo','https://blackflow.app.br/a/?c=https://externo.example','https://blackflow.app.br/outro/clinica-demo','https://nome@blackflow.app.br/a/clinica-demo']){
 assert.equal(vm.runInContext('linkDaAgenda('+JSON.stringify(endereco)+')',ctx),'');
}
const cores=ler('ativos/connect.css');
for(const cor of ['#0a0820','#5a4cfb','#f2c264'])assert.ok(cores.includes(cor));
assert.doesNotMatch(cores,/#c5fc9b|#0d1814/i);
const y=ler('.github/workflows/publicar-connect.yml');
assert.match(y,/github\.ref == 'refs\/heads\/main'/);
assert.match(y,/path: _site/);
assert.doesNotMatch(y,/secrets\.|SUPABASE/);
console.log('Connect: filtros, resultados vazios, limite, navegação e isolamento do modo demonstração verificados.');
