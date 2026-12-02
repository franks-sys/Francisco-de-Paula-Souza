# Sistema de agendamentos — Clínica veterinária

Aplicação web local para gerenciar tutores, pets e agendamentos. O projeto usa Node.js, Express, Prisma, MySQL e HTML/CSS/JavaScript.

## O que você precisa

- Node.js e npm instalados.
- MySQL em execução.
- VS Code com a extensão Live Server (ou outro servidor HTTP para arquivos estáticos).

Para entrar no site, o banco, a API e o frontend precisam estar disponíveis ao mesmo tempo. O endereço da API está configurado como `http://localhost:3000` em `web/js/api.js`; abra o site no mesmo computador em que a API está rodando.

## 1. Preparar o banco

Na raiz do projeto, abra `saep_db.sql` no MySQL Workbench e execute o script. Ele cria o banco `saep_db`, as tabelas e três contas de demonstração, além de tutores, pets e agendamentos relacionados.

As contas de demonstração são:

| Login | Senha |
|---|---|
| `ana` | `senha123` |
| `maria` | `senha123` |
| `bruno` | `senha123` |

As senhas estão armazenadas em bcrypt. Os CPFs de demonstração estão cifrados com AES-256-GCM. A chave correspondente é a `CPF_KEY` do arquivo `sistema/.env` usado neste projeto. Preserve essa chave para que os CPFs possam ser descriptografados.

## 2. Configurar e iniciar a API

Abra um terminal na pasta `sistema`:

```powershell
cd sistema
npm install
npx prisma generate
```

O arquivo `sistema/.env` não é incluído em uma cópia nova do projeto. Se você já tem esse arquivo configurado, mantenha os valores atuais, principalmente `CPF_KEY`. Caso contrário, crie `sistema/.env` com este formato e substitua os valores de exemplo:

```env
DATABASE_URL="mysql://root:SUA_SENHA@localhost:3306/saep_db"
JWT_SECRET=COLOQUE_UM_SEGREDO_ALEATORIO
JWT_EXPIRES_IN=30m
CPF_KEY=COLOQUE_64_CARACTERES_HEXADECIMAIS
PORT=3000
```

Gere valores aleatórios para `JWT_SECRET` e `CPF_KEY` com:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Use um valor gerado para cada chave. A `CPF_KEY` deve ter 64 caracteres hexadecimais e não deve ser trocada enquanto existirem CPFs cifrados. Se a senha do MySQL tiver caracteres especiais, codifique-os na URL, por exemplo, `@` como `%40`. Não compartilhe o `.env`.

Inicie a API e deixe esse terminal aberto:

```powershell
npm start
```

Quando aparecer `Servidor em http://localhost:3000`, a API está no ar.

### Se o banco não tiver as contas de demonstração

O script SQL cria as contas acima. Em uma instalação nova, para gerar CPFs de demonstração compatíveis com a `CPF_KEY` que você configurou, rode `npm run seed` dentro de `sistema` **uma única vez em um banco sem dados importantes**. O seed apaga os registros existentes antes de criar usuários, tutores, pets e agendamentos. Se você só precisa entrar no site, as contas criadas pelo SQL já funcionam; o seed é necessário para recriar também os dados de demonstração com a chave nova.

## 3. Abrir o site

No VS Code, clique com o botão direito em `web/login.html` e escolha **Open with Live Server**. O navegador abrirá a tela de login, normalmente em um endereço como `http://127.0.0.1:5500/login.html`.

Mantenha abertas as janelas do MySQL e da API enquanto usa o site. Na tela de login, entre com `ana` e `senha123` (ou uma das outras contas da tabela acima).

## Uso do sistema

- **Tutores:** cadastrar, listar, buscar por nome ou ID e editar. O CPF é cifrado no banco e aparece mascarado na tela.
- **Pets:** cadastrar, listar, editar e excluir. Cada pet precisa estar associado a um tutor existente.
- **Agendamentos:** cadastrar, listar por mês, alterar data e horário e excluir. A lista mostra o pet e os dados do tutor relacionado.
- **Sessão:** as rotas da API exigem autenticação; o token expira após o período configurado em `JWT_EXPIRES_IN`. Use **Sair** para encerrar a sessão no site.

## Se não conseguir entrar

1. Confirme que o MySQL está em execução e que `saep_db.sql` foi executado.
2. Confira se `DATABASE_URL` aponta para `localhost:3306/saep_db` e contém as credenciais corretas do MySQL.
3. Confirme que a API iniciou sem erro e continua rodando em `http://localhost:3000`.
4. Confira se abriu `web/login.html` pelo Live Server, não diretamente como arquivo local.
5. Use uma das contas de demonstração acima. Se alterou ou limpou a tabela `usuario`, as contas podem não existir mais; em uma base descartável, execute `npm run seed` para recriá-las.

## Estrutura e documentação

- `sistema/`: API, autenticação, regras de negócio e schema Prisma.
- `web/`: frontend do login e do sistema.
- `saep_db.sql`: criação das tabelas e dados de demonstração.
- [`der.png`](der.png) e [`der.svg`](der.svg): diagramas Entidade-Relacionamento.
- `documentacao.pdf`: documentação do projeto.
- `sistema/insomnia.json`: coleção de requisições para a API.

O schema Prisma em `sistema/prisma/schema.prisma` e o script SQL descrevem as mesmas entidades e relações: usuário–agendamento, pet–agendamento e tutor–pet.
