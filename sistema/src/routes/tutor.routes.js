const express = require("express");
const router = express.Router();
const {
    cadastrar,
    listar,
    buscar,
    atualizar } = require("../controllers/tutor.controller");
const { valida } = require("../middleware/auth");

router.post("/cadastrar", valida, cadastrar);
router.get("/listar", valida, listar);
router.get("/buscar/:id", valida, buscar);
router.put("/atualizar/:id", valida, atualizar);

module.exports = router;
