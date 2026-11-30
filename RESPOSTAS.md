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
| Status fora do de-para ("Aguardando assistente")                                                  | 1009                                 | **Rejeita** (time decide mapeamento)                                                                                             | `status` é NOT NULL. Chutar `EM_ANDAMENTO` esconde regra de negócio. Variantes só de caixa/gênero ("concluido", "CANCELADA após assinatura") eu mapeio. |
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

## P2 — Fila RabbitMQ

### (a) Causa de cada sintoma (aponte as linhas)

**1. Fila só cresce**: A linha 12 só loga a queda da conexão: ninguém reconecta nem encerra o processo. A linha 39 (`setInterval`) mantém o processo vivo, então o pod fica `Running` e o Kubernetes não reinicia. Resultado: `consumers = 0`. A linha 18 também ignora o cancelamento do consumer pelo broker.

**2. Duplicatas**: Nas linhas 22–30, `findFirst` + `create` não é atômico: duas cópias simultâneas passam as duas pelo `findFirst` antes do `create`, entre réplicas e dentro da mesma (`prefetch(500)`, linha 15). Os ~40 ms entre `min` e `max` confirmam. Sem `UNIQUE` em `id_externo`, o banco não barra.

**3. DLQ vazia**: A linha 8 tem a chave `...dql` (typo; o binding é `...dlq`). A linha 34 publica numa rota que não existe, o RabbitMQ descarta (38/s "unroutable") e a linha 35 dá `ack`. Os 2317 "enviando para a DLQ" foram comunicações **perdidas**.

**Ordem de ação:**

1. Limpar duplicatas e criar o `UNIQUE` (veja (c)).
2. Aplicar a policy da DLQ (veja (b)).
3. Subir o código corrigido. Isso reinicia os pods e a fila volta a andar. Não reiniciar antes com o código antigo: ele esvaziaria as 48 mil mensagens com duplicata e perda ainda ativas.
4. Pedir ao publisher que reenvie o período afetado.

### (b) Trecho corrigido · até 40 linhas

```ts
import amqp from 'amqplib'
import { PrismaClient } from '@prisma/client'
import { mapearComunicacao } from './mapper'

const prisma = new PrismaClient()
const FILA = 'comunicacoes.capturadas'
const sair = (motivo: string) => () => {
	console.error(`[rabbitmq] ${motivo}; saindo para o Kubernetes reiniciar`)
	process.exit(1)
}

async function main() {
	const conexao = await amqp.connect(process.env.RABBITMQ_URL!)
	conexao.on('close', sair('conexão fechada'))
	conexao.on('error', sair('erro na conexão'))

	const canal = await conexao.createChannel()
	canal.on('close', sair('canal fechado'))
	canal.on('error', sair('erro no canal'))
	await canal.prefetch(20)
	await canal.consume(FILA, async (msg) => {
		if (!msg) return sair('consumer cancelado')()
		try {
			const evento = JSON.parse(msg.content.toString())
			await prisma.comunicacao.createMany({
				data: [mapearComunicacao(evento)],
				skipDuplicates: true,
			})
			canal.ack(msg)
		} catch (erro) {
			console.error('[consumer] erro ao processar', erro)
			// 1ª falha: volta para a fila. 2ª: broker manda para a DLQ (policy abaixo).
			canal.nack(msg, false, !msg.fields.redelivered)
		}
	})
}

main().catch((e) => {
	console.error(e)
	process.exit(1)
})
```

**Antes do deploy**, aplicar a policy que liga a fila à DLQ (sem ela, o `nack` descarta a mensagem): `rabbitmqctl set_policy dlx "^comunicacoes\.capturadas$" '{"dead-letter-exchange":"captura","dead-letter-routing-key":"comunicacao.capturada.dlq"}' --apply-to queues`

**Trade-offs:**

- **Sair em vez de reconectar:** é mais simples e confiável (o pod reinicia limpo). Custo: alguns segundos parado, e as mensagens em andamento voltam para a fila (sem problema com gravação idempotente).
- **`prefetch` 20 em vez de 500:** menos concorrência e menos duplicata. O limite real é o banco (pool do Prisma), então 500 não acelerava.
- **DLQ por policy em vez de `publish` manual:** o broker garante a entrega, e não existe mais "publicar que falha em silêncio". Custo: a configuração fica fora da code-base.

### (c) Como garantir gravação única

1. **Limpar e travar:** apagar as duplicatas existentes (manter a linha mais antiga por `id_externo`) e criar um índice `UNIQUE` em `id_externo`, com `CREATE UNIQUE INDEX CONCURRENTLY` para não travar a tabela. Marcar `@unique` no `schema.prisma`.
2. **Gravar de forma idempotente:** `INSERT ... ON CONFLICT DO NOTHING` (o `createMany` com `skipDuplicates` do trecho). Uma cópia que chega de novo vira no-op.
3. **`ack` só depois de gravar** (já é assim hoje).
   **Trade-offs:** o `CREATE UNIQUE INDEX` falha se ainda houver duplicatas, por isso a limpeza vem antes. Se outras tabelas apontam para as linhas apagadas, reapontar antes. O `createMany` não aceita relações aninhadas: se o `mapearComunicacao` aninhar alguma, usar `create` e tratar o erro `P2002`.

