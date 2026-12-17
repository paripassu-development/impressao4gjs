# CHANGELOG

> Todas as alterações em novas versões do projeto serão documentadas neste arquivo.

## [v2.4.0](https://github.com/paripassu-development/impressao4gjs/compare/2.3.1...2.4.0) (17/12/2026)

### Adicionado
* ([GROW-57](https://paripassu.atlassian.net/browse/GROW-57)): Fontes Helvetica, Arial Narrow, Helvetica Condensed e OCR-B, com negrito próprio na Arial e na Consolas. A face Arial passa a atender por `arial` (antes `arialregular`, e o `arial` gravado na etiqueta caía na Arial do sistema).
* ([GROW-57](https://paripassu.atlassian.net/browse/GROW-57)): Tabelas nutricionais vertical, vertical reduzida e linear desenhadas como no editor de etiquetas do 5G (letra cheia, réguas no lugar e textos fixos da RDC 429), só quando a etiqueta traz `etiqueta.desenhoDaTabelaNutricional = "editor"`. Sem essa marca, o desenho antigo segue igual.

### Alterado
* ([GROW-57](https://paripassu.atlassian.net/browse/GROW-57)): Texto sem `fonte.forcaContorno` (ou com 0) passa a sair com 0,6 px de contorno. Antes o `ctx.lineWidth = 0` era ignorado pelo canvas e o texto herdava 1 px, ou a espessura da borda desenhada antes. Valores gravados maiores que 0 continuam iguais. A regra fica em `www/core/util/contorno-do-texto.ts`.

## [v2.3.1](https://github.com/paripassu-development/impressao4gjs/compare/2.3.0...2.3.1) (24/11/2026)

### Corrigido
* ([IM-514](https://paripassu.atlassian.net/browse/IM-514)): Etiquetas com marcadores de negrito (`^`) ou itálico (`~`) nos dados (ex.: parâmetro extra "Gorduras ~trans~" do nutricional) quebravam a montagem com `Cannot read properties of undefined (reading 'includes')`. O `import _ from "lodash"` de `text-utils`, `tabela-nutricional` e `tabela-nutricional-v2` compilava para `lodash_1["default"]`, que não existe no lodash 3 (CommonJS); passou a `import * as _ from "lodash"`.

## [v2.3.0](https://github.com/paripassu-development/impressao4gjs/compare/2.2.1...2.3.0) (20/10/2026)

### Adicionado
* ([epic/RST5-2011](https://paripassu.atlassian.net/browse/epic/RST5-2011)): Adicionada estrutura a Alto Teor para o rastreadpor5g.

## [v2.2.1](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/2.2.1%0D2.2.0) (20/10/2026)

### Alterado
* ([RST5-2012](https://paripassu.atlassian.net/browse/RST5-2012)): O selo de alto teor é encaixado na caixa do elemento mantendo a proporção, a partir do canto superior esquerdo, em vez de esticado.

## [v2.2.0](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/2.2.0%0D2.1.0) (20/10/2026)

### Adicionado
* ([RST5-2012](https://paripassu.atlassian.net/browse/RST5-2012)): Selo de alto teor (rotulagem frontal) na linha 2.x, escolhido pelos valores por 100 g/ml da tabela nutricional, com as imagens embutidas no pacote.

## [v2.1.0](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/2.1.0%0D2.0.3) (06/08/2025)

### Adicionado
* ([RST-9537](https://paripassu.atlassian.net/browse/RST-9537)): Abreviação automática de Açúcares adicionado quando passar da borda nas tabelas nutricionais verticais e reduzidas.

## [v2.0.3](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/2.0.3%0D2.0.2) (09/06/2025)

### Corrigido
* ([RST5-784](https://paripassu.atlassian.net/browse/RST5-784)): Corrigido cenário onde informações adicionais na etiqueta nutricional não estavam sendo exibidas.

## [v2.0.2](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/2.0.2%0D2.0.1) (19/12/2024)

### Corrigido
* ([RST5-325](https://paripassu.atlassian.net/browse/RST5-325)): Corrigir problema do EAN/PLU na impressão JS dentro do RST 5G.

## [v2.0.1](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/2.0.1%0D2.0.0) (30/10/2024)

### Corrigido
* ([RST-9279](https://paripassu.atlassian.net/browse/RST-9279)): Corrigida linhas verticais das tabelas em linha.

## [v2.0.0](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/2.0.0%0D1.37.1) (24/09/2024)

### Adicionado
* ([RST5-204](https://paripassu.atlassian.net/browse/RST5-204)): Adicionado suporte a impressão para RST5 e atualização de dependencias do projeto.


## [v1.37.1](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/1.37.1%0D1.37.0) (27/06/2024)

### Atualizado
* ([RST-9149](https://paripassu.atlassian.net/browse/RST-9149)): Atualizada regra de tabela simplificada, agora apenas com a flag na nutricional já é o suficiente para ocultar o campo de 100g.

## [v1.37.0](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/1.37.0%0D1.36.0) (24/05/2024)

### Adicionado
* ([RST-9015](https://paripassu.atlassian.net/browse/RST-9015)): Agora tabelas verticais consegue ter o modelo simplificado dinamicamente com base no cadastro da nutricional.

## [v1.36.0](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/1.36.0%0D1.35.0) (22/05/2024)

### Adicionado
* ([RST-8807](https://paripassu.atlassian.net/browse/RST-8807)): Adicionado suporte a liquidos nas tabelas nutricionais.

## [v1.35.0](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/1.35.0%0D1.35.0) (08/05/2024)

### Adicionado
* ([RST-8874](https://paripassu.atlassian.net/browse/RST-8874)): Adicionado a opção 'Não contém quantidades significativas de...' para as tabelas nutricionais verticais.

## [v1.34.0](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/1.34.0%0D1.33.0) (30/10/2023)

### Adicionada
* ([RST-8420](https://paripassu.atlassian.net/browse/RST-8420)): Adição Tabela Nutricional Linear.

## [v1.33.0](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/1.33.0%0D1.32.3) (04/10/2023)

### Alterado
* ([RST-8841](https://paripassu.atlassian.net/browse/RST-8841) e [RST-8842](https://paripassu.atlassian.net/browse/RST-8842)): Alinhamento vertical dos dados das tabelas nutricionais verticais padrão e reduzida. Adicionado espaçamento nos labels e unidades nutricionais nas tabelas nutricionais.

## [v1.32.3](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/1.32.3%0D1.32.2) (02/10/2023)

### Alterado
* ([RST-8746](https://paripassu.atlassian.net/browse/RST-8746)): Alinhamento dos valores nutricionais de forma centralizada na coluna das Tabelas Verticais Reduzida e Padrão. O valor dos textos agora seguem apenas a primeira palavra iniciando com letra maiúscula.

## [v1.32.2](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/1.32.2%0D1.32.1) (18/09/2023)

### Ajustado
* Realizado ajustes solicitados pela equipe de Produto para validação da versão.

## [v1.32.1](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/1.32.1%0D1.32.0) (18/09/2023)

### Corrigido
* ([RST-8818](https://paripassu.atlassian.net/browse/RST-8818)): Corrigido os detalhes apontados pela equipe de produto para ficar alinhada com a nova legislação.

## [v1.32.0](https://bitbucket.org/paripassu/impressao4gjs/branches/compare/1.31.0%0D1.32.0) (15/09/2023)

### Adicionado
* ([RST-8729](https://paripassu.atlassian.net/browse/RST-8729)): Adicionadas novas tabelas nutricionais verticais, padrão e reduzida, seguindo a nova legislação RDC-429.

### Adicionado
* Versão inicial do changelog do projeto.
