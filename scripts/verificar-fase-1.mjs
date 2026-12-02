import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const ler=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
assert.equal(ler('CNAME'),'connect.blackflow.app.br\n');
assert.equal(ler('.nojekyll'),'');
assert.match(ler('index.html'),/meta name="robots" content="noindex,nofollow"/);
assert.doesNotMatch(ler('index.html'),/<form|<script|https?:\/\//i);
assert.match(ler('robots.txt'),/Disallow: \//);
const r=ler('ativos/rota-perfil.js');
for(const [pathname,esperado] of [['/@amostra','/p/amostra/'],['/@amostra/','/p/amostra/'],['/@a',''],['/@abc%2fdef',''],['/@-abc',''],['/p/amostra/',''],['/@abc//','']]){
  let atraso='';
  vm.runInNewContext(r,{location:{pathname,search:'?p=fora',hash:'#fora',replace:v=>atraso=v}});
  assert.equal(atraso,esperado);
}
const y=ler('.github/workflows/publicar-connect.yml');
assert.match(y,/github.event_name == 'workflow_dispatch'/);
assert.match(y,/path: _site/);
assert.doesNotMatch(y,/secrets\.|SUPABASE/);
console.log('Fase 1: página neutra não indexável, regra de perfil interna e entrega manual sem chaves verificadas.');
