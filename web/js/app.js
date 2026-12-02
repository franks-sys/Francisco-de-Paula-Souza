const session = requireAuth();
if (!session) {
  throw new Error("Sessão inválida.");
}

const state = {
  tutores: [],
  pets: [],
  agendamentos: []
};

const el = {
  usuarioNome: document.getElementById("usuario-nome"),
  usuarioLogin: document.getElementById("usuario-login"),
  appFeedback: document.getElementById("app-feedback"),
  filtroMes: document.getElementById("filtro-mes"),
  agendamentosBody: document.getElementById("agendamentos-tbody"),
  agendamentosEmpty: document.getElementById("agendamentos-empty"),
  agendamentoFormWrap: document.getElementById("agendamento-form-wrap"),
  agendamentoForm: document.getElementById("agendamento-form"),
  agendamentoFormTitle: document.getElementById("agendamento-form-title"),
  agendamentoId: document.getElementById("agendamento-id"),
  agendamentoData: document.getElementById("agendamento-data"),
  agendamentoPet: document.getElementById("agendamento-pet"),
  agendamentoUsuario: document.getElementById("agendamento-usuario"),
  tutorFeedback: document.getElementById("tutor-feedback"),
  tutoresBody: document.getElementById("tutores-tbody"),
  tutoresEmpty: document.getElementById("tutores-empty"),
  tutorForm: document.getElementById("tutor-form"),
  tutorFormTitle: document.getElementById("tutor-form-title"),
  tutorId: document.getElementById("tutor-id"),
  tutorNome: document.getElementById("tutor-nome"),
  tutorCpf: document.getElementById("tutor-cpf"),
  tutorBuscaForm: document.getElementById("tutor-busca-form"),
  tutorBusca: document.getElementById("tutor-busca"),
  petFeedback: document.getElementById("pet-feedback"),
  petsBody: document.getElementById("pets-tbody"),
  petsEmpty: document.getElementById("pets-empty"),
  petForm: document.getElementById("pet-form"),
  petFormTitle: document.getElementById("pet-form-title"),
  petId: document.getElementById("pet-id"),
  petNome: document.getElementById("pet-nome"),
  petTutor: document.getElementById("pet-tutor")
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function showFeedback(target, message, type = "success") {
  target.textContent = message;
  target.className = `feedback ${type}`;
}

function clearFeedback(target) {
  target.textContent = "";
  target.className = "feedback hidden";
}

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function toDateTimeLocal(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

// Chave do mês (AAAA-MM) e título do mês (Dezembro de 2026) no horário local
function chaveMes(value) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function tituloMes(chave) {
  const [ano, mes] = chave.split("-").map(Number);
  const texto = new Date(ano, mes - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function openModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

function setUserInfo() {
  el.usuarioNome.textContent = session.usuario.nome || "Usuário";
  el.usuarioLogin.textContent = session.usuario.login ? `Login: ${session.usuario.login}` : "";
  el.agendamentoUsuario.value = `${session.usuario.nome} (${session.usuario.login})`;
}

function fillSelect(select, items, placeholder, labelFn) {
  const current = select.value;
  select.innerHTML = `<option value="">${placeholder}</option>`;
  for (const item of items) {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = labelFn(item);
    select.appendChild(option);
  }
  if (current) select.value = current;
}

function encerrarSessao() {
  clearSession();
  window.location.href = "login.html";
}

function renderTutores() {
  el.tutoresBody.innerHTML = state.tutores.map((t) => `
    <tr>
      <td>${t.id}</td>
      <td>${escapeHtml(t.nome)}</td>
      <td><span class="badge" title="CPF armazenado criptografado no banco de dados">${escapeHtml(t.cpf)}</span></td>
      <td class="actions-cell">
        <button class="btn btn-secondary btn-sm" data-edit-tutor="${t.id}">Editar</button>
      </td>
    </tr>
  `).join("");

  el.tutoresEmpty.hidden = state.tutores.length > 0;
}

function renderPets() {
  el.petsBody.innerHTML = state.pets.map((p) => `
    <tr>
      <td>${p.id}</td>
      <td>${escapeHtml(p.nome)}</td>
      <td>${escapeHtml(p.tutor?.nome || "-")}</td>
      <td class="actions-cell">
        <button class="btn btn-secondary btn-sm" data-edit-pet="${p.id}">Editar</button>
        <button class="btn btn-danger btn-sm" data-delete-pet="${p.id}">Excluir</button>
      </td>
    </tr>
  `).join("");

  el.petsEmpty.hidden = state.pets.length > 0;
}

function renderFiltroMes() {
  const atual = el.filtroMes.value;
  const meses = [...new Set(state.agendamentos.map((a) => chaveMes(a.data)))].sort();
  el.filtroMes.innerHTML = '<option value="">Todos os meses</option>' +
    meses.map((m) => `<option value="${m}">${escapeHtml(tituloMes(m))}</option>`).join("");
  el.filtroMes.value = meses.includes(atual) ? atual : "";
}

// Lista os agendamentos agrupados por mês (uma linha de título para cada mês)
function renderAgendamentos() {
  const filtro = el.filtroMes.value;
  const agendamentos = [...state.agendamentos]
    .filter((a) => !filtro || chaveMes(a.data) === filtro)
    .sort((a, b) => new Date(a.data) - new Date(b.data));

  let html = "";
  let mesAtual = "";

  for (const a of agendamentos) {
    const mes = chaveMes(a.data);
    if (mes !== mesAtual) {
      mesAtual = mes;
      const total = agendamentos.filter((x) => chaveMes(x.data) === mes).length;
      html += `<tr class="month-row"><td colspan="4">${escapeHtml(tituloMes(mes))} <span class="badge">${total}</span></td></tr>`;
    }
    html += `
      <tr>
        <td>${escapeHtml(formatDateTime(a.data))}</td>
        <td>${a.pet ? `#${a.pet.id} ${escapeHtml(a.pet.nome)}` : "Pet não encontrado"}</td>
        <td>${a.pet?.tutor
          ? `#${a.pet.tutor.id} ${escapeHtml(a.pet.tutor.nome)} <span class="muted">(CPF ${escapeHtml(a.pet.tutor.cpf)})</span>`
          : "Tutor não encontrado"}</td>
        <td class="actions-cell">
          <button class="btn btn-secondary btn-sm" data-edit-agendamento="${a.id}">Alterar data</button>
          <button class="btn btn-danger btn-sm" data-delete-agendamento="${a.id}">Excluir</button>
        </td>
      </tr>
    `;
  }

  el.agendamentosBody.innerHTML = html;
  el.agendamentosEmpty.hidden = agendamentos.length > 0;
}

function labelPet(p) {
  return `${p.nome} (tutor: ${p.tutor?.nome || "-"})`;
}

async function loadTutores(busca = "") {
  const data = await api.listarTutores(busca);
  state.tutores = Array.isArray(data) ? data : [];
  renderTutores();
}

async function loadPets() {
  const data = await api.listarPets();
  state.pets = Array.isArray(data) ? data : [];
  renderPets();
  fillSelect(el.agendamentoPet, state.pets, "Selecione um pet", labelPet);
}

// Carrega todos os tutores (sem filtro) para o select do formulário de pets
async function loadTutoresSelect() {
  const data = await api.listarTutores("");
  fillSelect(el.petTutor, Array.isArray(data) ? data : [], "Selecione um tutor", (t) => `${t.nome} (#${t.id})`);
}

async function loadAgendamentos() {
  const data = await api.listarAgendamentos();
  state.agendamentos = Array.isArray(data) ? data : [];
  renderFiltroMes();
  renderAgendamentos();
}

async function loadAll() {
  const resultados = await Promise.allSettled([loadTutores(), loadPets(), loadAgendamentos()]);
  const erros = resultados
    .filter((r) => r.status === "rejected")
    .map((r) => r.reason?.message || "Erro ao carregar dados.");

  if (erros.length) {
    throw new Error(erros.join(" | "));
  }
}

function resetTutorForm() {
  el.tutorId.value = "";
  el.tutorNome.value = "";
  el.tutorCpf.value = "";
  el.tutorCpf.required = true;
  el.tutorCpf.placeholder = "000.000.000-00";
  el.tutorFormTitle.textContent = "Adicionar tutor";
}

function resetPetForm() {
  el.petId.value = "";
  el.petNome.value = "";
  el.petTutor.value = "";
  el.petFormTitle.textContent = "Adicionar pet";
}

function resetAgendamentoForm() {
  el.agendamentoId.value = "";
  el.agendamentoData.value = "";
  el.agendamentoPet.value = "";
  el.agendamentoPet.disabled = false;
  el.agendamentoFormTitle.textContent = "Novo agendamento";
  el.agendamentoFormWrap.hidden = true;
}

// Novo agendamento: escolhe pet e data. Edição: somente a data e o horário podem ser alterados.
function openAgendamentoForm(agendamento) {
  fillSelect(el.agendamentoPet, state.pets, "Selecione um pet", labelPet);
  el.agendamentoId.value = agendamento?.id || "";
  el.agendamentoData.value = agendamento ? toDateTimeLocal(agendamento.data) : "";
  el.agendamentoPet.value = agendamento?.petId || "";
  el.agendamentoPet.disabled = Boolean(agendamento);
  el.agendamentoFormTitle.textContent = agendamento ? `Alterar data do agendamento #${agendamento.id}` : "Novo agendamento";
  el.agendamentoFormWrap.hidden = false;
  el.agendamentoFormWrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
});

document.querySelectorAll(".modal-overlay").forEach((overlay) => {
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeModal(overlay.id);
  });
});

document.querySelectorAll(".menu-btn").forEach((button) => {
  button.addEventListener("click", async () => {
    const action = button.dataset.action;
    try {
      if (action === "home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      if (action === "tutores") {
        clearFeedback(el.tutorFeedback);
        openModal("modal-tutores");
        await loadTutores(el.tutorBusca.value.trim());
      }
      if (action === "pets") {
        clearFeedback(el.petFeedback);
        openModal("modal-pets");
        await Promise.all([loadPets(), loadTutoresSelect()]);
      }
    } catch (error) {
      showFeedback(action === "pets" ? el.petFeedback : el.tutorFeedback, error.message, "error");
    }
    if (action === "sair") {
      encerrarSessao();
    }
  });
});

el.filtroMes.addEventListener("change", renderAgendamentos);

document.getElementById("btn-refresh-agendamentos").addEventListener("click", async () => {
  clearFeedback(el.appFeedback);
  try {
    await loadAll();
    showFeedback(el.appFeedback, "Agendamentos atualizados com sucesso.");
  } catch (error) {
    showFeedback(el.appFeedback, error.message, "error");
  }
});

document.getElementById("btn-novo-agendamento").addEventListener("click", async () => {
  clearFeedback(el.appFeedback);
  try {
    await loadPets();
    openAgendamentoForm(null);
  } catch (error) {
    showFeedback(el.appFeedback, error.message, "error");
  }
});

document.getElementById("btn-cancelar-agendamento").addEventListener("click", resetAgendamentoForm);

el.agendamentoForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFeedback(el.appFeedback);

  const id = el.agendamentoId.value;
  const data = new Date(el.agendamentoData.value);

  if (!el.agendamentoData.value || Number.isNaN(data.getTime())) {
    showFeedback(el.appFeedback, "Informe a data e o horário.", "error");
    return;
  }

  try {
    if (id) {
      await api.atualizarAgendamento(id, { data: data.toISOString() });
      showFeedback(el.appFeedback, "Data do agendamento atualizada com sucesso.");
    } else {
      const petId = Number(el.agendamentoPet.value);
      if (!petId) {
        showFeedback(el.appFeedback, "Selecione o pet do agendamento.", "error");
        return;
      }
      await api.cadastrarAgendamento({ data: data.toISOString(), petId });
      showFeedback(el.appFeedback, "Agendamento cadastrado com sucesso.");
    }
    resetAgendamentoForm();
    await loadAgendamentos();
  } catch (error) {
    showFeedback(el.appFeedback, error.message, "error");
  }
});

el.agendamentosBody.addEventListener("click", async (event) => {
  const editBtn = event.target.closest("[data-edit-agendamento]");
  const deleteBtn = event.target.closest("[data-delete-agendamento]");

  if (editBtn) {
    clearFeedback(el.appFeedback);
    const agendamento = state.agendamentos.find((a) => Number(a.id) === Number(editBtn.dataset.editAgendamento));
    if (agendamento) openAgendamentoForm(agendamento);
  }

  if (deleteBtn) {
    const id = deleteBtn.dataset.deleteAgendamento;
    if (!confirm("Deseja excluir este agendamento?")) return;
    clearFeedback(el.appFeedback);
    try {
      await api.excluirAgendamento(id);
      showFeedback(el.appFeedback, "Agendamento excluído com sucesso.");
      await loadAgendamentos();
    } catch (error) {
      showFeedback(el.appFeedback, error.message, "error");
    }
  }
});

// Pesquisa de tutores: a listagem só é atualizada depois de confirmar o termo (Enter ou botão Buscar)
el.tutorBuscaForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFeedback(el.tutorFeedback);
  try {
    await loadTutores(el.tutorBusca.value.trim());
  } catch (error) {
    showFeedback(el.tutorFeedback, error.message, "error");
  }
});