## P3 — Kubernetes

### (a) Cadeia de causas

1. O PR #311 criou um cache em memória sem limite nem expiração. No fim de semana, com pouco acesso, passou despercebido, mas estourou no pico de segunda às 08h.
2. O container tem 256Mi, mas o Node está configurado com heap de 1Gi (`--max-old-space-size=1024`). Ele não limpa a memória a tempo e o pod morre por `OOMKilled`.
3. Com GC pesado e pods reiniciando, a CPU sobe e o HPA (que olha só CPU) escala de 3 para 10 pods.
4. Cada pod abre até 20 conexões: 10 pods dão 200, e o Postgres só tinha ~75 livres. Resultado: `too many clients`.
5. O `/health` faz `SELECT 1` com timeout de 1s. Sem conexão, falha, e a liveness reinicia pods saudáveis, o que piora tudo.
6. Resultado: muitas requisições falhando com 502/504 e nenhum alerta. Quem percebeu foi o suporte, cerca de 80 min depois. A imagem :latest, que impede um rollback simples (o ideal é versionar pelo hash do commit), e a senha do banco em texto puro no manifest.

### (b) 3 ações agora, em ordem

1. **Segurar o banco:** travar o HPA em 3 réplicas (`kubectl patch hpa`, min=max=3). Ficam 3×20 + 25 = 85 conexões, abaixo das 100, e o Postgres volta em ~1 min. O custo é ter menos capacidade por alguns minutos.
2. **Voltar o código:** o `kubectl rollout undo` não resolve, porque a tag `:latest` é a mesma. Apontar o deployment para a imagem anterior à sexta 18:40 (pelo digest). Isso elimina o vazamento, ao custo de perder por ora a listagem mais rápida do PR #311.
3. **Conferir e avisar:** ver se os 5xx sumiram, se os pods estão `Ready` e se as conexões normalizaram. Com tudo ok, avisar o CS e só depois liberar o HPA com os manifests corrigidos.

### (c) Mudanças nos manifests

```diff
# deployment.yaml
-          image: registry.exemplo.com/comunicacoes/api:latest
-          imagePullPolicy: Always
+          image: registry.exemplo.com/comunicacoes/api:<sha-do-commit>
+          imagePullPolicy: IfNotPresent
-            - name: DATABASE_URL
-              value: "postgresql://app:S3nh4Forte!@...?connection_limit=20"
+            - name: DATABASE_URL            # secret, com connection_limit=5
+              valueFrom:
+                secretKeyRef: { name: api-db, key: url }
-              value: "--max-old-space-size=1024"
+              value: "--max-old-space-size=384"
-              memory: 256Mi                 # requests e limits
+              memory: 512Mi
-              path: /health                 # liveness
+              path: /livez                  # não toca no banco
-            timeoutSeconds: 1               # liveness e readiness
+            timeoutSeconds: 3

# hpa.yaml
-  maxReplicas: 10
+  maxReplicas: 8
-          averageUtilization: 60
+          averageUtilization: 70
```

**Trade-offs:**
- Conexões: 8 × 5 + 25 = 65 < 100, com folga para rollout. Se o pico pedir mais, PgBouncer, não subir o teto.
- Liveness sem banco; a readiness continua checando o banco (tira o pod do tráfego sem reiniciar). Exige criar o `/livez`.
- Antes de reintroduzir o cache: limite de tamanho + TTL. E rotacionar a senha, que está no repositório.

### (d) Por que homolog não pegou, e o que muda no processo

1 réplica (sem HPA, sem multiplicação de conexões), 2 mil registros (vazamento invisível) e sem teste de carga. Homolog não parecia com produção em nada que importava.

**O que mudar:**
1. Alertas de `OOMKilled`, 5xx > 5% e conexões do Postgres > 80%. Hoje quem detecta é o cliente.
2. Homolog com a topologia da produção (réplicas, HPA, limites, `max_connections`) e teste de carga com base realista, olhando a curva de memória.
3. Imagem com tag imutável e rollout gradual (canário), para ter rollback de verdade.

### (e) Mensagem para o CS

Bom dia! Desde cerca das 8h, parte dos clientes não consegue ver a lista de comunicações. Pode orientá-los a tentarem de novo em alguns minutos. Nova atualização em 15 minutos.

## P4 — Code review do PR #142
 
