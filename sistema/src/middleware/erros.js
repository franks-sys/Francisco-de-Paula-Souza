const erroJson = (err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "JSON inválido na requisição." });
    }
    if (err.code === "P2025") {
        return res.status(404).json({ message: "Registro não encontrado." });
    }
    if (err.code === "P2002") {
        return res.status(409).json({ message: "Já existe um registro com esse valor." });
    }
    if (err.code === "P2003") {
        return res.status(409).json({ message: "Operação não permitida: o registro possui vínculos com outros dados." });
    }
    // O objeto completo pode conter dados da requisição ou detalhes internos
    // da conexão com o banco; registre somente metadados técnicos.
    console.error("Erro interno na API", {
        name: err.name,
        code: err.code
    });
    res.status(500).json({ message: "Erro interno do servidor." });
};

module.exports = { erroJson };
