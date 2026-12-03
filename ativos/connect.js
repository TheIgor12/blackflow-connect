// Dados estritamente comerciais autorizados. O endereço é da agenda pública preexistente.
const agendas = [
  {id:'happyfeet', nome:'Clínica de Podologia HappyFEET', cidade:'Jaraguá do Sul', categoria:'Podologia',
   servicos:[], agenda:'clinica-de-podologia-happyfeet'}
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
// Aceita somente o formato público canônico. Nunca navega para o texto colado.
function agendaDoLinkRecebido(texto) {
  if(typeof texto!=='string'||texto.length>512)return '';
  const link=/^https:\/\/blackflow\.app\.br\/a\/?\?c=([a-z0-9-]+)$/.exec(texto.trim());
  return link ? linkDaAgenda(link[1]) : '';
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
  $('perfil-selo').textContent='AGENDA DA CLÍNICA';
  body.replaceChildren(title,criar('p',p.categoria+' · '+p.cidade+', SC'));
  if(agenda)body.append(criar('p','Consulte e agende na agenda oficial da clínica.'),agenda);
  if(!d.open)d.showModal();
}
function mostrar() {
  const perfis=filtrar(agendas,$('cidade').value,$('categoria').value,$('termo').value);
  $('resultado').textContent=perfis.length===1?'1 resultado':perfis.length+' resultados';
  const lista=$('perfis');
  if(!perfis.length){lista.replaceChildren(criar('p','Nenhum resultado para essa busca. Tente outra cidade ou serviço.','empty'));return;}
  lista.replaceChildren(...perfis.map(p=>{
    const card=criar('article',undefined,'card'), banner=criar('div',undefined,'card-banner'), body=criar('div',undefined,'card-body');
    const agenda=botaoAgenda(p);
    banner.append(criar('span',p.categoria.toUpperCase()+' · AGENDA DA CLÍNICA'));
    const b=criar('button','Ver perfil');b.type='button';
    b.setAttribute('aria-label','Ver perfil: '+p.nome);
    b.addEventListener('click',()=>abrirPerfil(p));
    body.append(criar('h3',p.nome),criar('p',p.cidade+', SC'));
    if(p.servicos.length)body.append(criar('p',p.servicos.join(' · ')));
    if(agenda)body.append(agenda);
    body.append(b);
    card.append(banner,body);return card;
  }));
}
if(typeof document!=='undefined'){
  const ponte=$('agenda-form'), campo=$('agenda-link'), aviso=$('agenda-aviso');
  campo.addEventListener('input',()=>{campo.removeAttribute('aria-invalid');aviso.textContent='';});
  ponte.addEventListener('submit',e=>{
    e.preventDefault();
    const destino=agendaDoLinkRecebido(campo.value);
    if(destino){window.location.assign(destino);return;}
    campo.setAttribute('aria-invalid','true');
    aviso.textContent='Link não aceito. Use o endereço da agenda pública do BlackFlow enviado pela clínica.';
    campo.focus();
  });
  ponte.hidden=false;
  const formulario=$('busca');
  formulario.addEventListener('submit',e=>{e.preventDefault();mostrar();});
  $('limpar').addEventListener('click',()=>{formulario.reset();mostrar();$('termo').focus();});
  mostrar();
}

