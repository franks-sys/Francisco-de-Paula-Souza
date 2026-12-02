const prisma = require("../data/prisma");
const { token, validarHash, criarHash } = require("../middleware/auth");

const campos = { id: true, nome: true, login: true };

const login = async (req, res) => {
    const { login, senha } = req.body;

    if (typeof login !== "string" || typeof senha !== "string" || !login.trim() || !senha) {
        return res.status(400).json({ message: "Informe login e senha." });
    }

    const usuario = await prisma.usuario.findUnique({
        where: { login: login.trim() }
    });

    if (!usuario || !(await validarHash(senha, usuario.senha))) {
        return res.status(401).json({ message: "Credenciais inválidas!" });
    }

    const bearer = token(usuario.id, usuario.nome, usuario.login);
    res.status(200).json({
        "Bearer Token": bearer,
        usuario: { id: usuario.id, nome: usuario.nome, login: usuario.login }
    });
};

const validar = (dados, obrigatorios) => {
    const { nome, login, senha } = dados;
    if (obrigatorios || nome !== undefined) {
        if (typeof nome !== "string" || !nome.trim() || nome.trim().length > 100) return "Nome é obrigatório (até 100 caracteres).";
    }
    if (obrigatorios || login !== undefined) {
        if (typeof login !== "string" || login.trim().length < 3 || login.trim().length > 50) return "Login é obrigatório (3 a 50 caracteres).";
    }
    if (obrigatorios || senha !== undefined) {
        if (typeof senha !== "string" || senha.length < 6) return "Senha é obrigatória (mínimo de 6 caracteres).";
    }
    return null;
};

const cadastrar = async (req, res) => {
    const erro = validar(req.body, true);
    if (erro) return res.status(400).json({ message: erro });

    const item = await prisma.usuario.create({
        data: {
            nome: req.body.nome.trim(),
            login: req.body.login.trim(),
            senha: await criarHash(req.body.senha)
        },
        select: campos
    });

    res.status(201).json(item);
};

const listar = async (req, res) => {
    const lista = await prisma.usuario.findMany({ select: campos });
    res.status(200).json(lista);
};

const buscar = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Id inválido." });

    const item = await prisma.usuario.findUnique({
        where: { id },
        select: campos
    });
    if (!item) return res.status(404).json({ message: "Usuário não encontrado." });

    res.status(200).json(item);
};

const atualizar = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Id inválido." });

    const erro = validar(req.body, false);
    if (erro) return res.status(400).json({ message: erro });

    const dados = {};
    if (req.body.nome !== undefined) dados.nome = req.body.nome.trim();
    if (req.body.login !== undefined) dados.login = req.body.login.trim();
    if (req.body.senha !== undefined) dados.senha = await criarHash(req.body.senha);

    const item = await prisma.usuario.update({
        where: { id },
        data: dados,
        select: campos
    });

    res.status(200).json(item);
};

const excluir = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Id inválido." });

    const item = await prisma.usuario.delete({
        where: { id },
        select: campos
    });

    res.status(200).json(item);
};

module.exports = {
    login,
    cadastrar,
    listar,
    buscar,
    atualizar,
    excluir
}
