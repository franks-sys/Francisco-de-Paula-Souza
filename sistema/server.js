require('dotenv').config();
const express = require('express');
const cors = require("cors");
const { erroJson } = require('./src/middleware/erros');

for (const nome of ['DATABASE_URL', 'JWT_SECRET', 'CPF_KEY']) {
  if (!process.env[nome]) {
    console.error(`Variável de ambiente ${nome} não definida. Confira o arquivo .env`);
    process.exit(1);
  }
}

const app = express();
app.use(express.json());
app.use(cors());

const agendamentoRoutes = require('./src/routes/agendamento.routes');
app.use('/agendamento', agendamentoRoutes);

const petRoutes = require('./src/routes/pet.routes');
app.use('/pet', petRoutes);

const tutorRoutes = require('./src/routes/tutor.routes');
app.use('/tutor', tutorRoutes);

const usuarioRoutes = require('./src/routes/usuario.routes');
app.use('/usuario', usuarioRoutes);


app.use('/', (req, res) => {
  res.json({
    msg: "API Clínica Veterinária respondendo",
    rotas: [{
      usuario: [
        { verbo: "post", rota: "usuario/login" },
        { verbo: "post", rota: "usuario/cadastrar", jwt: true },
        { verbo: "get", rota: "usuario/listar", jwt: true },
        { verbo: "get", rota: "usuario/buscar/:id", jwt: true },
        { verbo: "put", rota: "usuario/atualizar/:id", jwt: true },
        { verbo: "delete", rota: "usuario/excluir/:id", jwt: true },
      ]
    },
    {
      tutor: [
        { verbo: "post", rota: "tutor/cadastrar", jwt: true },
        { verbo: "get", rota: "tutor/listar?busca=termo", jwt: true },
        { verbo: "get", rota: "tutor/buscar/:id", jwt: true },
        { verbo: "put", rota: "tutor/atualizar/:id", jwt: true },
      ]
    },
    {
      pet: [
        { verbo: "post", rota: "pet/cadastrar", jwt: true },
        { verbo: "get", rota: "pet/listar", jwt: true },
        { verbo: "get", rota: "pet/buscar/:id", jwt: true },
        { verbo: "put", rota: "pet/atualizar/:id", jwt: true },
        { verbo: "delete", rota: "pet/excluir/:id", jwt: true },
      ]
    },
    {
      agendamento: [
        { verbo: "post", rota: "agendamento/cadastrar", jwt: true },
        { verbo: "get", rota: "agendamento/listar", jwt: true },
        { verbo: "get", rota: "agendamento/buscar/:id", jwt: true },
        { verbo: "put", rota: "agendamento/atualizar/:id", jwt: true },
        { verbo: "delete", rota: "agendamento/excluir/:id", jwt: true },
      ]
    }]
  })
})

app.use(erroJson);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor em http://localhost:${PORT}`);
});
