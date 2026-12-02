# ClÃ­nica VeterinÃ¡ria â€“ Sistema de Agendamentos (SAEP)

AplicaÃ§Ã£o web com API em Node.js + Express + Prisma ORM + MySQL e frontend em HTML, CSS e JavaScript puro.

## Estrutura

```
sistema/    API (server.js, prisma/, src/controllers, src/routes, src/middleware, src/data)
web/    Frontend (login.html, index.html, css/, js/)
saep_db.sql      Script de criaÃ§Ã£o do banco
der.svg          DER atualizado com atributos e chaves estrangeiras
der.png          DER conceitual anterior
documentacao.pdf DocumentaÃ§Ã£o de software
```

## 1. Banco de dados

1. Abra o MySQL Workbench (ou o terminal `mysql`).
2. Execute `saep_db.sql`. O script cria `saep_db`, as tabelas `usuario`, `tutor`, `pet` e `agendamento`, e três registros de demonstração em cada tabela. Os inserts usam `INSERT IGNORE` para não substituir registros existentes.
3. Os usuários de demonstração são `ana`, `maria` e `bruno`, todos com a senha `senha123`. As senhas estão armazenadas com bcrypt. Os CPFs fictícios estão cifrados com AES-256-GCM e com a `CPF_KEY` presente no `.env` deste projeto; se usar outra chave, rode `npm run seed` para recriar os dados compatíveis com ela. **O seed apaga os dados existentes** antes de inserir os exemplos.

## 2. API

```bash
cd sistema
npm install
copy .env.example .env   # PowerShell; no Bash: cp .env.example .env
```

Edite o arquivo `.env`: substitua os valores de exemplo, gere uma `CPF_KEY` de 64 caracteres hexadecimais e mantenha essa chave enquanto houver CPFs cadastrados. Codifique caracteres especiais da senha do MySQL na URL (por exemplo, `@` como `%40`). Não compartilhe nem versione o `.env`.

| VariÃ¡vel | DescriÃ§Ã£o |
|---|---|
| `DATABASE_URL` | ConexÃ£o com o MySQL, ex.: `mysql://root:SUA_SENHA@localhost:3306/saep_db` |
| `JWT_SECRET` | Segredo para assinar o token JWT |
| `JWT_EXPIRES_IN` | Tempo de expiraÃ§Ã£o da sessÃ£o (padrÃ£o `30m`) |
| `CPF_KEY` | Chave AES-256 do CPF: 64 caracteres hexadecimais |
| `PORT` | Porta da API (padrÃ£o `3000`) |

Para gerar uma `CPF_KEY`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Depois gere o Prisma Client, popule o banco com dados de teste e inicie a API:

```bash
npx prisma generate
npm run seed      # opcional: apaga os dados e cria usuÃ¡rios, tutores, pets e agendamentos de teste
npm start         # ou: npm run dev
```

A API fica em `http://localhost:3000`. O endereÃ§o Ã© definido em `web/js/api.js` (`API_BASE`).

> AtenÃ§Ã£o: a `CPF_KEY` nÃ£o pode ser trocada depois que existem tutores cadastrados, pois os CPFs gravados deixariam de ser descriptografados. Rode o `npm run seed` apenas com a `CPF_KEY` definitiva.

UsuÃ¡rios criados pelo seed (senha de todos: `senha123`): `ana`, `maria` e `bruno`.

## 3. Frontend

A pasta `web` Ã© estÃ¡tica. Sirva-a com qualquer servidor HTTP, por exemplo:

```bash
cd web
npx serve .
```

ou abra `web/login.html` com a extensÃ£o Live Server do VS Code. Em seguida acesse `login.html`.

## Funcionalidades

- **Login** com JWT (expiraÃ§Ã£o configurÃ¡vel) e senhas com hash bcrypt; mensagem de erro para credenciais invÃ¡lidas.
- **Logout** e encerramento automÃ¡tico da sessÃ£o quando o token expira.
- **Tutores:** cadastro (nome e CPF), pesquisa por nome ou id (apÃ³s confirmar o termo), listagem e ediÃ§Ã£o. O CPF Ã© gravado criptografado com AES-256-GCM e exibido apenas parcialmente (`***.456.789-**`). Na ediÃ§Ã£o, o CPF sÃ³ Ã© alterado se um novo for informado.
- **Pets:** cadastro com tutor obrigatÃ³rio (chave estrangeira), listagem com o nome do tutor, ediÃ§Ã£o e exclusÃ£o.
- **Agendamentos:** listagem organizada por mÃªs (com filtro de mÃªs), exibindo data/horÃ¡rio, pet e tutor (obtido pelo pet); cadastro, alteraÃ§Ã£o de data e horÃ¡rio e exclusÃ£o.
- Todas as rotas, exceto `POST /usuario/login`, exigem o token JWT no cabeÃ§alho `Authorization: Bearer <token>`.

A pesquisa de tutores Ã© feita por nome ou id, pois o modelo de dados definido na atividade nÃ£o possui um campo de Ã­ndice de busca para o CPF.

### Rotas da API

| Recurso | Rotas protegidas |
|---|---|
| Usuários | `POST /usuario/cadastrar`, `GET /usuario/listar`, `GET /usuario/buscar/:id`, `PUT /usuario/atualizar/:id`, `DELETE /usuario/excluir/:id` |
| Tutores | `POST /tutor/cadastrar`, `GET /tutor/listar?busca=`, `GET /tutor/buscar/:id`, `PUT /tutor/atualizar/:id` |
| Pets | `POST /pet/cadastrar`, `GET /pet/listar`, `GET /pet/buscar/:id`, `PUT /pet/atualizar/:id`, `DELETE /pet/excluir/:id` |
| Agendamentos | `POST /agendamento/cadastrar`, `GET /agendamento/listar`, `GET /agendamento/buscar/:id`, `PUT /agendamento/atualizar/:id`, `DELETE /agendamento/excluir/:id` |

`POST /usuario/login` é a única rota sem JWT. Envie as demais com `Authorization: Bearer <token>`.

### Modelo de dados

O DER atualizado, com as chaves primárias e estrangeiras explícitas, está em [`der.svg`](der.svg).

O schema Prisma em `sistema/prisma/schema.prisma` é a referência do modelo. `usuario` tem relação 1:N com `agendamento`; `pet` tem relação 1:N com `agendamento`; `tutor` tem relação 1:N com `pet`. As chaves estrangeiras são `agendamento.usuarioId`, `agendamento.petId` e `pet.tutorId`. A SQL cria as mesmas relações.

Requisitos funcionais implementados: autenticar e encerrar sessão; cadastrar, listar, buscar e editar tutores; pesquisar tutor por nome ou ID; cadastrar, listar, editar e excluir pets vinculados a tutor; cadastrar, listar, editar data/horário e excluir agendamentos, filtrando e agrupando por mês. Respostas de tutor e agendamento mostram apenas CPF mascarado.

Uma coleção de requisições para o Insomnia está em `sistema/insomnia.json`.

