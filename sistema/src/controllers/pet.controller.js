const prisma = require("../data/prisma");

const incluirTutor = { tutor: { select: { id: true, nome: true } } };

const nomeValido = (nome) => typeof nome === "string" && nome.trim().length > 0 && nome.trim().length <= 100;

const tutorExiste = async (tutorId) => {
    if (!Number.isInteger(tutorId)) return false;
    return (await prisma.tutor.findUnique({ where: { id: tutorId } })) !== null;
};

const cadastrar = async (req, res) => {
    const { nome } = req.body;
    const tutorId = Number(req.body.tutorId);

    if (!nomeValido(nome)) {
        return res.status(400).json({ message: "Nome do pet é obrigatório (até 100 caracteres)." });
    }
    if (!(await tutorExiste(tutorId))) {
        return res.status(400).json({ message: "Selecione um tutor já cadastrado." });
    }

    const item = await prisma.pet.create({
        data: { nome: nome.trim(), tutorId },
        include: incluirTutor
    });

    res.status(201).json(item);
};

const listar = async (req, res) => {
    const lista = await prisma.pet.findMany({
        include: incluirTutor,
        orderBy: { nome: "asc" }
    });

    res.status(200).json(lista);
};

const buscar = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Id inválido." });

    const item = await prisma.pet.findUnique({ where: { id }, include: incluirTutor });
    if (!item) return res.status(404).json({ message: "Pet não encontrado." });

    res.status(200).json(item);
};

const atualizar = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Id inválido." });

    const dados = {};
    if (req.body.nome !== undefined) {
        if (!nomeValido(req.body.nome)) return res.status(400).json({ message: "Nome do pet inválido." });
        dados.nome = req.body.nome.trim();
    }
    if (req.body.tutorId !== undefined) {
        const tutorId = Number(req.body.tutorId);
        if (!(await tutorExiste(tutorId))) return res.status(400).json({ message: "Selecione um tutor já cadastrado." });
        dados.tutorId = tutorId;
    }
    if (Object.keys(dados).length === 0) {
        return res.status(400).json({ message: "Informe nome ou tutor para atualizar." });
    }

    const item = await prisma.pet.update({ where: { id }, data: dados, include: incluirTutor });

    res.status(200).json(item);
};

const excluir = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Id inválido." });

    const item = await prisma.pet.delete({ where: { id } });

    res.status(200).json(item);
};

module.exports = {
    cadastrar,
    listar,
    buscar,
    atualizar,
    excluir
}
