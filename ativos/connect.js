let agendas = [];
let estadoDiretorio = 'inicial';
let perfilDiretoAberto = false;
const categorias = {
  podologia:'Podologia', estetica:'Estética', beleza:'Beleza',
  barbearia:'Barbearia', biomedicina:'Biomedicina', odontologia:'Odontologia'
};
const municipioFiltro = p => p.uf==='SC'?p.cidade:p.cidade+' / '+p.uf;
const localizacao = p => p.cidade+', '+p.uf;
function perfilPublico(p) {
  if (!p || !Object.hasOwn(categorias,p.segmento) || !linkDaAgenda(p.agenda)) return null;
  const servicos=Array.isArray(p.servicos)?[...new Set(p.servicos
    .filter(x=>typeof x==='string'&&!/[\u0000-\u001f\u007f]/.test(x))
    .map(x=>x.trim()).filter(x=>x.length>0&&x.length<=160))].slice(0,500):[];
  return {id:p.agenda,agenda:p.agenda,categoria:categorias[p.segmento],servicos,
    nome:p.nome,cidade:p.cidade,uf:p.uf,endereco:p.endereco,disponivel:p.disponivel===true};
}
async function carregarDiretorio() {
  if(estadoDiretorio==='carregando')return;
  estadoDiretorio='carregando';
  mostrar();
  const cancelamento=new AbortController();
  const prazo=setTimeout(()=>cancelamento.abort(),12000);
  try{
    const resposta=await fetch('https://blszdbjpxgtloblxlusr.supabase.co/rest/v1/rpc/bf_connect_diretorio_v2',{
      headers:{apikey:'sb_publishable_0Tns_mDN2N1iQmw_sEzFXw_SRMy1uXK'},cache:'no-store',signal:cancelamento.signal
    });
    if(!resposta.ok)throw new Error('Diretório indisponível');
    const dados=await resposta.json();
    if(!Array.isArray(dados))throw new Error('Dados do diretório indisponíveis');
    agendas=dados.map(perfilPublico).filter(Boolean);
    const cidades=$('cidade'), existentes=new Set([...cidades.options].map(o=>normalizar(o.value)));
    for(const perfil of agendas){
      const cidade=municipioFiltro(perfil), chave=normalizar(cidade);
      if(existentes.has(chave))continue;
      cidades.add(new Option(cidade,cidade));
      existentes.add(chave);
    }
    estadoDiretorio='pronto';
  }catch(_){
    agendas=[];
    estadoDiretorio='erro';
  }finally{
    clearTimeout(prazo);
    mostrar();
  }
  if(estadoDiretorio==='pronto'&&!perfilDiretoAberto){
    perfilDiretoAberto=true;
    const slug=new URLSearchParams(location.search).get('agenda');
    const perfil=agendas.find(p=>p.agenda===slug);
    if(perfil)abrirPerfil(perfil);
  }
}
const normalizar = texto => String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
function filtrar(itens, cidade, categoria, termo) {
  const c=normalizar(cidade), k=normalizar(categoria);
  const palavras=normalizar(termo).slice(0,100).split(/\s+/).filter(Boolean);
  return itens.filter(p=>{
    if(c&&normalizar(municipioFiltro(p))!==c||k&&normalizar(p.categoria)!==k)return false;
    const texto=normalizar([p.nome,p.cidade,p.uf,p.categoria,...p.servicos].join(' '));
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
const avisoSemAgenda = 'Agenda ainda não configurada';
function botaoAgenda(p) {
  if(!p.disponivel)return null;
  const href=linkDaAgenda(p.agenda);
  if(!href)return null;
  const rotulo='Ver horários';
  const a=criar('a',rotulo,'agenda-direta');a.href=href;a.rel='noreferrer';
  a.setAttribute('aria-label',rotulo+': '+p.nome);
  return a;
}
// Vínculo verificado do piloto; não deriva um destino de dados do diretório ou da URL.
function siteOficial(p) {
  if(p.agenda!=='clinica-de-podologia-happyfeet')return null;
  const a=criar('a','Visitar site oficial','agenda-direta');
  a.href='https://clinicahappyfeet.com.br/?utm_source=blackflow_connect&utm_medium=referral&utm_campaign=happyfeet_agendamento';
  a.rel='noreferrer';
  a.setAttribute('data-site-oficial','');
  return a;
}
function abrirPerfil(p) {
  const d=$('perfil'), body=$('perfil-corpo');
  const title=criar('h2',p.nome);title.id='perfil-titulo';
  const agenda=botaoAgenda(p);
  $('perfil-selo').textContent=agenda?'AGENDA DA CLÍNICA':'PERFIL DO ESTABELECIMENTO';
  body.replaceChildren(title,criar('p',p.categoria+' · '+localizacao(p)));
  if(p.endereco)body.append(criar('p',p.endereco));
  if(p.servicos.length){
    const subtitulo=criar('h3','Serviços publicados na agenda');
    const menu=criar('ul');
    for(const nome of p.servicos.slice(0,12))menu.append(criar('li',nome));
    body.append(subtitulo,menu);
    if(p.servicos.length>12&&agenda)body.append(criar('p','Consulte os demais serviços na agenda.'));
  }
  if(agenda)body.append(criar('p','Consulte e agende na agenda oficial.'),agenda);
  else body.append(criar('p',avisoSemAgenda+'. Os horários serão exibidos quando o estabelecimento configurar a agenda.','agenda-status'));
  const site=siteOficial(p);
  if(site){const linha=criar('p');linha.append(site);body.append(linha);}
  if(!d.open)d.showModal();
}
function mostrar() {
  const lista=$('perfis'), indisponivel=estadoDiretorio!=='pronto';
  $('tentar-diretorio').hidden=estadoDiretorio!=='erro';
  $('perfis').setAttribute('aria-busy',estadoDiretorio==='carregando'?'true':'false');
  if(indisponivel){
    $('resultado').textContent=estadoDiretorio==='erro'
      ?'Não foi possível carregar os estabelecimentos. Tente novamente.'
      :'Carregando estabelecimentos…';
    lista.replaceChildren();
    return;
  }
  const perfis=filtrar(agendas,$('cidade').value,$('categoria').value,$('termo').value);
  $('resultado').textContent=perfis.length===1?'1 resultado':perfis.length+' resultados';
  if(!perfis.length){lista.replaceChildren(criar('p','Nenhum resultado para essa busca. Tente outra cidade ou serviço.','empty'));return;}
  lista.replaceChildren(...perfis.map(p=>{
    const card=criar('article',undefined,'card'), banner=criar('div',undefined,'card-banner'), body=criar('div',undefined,'card-body');
    const agenda=botaoAgenda(p);
    banner.append(criar('span',p.categoria.toUpperCase()+(agenda?' · AGENDA DA CLÍNICA':' · PERFIL')));
    const b=criar('button','Ver perfil');b.type='button';
    b.setAttribute('aria-label','Ver perfil: '+p.nome);
    b.addEventListener('click',()=>abrirPerfil(p));
    body.append(criar('h3',p.nome),criar('p',localizacao(p)));
    if(p.endereco)body.append(criar('p',p.endereco));
    if(agenda)body.append(agenda);
    else body.append(criar('p',avisoSemAgenda,'agenda-status'));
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
  $('tentar-diretorio').addEventListener('click',carregarDiretorio);
  carregarDiretorio();
}
