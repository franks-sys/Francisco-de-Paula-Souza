const prisma = require("../data/prisma");
const { criptografar, normalizarCpf, mascararCpf } = require("../middleware/cripto");

const formatar = (tutor) => ({
    id: tutor.id,
    nome: tutor.nome,
    cpf: mascararCpf(tutor.cpf)
});

const nomeValido = (nome) => typeof nome === "string" && nome.trim().length > 0 && nome.trim().length <= 150;

const cadastrar = async (req, res) => {
    const { nome, cpf } = req.body;

    if (!nomeValido(nome)) {
        return res.status(400).json({ message: "Nome do tutor é obrigatório (até 150 caracteres)." });
    }
    const cpfFormatado = normalizarCpf(cpf);
    if (!cpfFormatado) {
        return res.status(400).json({ message: "CPF inválido. Informe 11 dígitos." });
    }

    const item = await prisma.tutor.create({
        data: { nome: nome.trim(), cpf: criptografar(cpfFormatado) }
    });

    res.status(201).json(formatar(item));
};

const listar = async (req, res) => {
    const busca = String(req.query.busca ?? "").trim();
    const filtros = [];

    if (busca) {
        filtros.push({ nome: { contains: busca } });
        if (/^\d+$/.test(busca) && busca.length < 10) filtros.push({ id: Number(busca) });
    }

    const lista = await prisma.tutor.findMany({
        where: filtros.length ? { OR: filtros } : undefined,
        orderBy: { nome: "asc" }
    });

    res.status(200).json(lista.map(formatar));
};

const buscar = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Id inválido." });

    const item = await prisma.tutor.findUnique({ where: { id } });
    if (!item) return res.status(404).json({ message: "Tutor não encontrado." });

    res.status(200).json(formatar(item));
};

const atualizar = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Id inválido." });

    const { nome, cpf } = req.body;
    const dados = {};

    if (nome !== undefined) {
        if (!nomeValido(nome)) return res.status(400).json({ message: "Nome do tutor inválido." });
        dados.nome = nome.trim();
    }
    if (cpf !== undefined && cpf !== "") {
        const cpfFormatado = normalizarCpf(cpf);
        if (!cpfFormatado) return res.status(400).json({ message: "CPF inválido. Informe 11 dígitos." });
        dados.cpf = criptografar(cpfFormatado);
    }
    if (Object.keys(dados).length === 0) {
        return res.status(400).json({ message: "Informe nome ou CPF para atualizar." });
    }

    const item = await prisma.tutor.update({ where: { id }, data: dados });

    res.status(200).json(formatar(item));
};

module.exports = {
    cadastrar,
    listar,
    buscar,
    atualizar
}