document.getElementById("btn-limpar-busca-tutor").addEventListener("click", async () => {
  el.tutorBusca.value = "";
  clearFeedback(el.tutorFeedback);
  try {
    await loadTutores();
  } catch (error) {
    showFeedback(el.tutorFeedback, error.message, "error");
  }
});

document.getElementById("btn-cancelar-tutor").addEventListener("click", () => {
  resetTutorForm();
  clearFeedback(el.tutorFeedback);
});

el.tutorForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFeedback(el.tutorFeedback);

  const id = el.tutorId.value;
  const payload = { nome: el.tutorNome.value.trim() };
  const cpf = el.tutorCpf.value.trim();
  if (cpf) payload.cpf = cpf;

  if (!payload.nome || (!id && !cpf)) {
    showFeedback(el.tutorFeedback, "Preencha nome e CPF do tutor.", "error");
    return;
  }

  try {
    if (id) {
      await api.atualizarTutor(id, payload);
      showFeedback(el.tutorFeedback, "Tutor atualizado com sucesso.");
    } else {
      await api.cadastrarTutor(payload);
      showFeedback(el.tutorFeedback, "Tutor cadastrado com sucesso.");
    }
    resetTutorForm();
    await loadTutores(el.tutorBusca.value.trim());
    await Promise.all([loadPets(), loadAgendamentos()]);
  } catch (error) {
    showFeedback(el.tutorFeedback, error.message, "error");
  }
});

