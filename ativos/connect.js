// Dados estritamente comerciais autorizados. O endereço é da agenda pública preexistente.
const agendas = [
  {id:'happyfeet', nome:'Clínica de Podologia HappyFEET', cidade:'Jaraguá do Sul', categoria:'Podologia',
   servicos:[], agenda:'clinica-de-podologia-happyfeet'}
];
const exemplos = [
  {id:'demo-podologia', nome:'Espaço Passo Leve', cidade:'Jaraguá do Sul', categoria:'Podologia', servicos:['Avaliação podológica','Cuidados com os pés']},
  {id:'demo-odontologia', nome:'Estúdio Sorriso Claro', cidade:'Jaraguá do Sul', categoria:'Odontologia', servicos:['Avaliação odontológica','Limpeza dental']},
  {id:'demo-estetica', nome:'Ateliê Essência', cidade:'Guaramirim', categoria:'Estética', servicos:['Avaliação estética','Cuidados faciais']}
];
const normalizar = texto => String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
function filtrar(itens, cidade, categoria, termo) {
  const c=normalizar(cidade), k=normalizar(categoria);
  const palavras=normalizar(termo).slice(0,100).split(/\s+/).filter(Boolean);
  return itens.filter(p=>{
    if(c&&normalizar(p.cidade)!==c||k&&normalizar(p.categoria)!==k)return false;
    const texto=normalizar([p.nome,p.cidade,p.categoria,...p.servicos].join(' '));
    return palavras.every(x=>texto.includes(x));
  }).slice(0,100);
}
const $=id=>document.getElementById(id);
function criar(tag,texto,classe) {const el=document.createElement(tag);if(texto!==undefined)el.textContent=texto;if(classe)el.className=classe;return el;}
function linkDaAgenda(slug) {
  if(typeof slug!=='string'||!/^[a-z0-9][a-z0-9-]{1,39}[a-z0-9]$/.test(slug))return '';
  const url=new URL('https://blackflow.app.br/a/');
  url.searchParams.set('c',slug);
  return url.href;
}
function botaoAgenda(p) {
  const href=linkDaAgenda(p.agenda);
  if(!href)return null;
  const a=criar('a','Ver horários','agenda-direta');a.href=href;a.rel='noreferrer';
  a.setAttribute('aria-label','Ver horários: '+p.nome);
  return a;
}
function abrirPerfil(p) {
  const d=$('perfil'), body=$('perfil-corpo');
  const title=criar('h2',p.nome);title.id='perfil-titulo';
  const agenda=botaoAgenda(p);
  $('perfil-selo').textContent=agenda?'AGENDA DA CLÍNICA':'PERFIL DE DEMONSTRAÇÃO';
  const list=criar('ul');p.servicos.forEach(s=>list.append(criar('li',s)));
  body.replaceChildren(title,criar('p',p.categoria+' · '+p.cidade+', SC'));
  if(agenda)body.append(criar('p','Consulte e agende na agenda oficial da clínica.'),agenda);
  else body.append(criar('h3','Serviços de exemplo'),list,criar('p','Este é um exemplo fictício. Reservas não estão disponíveis nesta demonstração.','demo-note'));
  if(!d.open)d.showModal();
}
function mostrar() {
  const perfis=filtrar([...agendas,...exemplos],$('cidade').value,$('categoria').value,$('termo').value);
  $('resultado').textContent=perfis.length===1?'1 resultado':perfis.length+' resultados';
  const lista=$('perfis');
  if(!perfis.length){lista.replaceChildren(criar('p','Nenhum resultado para essa busca. Tente outra cidade ou serviço.','empty'));return;}
  lista.replaceChildren(...perfis.map(p=>{
    const card=criar('article',undefined,'card'), banner=criar('div',undefined,'card-banner'), body=criar('div',undefined,'card-body');
    const agenda=botaoAgenda(p);
    banner.append(criar('span',p.categoria.toUpperCase()+(agenda?' · AGENDA DA CLÍNICA':' · EXEMPLO')));
    const b=criar('button',agenda?'Ver perfil':'Ver perfil de exemplo ↗');b.type='button';
    b.setAttribute('aria-label',(agenda?'Ver perfil: ':'Ver perfil de exemplo: ')+p.nome);
    b.addEventListener('click',()=>abrirPerfil(p));
    body.append(criar('h3',p.nome),criar('p',p.cidade+', SC'));
    if(p.servicos.length)body.append(criar('p',p.servicos.join(' · ')));
    if(agenda)body.append(agenda);
    body.append(b);
    card.append(banner,body);return card;
  }));
}
if(typeof document!=='undefined'){
  const formulario=$('busca');
  formulario.addEventListener('submit',e=>{e.preventDefault();mostrar();});
  $('limpar').addEventListener('click',()=>{formulario.reset();mostrar();$('termo').focus();});
  mostrar();
}

