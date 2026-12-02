# PokéManager API

API REST para consultar a Pokédex, cadastrar treinadores e gerenciar Pokémon capturados por cada treinador. A busca de Pokémon usa a [PokéAPI](https://pokeapi.co/); os dados de treinadores, capturas e catálogo são persistidos no PostgreSQL ou, para desenvolvimento, em repositórios em memória.

## Funcionalidades

- Cadastro e login de treinadores com autenticação por token JWT.
- Consulta de Pokémon por nome ou número na PokéAPI.
- Captura e liberação de Pokémon e consulta de equipes.
- Listagem e cadastro de treinadores.
- Controle de acesso por função para alteração de função de treinador.
- Catálogo local de Pokémon com operações de listagem, inclusão, atualização e remoção.
- Documentação interativa da API via Swagger.

## Tecnologias

- [Bun](https://bun.sh/) e TypeScript
- [Fastify](https://fastify.dev/)
- [Prisma](https://www.prisma.io/) e PostgreSQL
- Zod para validação de dados
- JWT para autenticação
- Docker Compose para execução conteinerizada

## Requisitos

- Bun 1.3 ou superior
- PostgreSQL 17 ou superior para persistência
- Docker e Docker Compose (opcional)

## Como executar

### Com Docker Compose

O Compose inicia a API e o PostgreSQL. Na raiz do projeto, execute:

```bash
docker compose up --build
```

A API ficará disponível em `http://localhost:3000` e a documentação em `http://localhost:3000/api/v1/docs`.

Para configurar segredos e a origem permitida pelo CORS, crie um arquivo `.env` na raiz:

```env
JWT_SECRET=troque-por-um-segredo-forte
JWT_REFRESH_SECRET=troque-por-outro-segredo-forte
CORS_ORIGIN=http://localhost:5173
```

O Compose usa valores de desenvolvimento para os segredos se eles não forem definidos. Para ambientes compartilhados ou de produção, configure valores fortes antes de iniciar a aplicação.

### Execução local

Instale as dependências:

```bash
bun install
```

Configure a conexão com PostgreSQL em `.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/pokemanager
JWT_SECRET=troque-por-um-segredo-forte
JWT_REFRESH_SECRET=troque-por-outro-segredo-forte
CORS_ORIGIN=http://localhost:5173
```

Com o banco criado e disponível, aplique as migrations e inicie a API:

```bash
bunx prisma migrate deploy --config prisma7.config.ts
bun run dev
```

Para iniciar sem o PostgreSQL, selecione os repositórios em memória:

```bash
DATABASE_PROVIDER=memory bun run start
```

O modo em memória vem com dois treinadores para desenvolvimento: `ash` e `misty`, ambos com a senha `mock123`. Os dados desse modo são apagados quando o processo é reiniciado.

## Scripts

| Comando             | Descrição                                                       |
| ------------------- | --------------------------------------------------------------- |
| `bun run dev`       | Inicia a API em modo de desenvolvimento com recarga automática. |
| `bun run start`     | Inicia a API.                                                   |
| `bun run lint`      | Executa o ESLint.                                               |
| `bun run typecheck` | Verifica os tipos TypeScript.                                   |
| `bun run test`      | Executa os testes com Vitest.                                   |
| `bun run test:curl` | Testa a API em execução com `curl` e `jq`.                      |

### Testes contra a API em execução

Inicie a aplicação em outro terminal usando o banco em memória:

```bash
DATABASE_PROVIDER=memory bun run start
```

Depois execute os testes de integração via `curl`:

```bash
bun run test:curl
```

O script testa cadastro e login, presença do treinador na listagem, rejeição de acesso sem token e validação de corpo na rota autenticada. Para apontar para outro endereço, defina `BASE_URL` (por exemplo, `BASE_URL=http://localhost:3001 bun run test:curl`). Requer `curl` e `jq` instalados.

## Endpoints

Todas as rotas usam o prefixo `/api/v1`. Consulte o Swagger em `/api/v1/docs` para ver os formatos de requisição e resposta.

| Método   | Rota                            | Descrição                                        | Acesso           |
| -------- | ------------------------------- | ------------------------------------------------ | ---------------- |
| `POST`   | `/auth/register`                | Registra um treinador e cria suas credenciais.   | Público          |
| `POST`   | `/auth/login`                   | Autentica um treinador e retorna os tokens.      | Público          |
| `GET`    | `/pokedex/search?name=pikachu`  | Busca um Pokémon na PokéAPI.                     | Público          |
| `GET`    | `/pokemons`                     | Lista o catálogo local; aceita `?type=electric`. | Público          |
| `POST`   | `/pokemons`                     | Adiciona um Pokémon ao catálogo local.           | Público          |
| `PUT`    | `/pokemons/:id`                 | Atualiza um Pokémon do catálogo local.           | Público          |
| `DELETE` | `/pokemons/:id`                 | Remove um Pokémon do catálogo local.             | Público          |
| `GET`    | `/trainers`                     | Lista treinadores.                               | Público          |
| `POST`   | `/trainers`                     | Cadastra um treinador.                           | Público          |
| `POST`   | `/trainers/:trainerId/captures` | Registra uma captura para um treinador.          | Público          |
| `GET`    | `/trainers/:trainerId/team`     | Consulta a equipe de um treinador.               | Público          |
| `POST`   | `/me/team/catch`                | Captura um Pokémon para o usuário autenticado.   | Autenticado      |
| `DELETE` | `/me/team/:captureId`           | Libera uma captura do usuário autenticado.       | Autenticado      |
| `PATCH`  | `/trainers/:id/role`            | Altera a função de um treinador.                 | Líder de ginásio |

Nas rotas autenticadas, envie o token de acesso no cabeçalho:

```http
Authorization: Bearer <accessToken>
```

## Estrutura do projeto

O código é organizado em camadas para separar regras de negócio e infraestrutura:

```text
src/
├── application/       # Casos de uso, DTOs e contratos de serviços
├── domain/            # Entidades, erros e contratos de repositório
├── infrastructure/    # Fastify, Prisma, segurança e integração com PokéAPI
├── main/              # Inicialização, configuração e composição da aplicação
└── docs/              # Schemas usados pela documentação da API
prisma/                # Schema e migrations do banco
```

## Licença

Ainda não há uma licença definida para este projeto.

## API em produção

A API está disponível em [https://pokemonapi-tees-production.up.railway.app](https://pokemonapi-tees-production.up.railway.app).

Deploy realizado na Railway.
