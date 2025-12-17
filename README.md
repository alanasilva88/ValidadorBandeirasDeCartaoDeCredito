# Desafio DIO — Validador de Bandeira de Cartão de Crédito

> Projeto feito como desafio da DIO — validador de bandeira de cartão de crédito com suporte a prefixos definidos em tabela e verificação Luhn. Desenvolvido com auxílio do GitHub Copilot.

**Resumo**
- O projeto lê os prefixos e tamanhos de cartões do arquivo `prefixo-bandeira.md` e fornece uma função `validateCard(number)` em `src/index.js`.
- Validações realizadas: verificação de prefixo/bandeira, comprimento esperado e algoritmo de Luhn.

**Arquitetura e arquivos principais**
- `prefixo-bandeira.md`: tabela Markdown com as bandeiras, seus prefixos e quantidades de dígitos. O parser aceita números, intervalos (`51 a 55`) e múltiplos valores separados por vírgula ou `ou`.
- `src/index.js`: módulo principal que expõe:
  - `validateCard(input)` → objeto com resultado (`ok`, `luhn`, `brand`, `matchedPrefix`, `length`, `validLength`, `brandLengths`, `reason`).
  - `readPrefixFile()` → retorna os dados parseados das bandeiras (útil para inspeção).
- `src/__tests__/validate.test.js`: testes de exemplo usando Jest.

Como o parser funciona (pontos importantes)
- Lê apenas linhas de tabela que começam com `|` e ignora a linha de separador (`:---`).
- No campo de prefixos aceita:
  - Tokens numéricos simples (ex.: `6011`)
  - Intervalos com `a` (ex.: `51 a 55`) — expande todos os valores no intervalo
  - Separadores `,` ou `ou`
- No campo de quantidade aceita números ou intervalos (ex.: `12 a 19`).
- Ordem importa: o módulo busca o primeiro prefixo que case com o número; coloque prefixos mais longos/específicos antes dos curtos para evitar colisões.

Instalação e execução (rápido)

1. Instale dependências:

```bash
npm install
```

2. Executar testes (Jest):

```bash
npm test
```

API / Exemplo de uso (Node)

```js
const { validateCard } = require('./src/index.js');

console.log(validateCard('4012888888881881'));
// retorna: { ok: true, luhn: true, brand: 'Visa', ... }
```

Como adicionar novas bandeiras
- Abra `prefixo-bandeira.md` e acrescente uma linha à tabela. Formato da linha:

```
| **NomeDaBandeira** | prefixo1, prefixo2 ou 300 a 305 | 15 ou 16 |
```

- Exemplos válidos já presentes: `| **Aura** | 50 | 16 |`.
- Após editar, execute `node src/test-run.js` para validar comportamentos imediatos. O módulo carrega a tabela ao iniciar (há cache por processo).

Observações e limitações
- O parser ignora texto não-numérico nos campos de prefixo — mantenha a tabela com valores numéricos ou intervalos.
- A busca de prefixo é feita por tentativa sequencial; para casos com sobreposição (por ex. prefixo `4` e `4011`) insira `4011` antes de `4` para garantir correspondência específica.
- O check `ok` combina Luhn e (quando a bandeira é conhecida) a verificação de comprimento esperado.

Licença
- Código fornecido para fins educacionais no desafio DIO.

---
Arquivo com as regras de prefixo: [prefixo-bandeira.md](prefixo-bandeira.md)
Módulo principal: [src/index.js](src/index.js)
Testes: [src/__tests__/validate.test.js](src/__tests__/validate.test.js)
