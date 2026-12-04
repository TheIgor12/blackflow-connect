import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const ler=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
assert.equal(ler('CNAME'),'connectblackflow.app.br\n');
assert.equal(ler('.nojekyll'),'');
assert.match(ler('robots.txt'),/Disallow: \/demonstracao\//);
assert.match(ler('sitemap.xml'),/https:\/\/connectblackflow\.app\.br\//);
const html=ler('index.html');
assert.match(html,/meta name="robots" content="index,follow"/);
assert.match(html,/A agenda .* administrada por cada cl/i);
const busca=html.match(/<form id="busca"[\s\S]*?<\/form>/)[0];
const ponte=html.match(/<form id="agenda-form"[\s\S]*?<\/form>/)[0];
assert.doesNotMatch(busca,/agenda-link|Abrir agenda/);
assert.ok(html.indexOf('id="perfis"')<html.indexOf('id="agenda-form"'));
assert.match(ponte,/for="agenda-link"/);
assert.match(ponte,/input id="agenda-link"(?![^>]*\bname=)/);
assert.match(html,/Ver quem já atende/);
assert.match(html,/Esta vitrine não solicita dados pessoais/);
const erro=ler('404.html');
assert.match(erro,/noindex,nofollow/);
for(const pagina of [html,erro]){
 const policy=pagina.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)[1];
 assert.match(policy,/default-src 'none'/);
 for(const restricao of ['form-action','object-src','base-uri'])assert.ok(policy.includes(restricao+" 'none'"));
 assert.doesNotMatch(policy,/unsafe-inline|unsafe-eval|frame-ancestors|report-uri/);
 assert.match(pagina,/<meta name="referrer" content="no-referrer">/);
}
assert.doesNotMatch(html,/<script\s*>|<style>/i);
assert.doesNotMatch(erro,/<script/i);
assert.match(erro,/script-src 'none'/);
const estilo404=erro.match(/<style>([\s\S]+?)<\/style>/)[1];
assert.ok(erro.includes("sha256-"+createHash('sha256').update(estilo404).digest('base64')));
assert.match(html,/src="\.\/ativos\/consentimento-connect\.js/);
assert.ok(html.indexOf('src="./ativos/metricas-connect.js')<html.indexOf('src="./ativos/consentimento-connect.js'));
assert.equal((ler('sitemap.xml').match(/<loc>/g)||[]).length,1);
assert.match(html,/id="busca"/);
const select=html.match(/<select id="cidade"[^>]*>([\s\S]*?)<\/select>/)[1];
const municipais=[...select.matchAll(/<option>([^<]+)<\/option>/g)].map(m=>m[1]);
assert.equal(municipais.length,295);
assert.equal(new Set(municipais).size,295);
assert.deepEqual(municipais.slice(0,6),['Guaramirim','Massaranduba','Corupá','Schroeder','Jaraguá do Sul','Joinville']);

assert.match(html,/connect-src https:\/\/blszdbjpxgtloblxlusr\.supabase\.co/);
const code=ler('ativos/connect.js');
assert.doesNotMatch(code,/innerHTML|localStorage|sessionStorage|service_role|sb_secret/i);
assert.match(code,/\/rest\/v1\/rpc\/bf_connect_diretorio_v2/);
const ctx=vm.createContext({URL});
vm.runInContext(code,ctx);
const result=expr=>JSON.parse(JSON.stringify(vm.runInContext(expr,ctx)));
const perfis = result(`[
  perfilPublico({nome:'Clínica Exemplo',cidade:'Jaraguá do Sul',uf:'SC',segmento:'podologia',agenda:'clinica-exemplo',servicos:['  Podoprofilaxia  ','Podoprofilaxia','Limpeza dos pés',14,'Inválido\\n']}),
  perfilPublico({nome:'Clínica Exemplo',cidade:'São Paulo',uf:'SP',segmento:'odontologia',agenda:'exemplo-sp'}),
  perfilPublico({nome:'Inválido',cidade:'São Paulo',uf:'SP',segmento:'invalido',agenda:'exemplo-invalido'})
]`);
assert.equal(perfis[2],null);
assert.deepEqual(perfis[0].servicos,['Podoprofilaxia','Limpeza dos pés']);
const dados = JSON.stringify(perfis.slice(0,2));
assert.deepEqual(result(`filtrar(${dados},'Jaragua do Sul','podologia','exemplo').map(p=>p.id)`),['clinica-exemplo']);
assert.deepEqual(result(`filtrar(${dados},'São Paulo / SP','odontologia','exemplo').map(p=>p.id)`),['exemplo-sp']);
assert.deepEqual(result(`filtrar(${dados},'Jaraguá do Sul','Podologia','podoprofilaxia pes').map(p=>p.id)`),['clinica-exemplo']);
assert.deepEqual(result(`filtrar(${dados},'','','cirurgia').map(p=>p.id)`),[]);
assert.match(html,/id="tentar-diretorio"[^>]*hidden/);
for(const endereco of ['https://externo.example/a/clinica-demo','//blackflow.app.br','c=clinica-demo','../agenda','nome@dominio','a','A-b']){
 assert.equal(vm.runInContext('linkDaAgenda('+JSON.stringify(endereco)+')',ctx),'');
}
const esperado='https://blackflow.app.br/a/?c=clinica-de-podologia-happyfeet';
for(const recebido of [esperado,' '+esperado+' ',esperado.replace('/a/?','/a?')]){
  assert.equal(vm.runInContext('agendaDoLinkRecebido('+JSON.stringify(recebido)+')',ctx),esperado);
}
for(const recebido of ['', 'texto sem link', 'http://blackflow.app.br/a/?c=clinica-demo',
  'https://externo.example/a/?c=clinica-demo', 'https://www.blackflow.app.br/a/?c=clinica-demo',
  'https://blackflow.app.br/outro/?c=clinica-demo', 'https://blackflow.app.br/a/?c=ab',
  'https://blackflow.app.br/a/?c=-clinica', 'https://blackflow.app.br/a/?c=clinica-',
  'https://blackflow.app.br/a/?c=Maiusculas', esperado+'#secao', esperado+'&c=outra',
  esperado+'&origem=outra','https://blackflow.app.br/a/?c='+'a'.repeat(42)
]){
  assert.equal(vm.runInContext('agendaDoLinkRecebido('+JSON.stringify(recebido)+')',ctx),'');
}
const cores=ler('ativos/connect.css');
for(const cor of ['#0a0820','#5a4cfb','#f2c264'])assert.ok(cores.includes(cor));
assert.doesNotMatch(cores,/#c5fc9b|#0d1814/i);
const y=ler('.github/workflows/publicar-connect.yml');
assert.match(y,/github\.ref == 'refs\/heads\/main'/);
assert.match(y,/path: _site/);
assert.doesNotMatch(y,/secrets\.|SUPABASE/);
console.log('Connect: filtros, resultados vazios, limite, navegação e isolamento do modo demonstração verificados no portal orgânico.');