| #   | Arquivo:linha | Severidade | Comentário |
| --- | ------------- | ---------- | ---------- |
| 1 | `clientes-comunicacoes.service.ts:13` | **Bloqueante** | SQL injection: `$queryRawUnsafe` com `cpf` interpolado (`any`, vem da query string). Usar o `findMany` com `destinatarios: { some: { cpf } }`, como em `listarPorPeriodo`. |
| 2 | `clientes-comunicacoes.controller.ts:7` | **Bloqueante** | Sem `@UseGuards(JwtAuthGuard)`: qualquer um consulta comunicações por CPF. Adicionar guard (+ papel CS) e teste de 401. |
| 3 | `clientes-comunicacoes.controller.ts:16` | **Bloqueante** | Log grava CPF e `req.headers` (token/cookies). Remover; se precisar de auditoria, logar id do usuário + CPF mascarado. |
| 4 | `clientes-comunicacoes.service.ts:24-26` | Importante | `catch { return [] }` transforma falha em "sem comunicações" (falso negativo). Remover o try/catch e deixar o Nest devolver 500. |
| 5 | `clientes-comunicacoes.controller.ts:15,22-25` | Importante | `cpf: any` e datas sem validação: CPF com máscara retorna vazio, data inválida dá 500, `dataFim` exclui o último dia. DTO com class-validator, CPF só dígitos, fim inclusivo. |
| 6 | `schema.prisma:17` | Importante | Sem índice, sem migration, e nada preenche `cpf`: o histórico retorna `[]`. Migration com `@@index([cpf])` e definir ingestão/backfill.
| 7 | `clientes-comunicacoes.service.ts:40` | Importante | `take: 100` trunca o relatório mensal sem aviso. Paginar e devolver `total`. |
 
**Decisão:** **Pedir mudanças.** Itens 1–3 bloqueiam o merge (dados e credenciais expostos).
 
**Feedback para quem abriu o PR (2–3 linhas):**
Escopo bem desenhado, e o `listarPorPeriodo` com Prisma é a direção certa. Uma boa prática: inclua testes (401, CPF malicioso, erro ≠ vazio). `@ApiTags` sozinho não documenta nada no Swagger.

## P5 — Integração externa instável ·  até 150 palavras
 
**Diagnóstico:** a conta não fecha: 20.000 ÷ 100/min = 200 min, e a janela tem 60. Os 429 e timeouts vêm de disparar tudo em paralelo, sem limite, e recomeçar do zero refaz chamada que já deu certo. No webhook falta checar a ordem: o último a chegar sobrescreve, mesmo sendo o mais antigo.
 
**Solução (por prioridade):**
1. **Webhook primeiro**, porque corrompe dado: gravar o evento com id único (não processar duas vezes) e só atualizar o status se `ocorrido_em` for maior que o último aplicado.
2. **Job em fila** a cerca de 80/min, respeitando `Retry-After`.
3. **Tabela de controle** por processo (pendente/ok/erro): se cair, retoma só o que falta.

## P6 — Consulta lenta · até 150 palavras + SQL
 
**Diagnóstico.** A: `regexp_replace` sobre a coluna impede o uso do índice. B: `OFFSET 40000` obriga ordenar a tabela inteira, com spill de 1 GB em disco (3,4 s). C: `count(*)` exato varre a tabela a cada página (1,9 s).
 
```sql
-- A
CREATE INDEX CONCURRENTLY comunicacao_proc_digitos_idx
  ON comunicacao (regexp_replace(numero_processo, '\D', '', 'g'), data_disponibilizacao DESC);
-- a consulta A permanece igual (mesma expressão no WHERE)
 
-- B
CREATE INDEX CONCURRENTLY comunicacao_data_id_idx
  ON comunicacao (data_disponibilizacao DESC, id DESC);
 
SELECT c.id, c.numero_processo, c.data_disponibilizacao, c.tipo, c.conteudo
FROM comunicacao c
WHERE (c.data_disponibilizacao, c.id) < ($1, $2)   -- cursor da última linha da página anterior
ORDER BY c.data_disponibilizacao DESC, c.id DESC
LIMIT 20;
 
-- C (sem filtro: estimativa; com filtro: a consulta C original, agora via índice de A)
SELECT reltuples::bigint FROM pg_class WHERE relname = 'comunicacao';
```

## P7 — Dados sensíveis e IA ·  até 150 palavras

Colar o log cru numa IA pública é um vazamento. A chave privada permite assinar em nome do advogado, o JWT permite roubar a sessão e CPF/OAB/nome são dados pessoais (LGPD). O erro que imprime chave privada na mensagem já é um bug de segurança.

**Agora:**
1. Não colar nada. Tratar o log como material sensível.
2. Se a chave circulou fora do ambiente, revogar e reemitir o certificado e invalidar as sessões (rotacionar o segredo do JWT).
3. Corrigir o logging para nunca imprimir chave ou token.
4. Só então depurar.

**Não usaria IA** com segredos (chaves, tokens, senhas) e nem com dados pessoais.
