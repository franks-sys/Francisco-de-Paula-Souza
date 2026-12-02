require('dotenv').config();
const prisma = require('../src/data/prisma')
const { criarHash } = require('../src/middleware/auth');
const { criptografar } = require('../src/middleware/cripto');

const emDias = (dias, hora, minuto = 0) => {
    const data = new Date()
    data.setDate(data.getDate() + dias)
    data.setHours(hora, minuto, 0, 0)
    return data
}

async function main() {
    await prisma.$transaction(async (transaction) => {
        await transaction.agendamento.deleteMany()
        await transaction.pet.deleteMany()
        await transaction.tutor.deleteMany()
        await transaction.usuario.deleteMany()

        const usuarios = await Promise.all([
            transaction.usuario.create({ data: { nome: "Ana Silva", login: "ana", senha: await criarHash("senha123") } }),
            transaction.usuario.create({ data: { nome: "Maria Silva", login: "maria", senha: await criarHash("senha123") } }),
            transaction.usuario.create({ data: { nome: "Bruno Oliveira", login: "bruno", senha: await criarHash("senha123") } }),
        ])
        console.log("Usuarios de teste cadastrados.")
        // CPFs fictícios, gravados criptografados (AES-256-GCM)
        const tutores = await Promise.all([
            transaction.tutor.create({ data: { nome: "Jair Silva", cpf: criptografar("517.790.267-65") } }),
            transaction.tutor.create({ data: { nome: "Mariana Campos", cpf: criptografar("196.740.112-85") } }),
            transaction.tutor.create({ data: { nome: "Carolina Machado", cpf: criptografar("705.163.621-94") } }),
        ])
        console.log("Tutores de teste cadastrados.")
        const pets = await Promise.all([
            transaction.pet.create({ data: { nome: "Thor", tutorId: tutores[0].id } }),
            transaction.pet.create({ data: { nome: "Luna", tutorId: tutores[0].id } }),
            transaction.pet.create({ data: { nome: "Mel", tutorId: tutores[1].id } }),
            transaction.pet.create({ data: { nome: "Bolinha", tutorId: tutores[2].id } }),
        ])
        console.log("Pets de teste cadastrados.")
        await Promise.all([
            transaction.agendamento.create({ data: { data: emDias(2, 9), usuarioId: usuarios[0].id, petId: pets[0].id } }),
            transaction.agendamento.create({ data: { data: emDias(5, 14, 30), usuarioId: usuarios[0].id, petId: pets[2].id } }),
            transaction.agendamento.create({ data: { data: emDias(35, 10), usuarioId: usuarios[1].id, petId: pets[3].id } }),
            transaction.agendamento.create({ data: { data: emDias(40, 16), usuarioId: usuarios[2].id, petId: pets[1].id } }),
        ])
        console.log("Agendamentos de teste cadastrados.")
    }, { maxWait: 30000, timeout: 60000 })
}

main()
    .catch(e => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })