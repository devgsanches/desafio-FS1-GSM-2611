# JusCash Comunicações — Guilherme Sanches

## Como rodar

### API (`api/`)

```bash
cd api
cp .env.example .env            # preencha DATABASE_URL, POSTGRES_*, JWT_SECRET e RABBITMQ_URL
docker compose up -d            # Postgres (5432) e RabbitMQ
pnpm install
pnpm prisma migrate deploy --config prisma7.config.ts
pnpm prisma db seed --config prisma7.config.ts   # tribunais e comunicações de api/data
pnpm start:dev                  # http://localhost:3333
```

Testes:

```bash
pnpm test       # unitários (use cases, value objects e summarizer)
pnpm test:e2e   # E2E com supertest, em um schema isolado do Postgres por arquivo
```

O arquivo [api/client.http](api/client.http) tem todas as rotas prontas. Execute o `authenticate` primeiro; o token é reaproveitado nas demais requisições.

### Rotas

Todas as rotas usam o prefixo `/v1`. Com exceção de cadastro e login, todas exigem `Authorization: Bearer <accessToken>`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/v1/auth/register` | Cadastro (`name`, `email`, `password` com no mínimo 8 caracteres) |
| `POST` | `/v1/auth/login` | Devolve `{ "accessToken": "<JWT>" }` |
| `GET` | `/v1/tribunais` | Lista de tribunais, para o filtro |
| `GET` | `/v1/comunicacoes` | Lista paginada com filtros |
| `GET` | `/v1/processos/:numero` | Detalhe do processo e suas comunicações (paginadas) |
| `POST` | `/v1/comunicacoes/:id/resumo` | Resumo do conteúdo da comunicação |

Filtros de `GET /v1/comunicacoes`:

| Parâmetro | Regra |
| --- | --- |
| `numeroProcesso` | Número CNJ, com ou sem máscara (`5449024-33.2021.8.12.0119` ou `54490243320218120119`) |
| `tribunal` | Sigla, sem diferenciar maiúsculas de minúsculas (ex.: `TJSP`) |
| `dataInicio`, `dataFim` | `YYYY-MM-DD`, inclusivos |
| `page`, `pageSize` | Padrão `1` e `10`. `pageSize` vai até `50`; acima disso a resposta é `400` |

A ordem é da comunicação mais recente para a mais antiga (`availabilityDate desc`, com `id desc` como desempate). Listas devolvem `meta: { page, pageSize, total, totalPages }`.

Status: `400` para dados inválidos (incluindo `dataInicio > dataFim` e parâmetros desconhecidos), `401` sem token, com token inválido ou com login errado, `404` para processo ou comunicação inexistente, e `409` para e-mail já cadastrado.

### Webapp (`webapp/`)

Com a API rodando:

```bash
cd webapp
cp .env.example .env            # API_URL=http://localhost:3333
pnpm install
pnpm start:dev                  # http://localhost:3000
```

Acesse `/sign-up` para criar uma conta, ou `/sign-in` se já tiver uma. Sem sessão, as rotas do app redirecionam para o login; com sessão, `/sign-in` e `/sign-up` redirecionam para a home.

O `API_URL` é validado na inicialização (`lib/env.ts`): se estiver ausente ou não for uma URL, o app não sobe. Ele é usado apenas no servidor, então o navegador nunca fala direto com a API.

Build de produção:

```bash
pnpm build
pnpm start                      # http://localhost:3000
```

## Deploy

Produção roda em um EC2 arm64 com docker-compose (Postgres, API, webapp e Caddy), com deploy automático pelo GitHub Actions. Veja [deploy/README.md](deploy/README.md).

## Decisões técnicas

- **Clean Architecture + DDD**
  - O domínio (`src/domain/communications`) tem entidades (`Court`, `Case`, `Communication`), value objects de leitura (`CommunicationDetails`, `CaseWithCourt`, `CaseNumber`), repositórios abstratos e use cases retornando `Either`.
  - A infra (`src/infra`) implementa os repositórios com Prisma (mappers e `include` tipado), além de controllers, DTOs (class-validator) e presenters.
- **Número CNJ**: o value object `CaseNumber` normaliza o número para 20 dígitos, que é como ele fica salvo em `cases.number`. Por isso o filtro aceita o número com ou sem máscara.
- **Paginação e ordenação** são feitas no banco (`skip`/`take` e `count` em uma `$transaction`), usando o índice `availability_date DESC, id DESC`.
- **Trânsito em julgado**: `becameFinal` é calculado no seed (texto contendo "transitou em julgado"). No detalhe, o processo é marcado como transitado quando alguma de suas comunicações tem esse flag.
