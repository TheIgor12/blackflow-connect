# BlackFlow Connect

Demonstração pública da estrutura do portal: navegação, busca por cidade e especialidade, perfis fictícios e apresentação para profissionais. Não coleta dados, não usa pacientes reais e não permite reservas. Publicado no GitHub Pages, sem indexação enquanto estiver em demonstração.

Execute `node scripts/verificar-fase-1.mjs` para validar o pacote. Somente a branch principal publica; dados clínicos, chaves e arquivos de teste não entram no pacote público.

O domínio oficial e o piloto com perfis participantes seguem separados desta demonstração. O piloto deve integrar a agenda existente do BlackFlow, sem criar outra agenda.

Identidade oficial: azul-noite #0A0820, violeta BlackFlow #5A4CFB e dourado BlackSolutions #F2C264. O atalho "Abrir agenda" leva apenas à página oficial de agendamento do BlackFlow para códigos existentes. Não copia dados nem grava no portal.

Domínio definitivo informado: connectblackflow.app.br. O CNAME do repositório documenta o destino; em GitHub Actions a função "Custom domain" deve ser configurada no GitHub após validação do DNS. Não desativar o endereço GitHub Pages antes disso.

Filtro de cidades: os 295 municípios de SC, com os cinco indicados do Vale do Itapocu e Joinville em destaque. Nomes oficiais extraídos da [API de localidades do IBGE](https://servicodados.ibge.gov.br/api/v1/localidades/estados/42/municipios). Cidades disponíveis não implicam perfis publicados.