el.tutoresBody.addEventListener("click", (event) => {
  const editBtn = event.target.closest("[data-edit-tutor]");
  if (!editBtn) return;

  const tutor = state.tutores.find((t) => Number(t.id) === Number(editBtn.dataset.editTutor));
  if (!tutor) return;

  el.tutorId.value = tutor.id;
  el.tutorNome.value = tutor.nome || "";
  el.tutorCpf.value = "";
  el.tutorCpf.required = false;
  el.tutorCpf.placeholder = "Deixe em branco para manter o CPF atual";
  el.tutorFormTitle.textContent = `Editar tutor #${tutor.id}`;
  clearFeedback(el.tutorFeedback);
  showFeedback(el.tutorFeedback, "Por segurança, o CPF completo não é exibido. Informe um novo CPF apenas se quiser alterá-lo.", "success");
  el.tutorNome.focus();
});

document.getElementById("btn-cancelar-pet").addEventListener("click", () => {
  resetPetForm();
  clearFeedback(el.petFeedback);
});

el.petForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFeedback(el.petFeedback);

  const id = el.petId.value;
  const payload = {
    nome: el.petNome.value.trim(),
    tutorId: Number(el.petTutor.value)
  };

  if (!payload.nome || !payload.tutorId) {
    showFeedback(el.petFeedback, "Preencha o nome do pet e selecione o tutor.", "error");
    return;
  }

  try {
    if (id) {
      await api.atualizarPet(id, payload);
      showFeedback(el.petFeedback, "Pet atualizado com sucesso.");
    } else {
      await api.cadastrarPet(payload);
      showFeedback(el.petFeedback, "Pet cadastrado com sucesso.");
    }
    resetPetForm();
    await loadPets();
    await loadAgendamentos();
  } catch (error) {
    showFeedback(el.petFeedback, error.message, "error");
  }
});

