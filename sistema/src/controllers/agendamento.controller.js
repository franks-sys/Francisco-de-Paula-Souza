const prisma = require("../data/prisma");
const { mascararCpf } = require("../middleware/cripto");

const incluir = {
    pet: {
        select: {
            id: true,
            nome: true,
            tutorId: true,
            tutor: { select: { id: true, nome: true, cpf: true } }
        }
    },
    usuario: { select: { id: true, nome: true } }
};

const formatar = (agendamento) => ({
    ...agendamento,
    pet: agendamento.pet ? {
        ...agendamento.pet,
        tutor: agendamento.pet.tutor ? {
            ...agendamento.pet.tutor,
            cpf: mascararCpf(agendamento.pet.tutor.cpf)
        } : null
    } : null
});

const dataValida = (valor) => {
    if (!valor) return null;
    const data = new Date(valor);
    return Number.isNaN(data.getTime()) ? null : data;
};

const cadastrar = async (req, res) => {
    const data = dataValida(req.body.data);
    const petId = Number(req.body.petId);

    if (!data) return res.status(400).json({ message: "Data e horário inválidos." });
    if (!Number.isInteger(petId) || !(await prisma.pet.findUnique({ where: { id: petId } }))) {
        return res.status(400).json({ message: "Selecione um pet já cadastrado." });
    }

    const item = await prisma.agendamento.create({
        data: { data, petId, usuarioId: req.headers["user"].id },
        include: incluir
    });

    res.status(201).json(formatar(item));
};

const listar = async (req, res) => {
    const lista = await prisma.agendamento.findMany({
        include: incluir,
        orderBy: { data: "asc" }
    });

    res.status(200).json(lista.map(formatar));
};

const buscar = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Id inválido." });

    const item = await prisma.agendamento.findUnique({ where: { id }, include: incluir });
    if (!item) return res.status(404).json({ message: "Agendamento não encontrado." });

    res.status(200).json(formatar(item));
};

const atualizar = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Id inválido." });

    const data = dataValida(req.body.data);
    if (!data) return res.status(400).json({ message: "Data e horário inválidos." });

    const item = await prisma.agendamento.update({
        where: { id },
        data: { data },
        include: incluir
    });

    res.status(200).json(formatar(item));
};

const excluir = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Id inválido." });

    const item = await prisma.agendamento.delete({ where: { id } });

    res.status(200).json(item);
};

module.exports = {
    cadastrar,
    listar,
    buscar,
    atualizar,
    excluir
}
