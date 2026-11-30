# Uso de IA

> Seja específico e honesto. Um relato real, com os erros, vale mais do que um texto bonito.

## Ferramentas

- **Cursor** como IDE + Skills.
- **MCP do Figma** no front, optando pelo pixel perfect.

## O que você delegou e o que fez sozinho

| Parte               | Delegado à IA | Feito/decidido por você |
| ------------------- | ------------- | ----------------------- |
| API                 | As outras entidades (repositórios, casos de uso, controllers, testes), sempre seguindo o padrão de `User` através de uma skill | Arquitetura (DDD + Clean Architecture), setup inicial, o core (`Either`, `Entity`, `UniqueEntityId`...) e a entidade `User` inteira, de ponta a ponta, pra servir de modelo |
| Front               | Tradução das telas do Figma pra componentes, via MCP do Figma | Setup do projeto, estrutura de pastas, revisão visual comparando com o Figma e ajustes finos |
| Problemas (Parte 2) | Usei como parceiro de discussão: levantar hipóteses, comparar abordagens, revisar SQL | A escolha da solução, as prioridades e os trade-offs, e o texto final das respostas |

Na API a ideia foi simples. Montei sozinho uma parte completa da aplicação, a entidade
`User`, repositório (Prisma e in-memory), casos de uso, mapper, presenter,
controller e testes. Ela virou o "template". Depois documentei esse passo a passo numa
skill, e toda feature nova que envolvia outra entidade a IA fazia replicando o mesmo
padrão. Assim eu não precisava explicar a arquitetura de novo a cada pedido, e o código
saía com a mesma cara do que eu tinha escrito.

## Prompts mais importantes

O "prompt" mais importante foi a skill em si:

<details>
<summary>Skill: nova-entidade-ddd</summary>

````markdown
---
name: nova-entidade-ddd
description: Cria uma nova entidade na API (DDD + Clean Architecture) seguindo o padrão da entidade User. Use quando for criar uma entidade, repositório, caso de uso ou controller novo na API.
---

# Nova entidade seguindo o padrão de User

A entidade `User` é o modelo. Antes de escrever qualquer coisa, leia os arquivos dela
e replique a mesma estrutura, nomes e estilo. Não invente camada nova nem lib nova.

## Arquivos de referência (leia primeiro)

- Entidade: `api/src/domain/communications/enterprise/entities/User.ts`
- Repositório (contrato): `api/src/domain/communications/application/repositories/users-repository.ts`
- Caso de uso: `api/src/domain/communications/application/use-cases/get-user-profile.ts`
- Teste do caso de uso: `api/src/domain/communications/application/use-cases/get-user-profile.spec.ts`
- Erros: `api/src/domain/communications/application/use-cases/errors/`
- Mapper Prisma: `api/src/infra/database/prisma/mappers/prisma-user-mapper.ts`
- Repositório Prisma: `api/src/infra/database/prisma/repositories/prisma-users-repository.ts`
- Repositório in-memory: `api/test/repositories/in-memory-users-repository.ts`
- Factory de teste: `api/test/factories/make-user.ts`
- Presenter: `api/src/infra/http/presenters/user-presenter.ts`
- Controller + e2e: `api/src/infra/http/controllers/get-user-profile.controller.ts` e `.e2e-spec.ts`

## Passo a passo

1. **Entidade** (`enterprise/entities/<Nome>.ts`)
   - `interface <Nome>Props` + `class <Nome> extends Entity<<Nome>Props>`
   - getters para cada prop; setters só quando fizer sentido e atualizando `updatedAt`
   - `static create(props: Optional<Props, 'createdAt'>, id?: UniqueEntityId)`

2. **Repositório (contrato)** (`application/repositories/<nomes>-repository.ts`)
   - `abstract class`, só com os métodos que os casos de uso realmente usam