el.petsBody.addEventListener("click", async (event) => {
  const editBtn = event.target.closest("[data-edit-pet]");
  const deleteBtn = event.target.closest("[data-delete-pet]");

  if (editBtn) {
    const pet = state.pets.find((p) => Number(p.id) === Number(editBtn.dataset.editPet));
    if (!pet) return;
    el.petId.value = pet.id;
    el.petNome.value = pet.nome || "";
    el.petTutor.value = pet.tutorId;
    el.petFormTitle.textContent = `Editar pet #${pet.id}`;
    clearFeedback(el.petFeedback);
    el.petNome.focus();
  }

  if (deleteBtn) {
    const id = deleteBtn.dataset.deletePet;
    if (!confirm("Deseja excluir este pet?")) return;
    clearFeedback(el.petFeedback);
    try {
      await api.excluirPet(id);
      showFeedback(el.petFeedback, "Pet excluído com sucesso.");
      await loadPets();
      await loadAgendamentos();
    } catch (error) {
      showFeedback(el.petFeedback, error.message, "error");
    }
  }
});

// Controle de expiração: se o token vencer com a página aberta, a sessão é encerrada
setInterval(() => {
  if (!getSession()) encerrarSessao();
}, 15000);

(async function init() {
  setUserInfo();
  try {
    await loadAll();
  } catch (error) {
    showFeedback(el.appFeedback, error.message, "error");
  }
})();
