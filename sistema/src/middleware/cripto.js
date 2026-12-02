const crypto = require("crypto");

const obterChave = () => {
    const chave = process.env.CPF_KEY;
    if (!chave || !/^[0-9a-fA-F]{64}$/.test(chave)) {
        throw new Error("CPF_KEY inválida: informe 64 caracteres hexadecimais no arquivo .env");
    }
    return Buffer.from(chave, "hex");
};

const criptografar = (texto) => {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", obterChave(), iv);
    const conteudo = Buffer.concat([cipher.update(texto, "utf8"), cipher.final()]);
    const tag = cipher.getAuthTag();
    return [iv, tag, conteudo].map((parte) => parte.toString("base64")).join(":");
};

const descriptografar = (valor) => {
    const [iv, tag, conteudo] = valor.split(":").map((parte) => Buffer.from(parte, "base64"));
    const decipher = crypto.createDecipheriv("aes-256-gcm", obterChave(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(conteudo), decipher.final()]).toString("utf8");
};

const normalizarCpf = (cpf) => {
    const numeros = String(cpf ?? "").replace(/\D/g, "");
    if (numeros.length !== 11 || /^(\d)\1{10}$/.test(numeros)) return null;
    return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
};

const mascararCpf = (cpfCriptografado) => {
    try {
        const cpf = descriptografar(cpfCriptografado);
        return `***.${cpf.slice(4, 7)}.${cpf.slice(8, 11)}-**`;
    } catch {
        return "***.***.***-**";
    }
};

module.exports = {
    criptografar,
    descriptografar,
    normalizarCpf,
    mascararCpf
};
