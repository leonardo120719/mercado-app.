# Reconhecimento de referências e vínculos de livros

O importador local combina nomes completos, abreviações portuguesas e inglesas, livros numerados (inclusive números romanos e ordinais), intervalos, listas, capítulos inteiros, referências entre capítulos, versículos relativos e títulos/subtítulos com contexto bíblico identificado. Os endereços já estruturados em módulos MyBible/SQLite/ZIP/JSON continuam sendo a fonte principal; o novo leitor amplia também os links clicáveis durante a leitura.

EPUB/MOBI entram por padrão em **Reconhecer referências e conectar à Bíblia**. A revisão informa quantos parágrafos foram vinculados e quantos ficaram sem ligação, e mostra exemplos identificando passagens de títulos e citações de apoio. O usuário pode incluir/excluir as citações de apoio, informar uma passagem principal e optar por salvar só como livro. O texto completo e os títulos originais são preservados no armazenamento de livros, mesmo quando nem todos os parágrafos podem ser indexados.

Títulos de capítulo identificam o contexto principal; referências mais específicas dentro do mesmo intervalo refinam o vínculo. Uma citação isolada não arrasta todos os parágrafos seguintes nem o livro inteiro para aquele versículo. Versículos relativos dependem de livro e capítulo identificados; números editoriais não são tratados como versículos. A hierarquia de títulos é preservada durante a extração do EPUB/MOBI. Referências explícitas inválidas não fazem o texto herdar uma passagem anterior por engano.

As sugestões temáticas são opcionais e exigem confirmação: filho pródigo/Deus Pródigo (Lucas 15:11–32), bom samaritano (Lucas 10:25–37) e parábola do semeador (paralelos em Mateus, Marcos e Lucas). Elas são sugestões pelo título, não leitura semântica por IA. Outros temas sem referências claras precisam de indicação da passagem principal. Não há envio do livro para servidor nem chamada de IA.

Na biblioteca, **Reconhecer referências** também atualiza livros já instalados. O índice é substituído em uma transação: falhas de gravação mantêm o índice anterior e o livro original. O identificador do módulo é preservado. JSONs de comentário podem usar `reference`/`passage`/títulos ou endereços com nomes portugueses; referências explícitas já estruturadas não são substituídas por citações secundárias no corpo.

Os limites de capítulos e versículos cobrem os 66 livros protestantes. As contagens factuais foram derivadas da estrutura de capítulos da KJV disponível em https://github.com/thiagobodruk/bible/blob/master/json/en_kjv.json; o texto dessa tradução não é distribuído por este recurso. Módulos com outra versificação podem exigir ajuste e continuam podendo fornecer seus próprios endereços estruturados. As sugestões não garantem que um parágrafo citado seja uma exposição daquele versículo; a revisão diferencia citações de títulos principais.

## Verificação

```sh
npm install --prefix /tmp/pulpito-reference-tests jsdom fake-indexeddb jszip --no-audit --no-fund
NODE_PATH=/tmp/pulpito-reference-tests/node_modules node --test scripture-references.test.cjs reference-integration.test.cjs
```

Quinze verificações cobrem formatos de referência, validade dos endereços, listas, escopos e citações, sugestões optativas, conservação de trechos longos, revisão/cancelamento, importação EPUB com títulos reais, preservação de texto, reindexação e rollback, normalização JSON e links com Strong e conteúdo escapado. Os testes de DOM e armazenamento não substituem a verificação manual de cada livro e aparelho.
