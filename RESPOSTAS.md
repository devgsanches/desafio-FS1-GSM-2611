# Parte 2 — Respostas

> Seja direto: diagnóstico, solução, prioridade e trade-offs. Respeite os limites; o que passar deles
> não será lido.

## P1 — Migração entre bancos com estruturas diferentes

### (a) Problemas encontrados e decisões

Ordem = prioridade (primeiro o que perde ou corrompe dado). Regra geral: **ausente vira NULL; presente mas inválido, nos campos de identidade/valor/status, rejeita** (nunca chuto).

| Problema nos dados                                                                                | Linhas (id)                          | Decisão                                                                                                                          | Por quê                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Processo não é CNJ: texto ("ver anexo") e número truncado sem a parte de origem                   | 1004, 1013                           | **Rejeita**                                                                                                                      | `processo_id` é NOT NULL e o CNJ é a chave. Placeholder poluiria o UNIQUE. Custo: 2 negócios ficam em quarentena até alguém corrigir.                   |
| CPF inválido (`111.111.111-11`). Os demais passam no dígito verificador                           | 1006                                 | **Rejeita**                                                                                                                      | CPF é a identidade. Um placeholder juntaria pessoas diferentes num cliente só.                                                                          |
| Status fora do de-para ("Aguardando assistente")                                                  | 1009                                 | **Rejeita** (time decide  mapeamento)                                                                                          | `status` é NOT NULL. Chutar `EM_ANDAMENTO` esconde regra de negócio. Variantes só de caixa/gênero ("concluido", "CANCELADA após assinatura") eu mapeio. |
| Mesmo cliente com CPF mascarado/limpo e nome com caixa/espaço diferentes ("amélia…", "  PAULA… ") | 1001/1003/1010, 1002/1007            | 1 cliente por **CPF só dígitos**. Nome: o mais recente já bem formatado; se todos forem feios, Title Case                        | Evita cliente duplicado. Trade-off: Title Case pode errar nomes incomuns (sobrenomes como "McDonald").                                                  |
| Mesmo processo em vários negócios                                                                 | 1001/1002/1010, 1003/1011, 1005/1012 | 1 processo, N negócios. `classe` = a mais recente **não vazia**; "não se aplica" e vazio viram NULL                              | O modelo permite 1:N. Sem isso o NULL ou o "não se aplica" de uma linha sobrescreveria a classe boa de outra.                                           |
| Tribunal em 4 formatos (`TJ-SP`, `tjsp`, nome por extenso) e um inválido (`TJXX`)                 | 1001–1003, 1005                      | **Deriva do CNJ** (J.TR). O campo livre só confere; se divergir, o CNJ vence e gera aviso. CNJ de tribunal fora da lista rejeita | O número CNJ é mais confiável que texto digitado. Ex.: `...8.13...` é TJMG, o que corrige o `TJXX`.                                                     |
| Duplicata exata (mesmo processo, cliente, valor, deságio, status e data)                          | 1001 = 1010                          | **Migra os dois** com aviso "possível duplicata"                                                                                 | O acordo diz 1 linha = 1 negócio. Deduplicar é decisão de negócio, não da migração. Risco: negócio dobrado se ninguém revisar.                          |
| Valor em 4 formatos + vazio: `R$ 15.000,00`, `4.750,00`, `1234.5`, `15.000`                       | 1001–1012; vazio em 1008             | `Decimal` → centavos (sem float). Vazio → **NULL** (não zero). `15.000` sem vírgula → milhar (R$ 15 mil) + aviso                 | A 1002 tem o mesmo processo e valor da 1001, o que sustenta "milhar". Risco residual: ser R$ 15,00; por isso fica sinalizado.                           |
| Deságio: `30%`, `25`, `30,5%`, `0,3`                                                              | 1003                                 | → `NUMERIC(5,2)`. `0,3` sem `%` = fração → 30.00 + aviso. Fora de 0–100 rejeita                                                  | Deságio de 0,3% é implausível nesse negócio. Trade-off: heurística, por isso o aviso.                                                                   |
| Datas: `dd/mm/aaaa`, ISO, ISO com hora, `0000-00-00`, `31/02/2025`                                | 1003, 1007, 1008                     | `DATE`; hora descartada (23:40 não muda o dia); zero/inexistente → **NULL + aviso**, não rejeita                                 | Campo nullable e acessório: rejeitar perderia o negócio inteiro por pouco. A linha original continua no legado.                                         |

### (b) Código

<!-- em problemas/01-migracao/solucao/ — DTOs + transformação → saida.json + ≥ 3 testes (pytest). Diga como rodar: -->
Em `problemas/01-migracao/solucao/` (`dtos.py`, `transformacao.py`, `test_transformacao.py`, `saida.json`). Só biblioteca padrão; pytest só para os testes.

```bash
cd problemas/01-migracao/solucao
python transformacao.py ../legado.csv saida.json  
pip install pytest && pytest -q                    # 3 testes
```

### (c) Como rodar em produção · até 10 linhas

1. **Ensaio primeiro**: rodar numa cópia do banco só para leitura e gerar um relatório do que seria rejeitado e dos valores diferentes de `status` e `tribunal`.
2. **Carga em lotes** de uns 10 mil registros, por faixa de `id`, lendo aos poucos. Assim as 800 mil linhas não ficam todas na memória.
3. **Pode rodar de novo sem duplicar**: usar `INSERT … ON CONFLICT` em `cpf`, `numero_cnj` e `legado_id`, com uma transação por lote. Se um lote falhar, é só repetir.
4. **Linhas rejeitadas** vão para uma tabela separada, com o motivo e a linha original, para corrigir e reprocessar depois.
5. **Sistema ainda recebendo dados**: copiar a base a partir de um snapshot e anotar a data do último registro (`max(atualizado_em)`). Depois, copiar só o que mudou desde essa data, com uma margem de alguns minutos. Não tem problema repetir, porque a carga não duplica.
6. **Limite desse método**: se o sistema antigo apagar registros ou alterar sem mexer no `atualizado_em`, a mudança passa despercebida. Nesse caso, usar o log de alterações do MySQL (binlog).
7. **Conferência**: lidas = migradas + rejeitadas, somar `valor_bruto` por status nos dois bancos, olhar uma amostra à mão.
8. **Virada**: bloquear gravações por poucos minutos, copiar as últimas mudanças, conferir e trocar. **Voltar atrás** é só apontar de novo para o MySQL, que não foi alterado.

## P2 — Fila RabbitMQ · 

### (a) Causa de cada sintoma (aponte as linhas)

### (b) Trecho corrigido · até 40 linhas

```ts
```

### (c) Como garantir gravação única

## P3 — Kubernetes · 

### (a) Cadeia de causas · até 8 linhas

### (b) 3 ações agora, em ordem

1.
2.
3.

### (c) Mudanças nos manifests

```yaml
```

### (d) Por que homolog não pegou, e o que muda no processo

### (e) Mensagem para o CS · até 5 linhas, sem jargão

## P4 — Code review do PR #142 · 

| #   | Arquivo:linha | Severidade | Comentário |
| --- | ------------- | ---------- | ---------- |

**Decisão:** <!-- aprovar / pedir mudanças -->

**Feedback para quem abriu o PR (2–3 linhas):**

## P5 — Integração externa instável ·  até 150 palavras

## P6 — Consulta lenta · até 150 palavras + SQL

```sql
```

## P7 — Dados sensíveis e IA ·  até 150 palavras
