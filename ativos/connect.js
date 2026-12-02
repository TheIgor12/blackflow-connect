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
function abrirPerfil(p) {
  const d=$('perfil'), body=$('perfil-corpo');
  const title=criar('h2',p.nome);title.id='perfil-titulo';
  const list=criar('ul');p.servicos.forEach(s=>list.append(criar('li',s)));
  const aviso=criar('p','Este é um exemplo fictício. Reservas não estão disponíveis nesta demonstração.','demo-note');
  body.replaceChildren(title,criar('p',p.categoria+' · '+p.cidade+', SC'),criar('h3','Serviços de exemplo'),list,aviso);
  if(!d.open)d.showModal();
}
function mostrar() {
  const perfis=filtrar(exemplos,$('cidade').value,$('categoria').value,$('termo').value);
  $('resultado').textContent=perfis.length===1?'1 perfil de exemplo':perfis.length+' perfis de exemplo';
  const lista=$('perfis');
  if(!perfis.length){lista.replaceChildren(criar('p','Nenhum exemplo combina com a busca. Tente outra cidade ou serviço.','empty'));return;}
  lista.replaceChildren(...perfis.map(p=>{
    const card=criar('article',undefined,'card'), banner=criar('div',undefined,'card-banner'), body=criar('div',undefined,'card-body');
    banner.append(criar('span',p.categoria.toUpperCase()+' · EXEMPLO'));
    const b=criar('button','Ver perfil de exemplo ↗');b.type='button';
    b.setAttribute('aria-label','Ver perfil de exemplo: '+p.nome);b.addEventListener('click',()=>abrirPerfil(p));
    body.append(criar('h3',p.nome),criar('p',p.cidade+', SC'),criar('p',p.servicos.join(' · ')),b);
    card.append(banner,body);return card;
  }));
}
if(typeof document!=='undefined'){
  const formulario=$('busca');
  formulario.addEventListener('submit',e=>{e.preventDefault();mostrar();});
  $('limpar').addEventListener('click',()=>{formulario.reset();mostrar();$('termo').focus();});
  mostrar();
}

function linkDaAgenda(input) {
 const texto=String(input??'').trim().slice(0,201); if(texto.length>200)return '';
 const slugValido=s=>/^[a-z0-9][a-z0-9-]{1,39}[a-z0-9]$/i.test(s);
 let id=texto;
 if(!slugValido(id)){
  let u;try{u=new URL(texto);}catch{return '';}
  if(u.origin!=='https://blackflow.app.br'||u.username||u.password)return '';
  const caminho=u.pathname.match(/^\/a\/([a-z0-9-]+)\/?$/i);
  if(caminho)id=caminho[1];
  else if(u.pathname==='/a/'||u.pathname==='/a')id=u.searchParams.get('c')??u.search.slice(1);
  else return '';
 }
 if(!slugValido(id))return '';
 const u=new URL('https://blackflow.app.br/a/');
 u.searchParams.set('c',id.toLowerCase());
 return u.href;
}
if(typeof document!=='undefined'){
 const ag=$('agenda-link'), input=$('endereco-agenda'), aviso=$('agenda-aviso');
 const recebido=new URL(location.href).searchParams.get('agenda');
 if(recebido&&linkDaAgenda(recebido))input.value=recebido;
 ag.addEventListener('submit',e=>{
  e.preventDefault();
  const url=linkDaAgenda(input.value);
  if(!url){aviso.textContent='Informe um código ou um link público de agendamento do BlackFlow.';input.focus();return;}
  aviso.textContent='';
  location.assign(url);
 });
}