3. **Caso de uso** (`application/use-cases/<acao>.ts`)
   - `@Injectable()`, recebe o repositório abstrato no construtor
   - tipos `Input` e `Output`, onde `Output = Either<Erro, { ... }>`
   - erro de negócio = `left(new XError())`, sucesso = `right({ ... })`. Nada de `throw`.
   - erros novos ficam em `use-cases/errors/`

4. **Testes unitários** (`<acao>.spec.ts`)
   - usam o repositório in-memory + factory `make<Nome>`, nunca o Prisma
   - cobrir caminho feliz e cada `left`

5. **Infra de banco**
   - model no `schema.prisma` + migration
   - `Prisma<Nome>Mapper` com `toDomain` e `toPrisma`
   - `Prisma<Nomes>Repository` implementando o contrato
   - registrar em `database.module.ts` (`provide: Contrato, useClass: Implementação`) e exportar

6. **HTTP**
   - `<Nome>Presenter.toHTTP` (nunca expor a entidade crua)
   - controller versionado (`version: '1'`) chamando só o caso de uso
   - `isLeft()` → `switch (error.constructor)` mapeando para a exceção HTTP certa
   - registrar controller e caso de uso no `http.module.ts`
   - e2e em `<acao>.controller.e2e-spec.ts`

## Regras

- O domínio não importa nada de `infra` nem do Prisma.
- Seguir o Biome do projeto (tabs, aspas simples, sem ponto e vírgula).
- Terminar rodando os testes unitários e os e2e da feature.
- Se algo não couber no padrão, parar e perguntar antes de inventar.
````

</details>

Quando o resultado vinha fora do padrão, eu não corrigia só o código. Voltava na skill e
deixava a regra mais explícita. Foi assim que entraram, por exemplo, "nada de `throw` no
caso de uso" e "o domínio não importa nada de infra".

## Onde a IA errou

- **Setup e configuração.** Foi onde ela mais errou: versões de libs que não batiam,
  config de ferramentas desatualizada, coisa que "funcionava" mas quebrava outra. Por isso
  acabei fazendo a maior parte dos setups na mão.
- **Código porco.** Às vezes o código funcionava, mas vinha cheio de comentário inútil,
  lógica duplicada, tipagem frouxa (`any`), coisa fora do padrão do projeto ou regra de
  negócio vazando pro controller. Eu percebia isso no code review e corrigia na mão ou
  pedia pra refazer. Quando o erro se repetia, eu colocava a regra na skill pra não
  acontecer de novo.

## Como você validou o que foi gerado

Basicamente code review: ver se entregou o que eu pedi e **do jeito** que eu pedi, ou
seja, no padrão de `User`, nas camadas certas e sem atalho. Além disso:

- testes unitários (com repositório in-memory) e e2e rodando;
- no front, comparando a tela com o Figma;
- na Parte 2, conferindo as sugestões com a documentação e com o `EXPLAIN` nas queries.

## Onde você preferiu não usar IA, e por quê

No setup das ferramentas da aplicação, tanto da API quanto do front. Toda vez que deixei
a IA configurar, alguma coisa quebrava. Optei por ir direto na documentação oficial.

## O que você ensinaria ao time sobre usar IA neste tipo de trabalho

Ensinaria o poder das **skills**. Em vez de escrever um prompt gigante toda vez (e cada
pessoa escrever de um jeito), você faz uma vez, bem feito, a parte "modelo" da aplicação
e documenta o passo a passo numa skill. A partir daí:

- a IA segue o padrão do projeto, não um padrão genérico da internet;
- o time inteiro gera código consistente, independente de quem está pedindo;
- quando a IA erra, você corrige a skill e o erro some pra todo mundo, não só naquela
  conversa;
- a skill acaba virando documentação viva da arquitetura.

Resumindo: primeiro você define o padrão, e só depois pede pra IA escalar. Se a IA
inventar o padrão, ela vai inventar um diferente a cada vez.
