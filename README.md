# BlackFlow Connect

Demonstração pública da estrutura do portal: navegação, busca por cidade e especialidade, perfis fictícios e apresentação para profissionais. Não coleta dados, não usa pacientes reais e não permite reservas. Publicado no GitHub Pages, sem indexação enquanto estiver em demonstração.

Execute `node scripts/verificar-fase-1.mjs` para validar o pacote. Somente a branch principal publica; dados clínicos, chaves e arquivos de teste não entram no pacote público.

O domínio oficial e o piloto com perfis participantes seguem separados desta demonstração. O piloto deve integrar a agenda existente do BlackFlow, sem criar outra agenda.

Identidade oficial: azul-noite #0A0820, violeta BlackFlow #5A4CFB e dourado BlackSolutions #F2C264. O atalho "Abrir agenda" leva apenas à página oficial de agendamento do BlackFlow para códigos existentes. Não copia dados nem grava no portal.

Domínio definitivo informado: connectblackflow.app.br. O CNAME do repositório documenta o destino; em GitHub Actions a função "Custom domain" deve ser configurada no GitHub após validação do DNS. Não desativar o endereço GitHub Pages antes disso.

Filtro de cidades: os 295 municípios de SC, com os cinco indicados do Vale do Itapocu e Joinville em destaque. Nomes oficiais extraídos da [API de localidades do IBGE](https://servicodados.ibge.gov.br/api/v1/localidades/estados/42/municipios). Cidades disponíveis não implicam perfis publicados.

### Busca por serviço

O portal consulta `bf_connect_diretorio_v2` do BlackFlow. A migração
`20261204023600_bf_connect_diretorio_v2.sql` deve estar aplicada antes de
publicar esta versão. A API anterior não é alterada. A busca usa os nomes de
serviços/combos que a clínica já publicou na agenda; valores, agenda
interna, telefones e dados de pacientes não fazem parte da resposta.

Para testar sem acessar a produção:
`CONNECT_QA_DEPS=/tmp/connectqa node scripts/test-portal-browser.mjs`
(com `playwright-core` e `@sparticuz/chromium` instalados nesse diretório).

### Política de navegação do portal

A página principal aplica CSP por `meta` antes dos primeiros recursos,
permitindo os arquivos locais e os destinos HTTPS existentes de diretório
e métricas. A página 404 não executa JavaScript nem carrega recursos
externos. O consentimento continua necessário para a tag de métricas;
a auditoria no navegador usa respostas locais fictícias.

A política em HTML não fornece HSTS, `X-Content-Type-Options`, proteção
contra enquadramento de origem externa (`frame-ancestors`/`X-Frame-Options`)
nem `Permissions-Policy` de resposta. Para configurar esses cabeçalhos, é
preciso um provedor HTTP ou proxy de borda capaz de emiti-los. Não foram
adicionados arquivos de configuração de cabeçalho sem efeito no GitHub Pages.
O redirecionamento HTTPS é uma configuração de hospedagem separada.
