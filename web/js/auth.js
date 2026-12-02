// Lê a data de expiração (exp, em segundos) gravada dentro do token JWT
function tokenExpirado(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return !payload.exp || payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

function getSession() {
  const token = localStorage.getItem("token");
  const usuarioRaw = localStorage.getItem("usuario");
  if (!token || !usuarioRaw) return null;

  if (tokenExpirado(token)) {
    clearSession();
    return null;
  }

  try {
    return { token, usuario: JSON.parse(usuarioRaw) };
  } catch {
    clearSession();
    return null;
  }
}

function setSession(token, usuario) {
  localStorage.setItem("token", token);
  localStorage.setItem("usuario", JSON.stringify(usuario));
}

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
}

function requireAuth() {
  const session = getSession();
  if (!session) {
    window.location.href = "login.html";
    return null;
  }
  return session;
}

function redirectIfAuthenticated() {
  if (getSession()) {
    window.location.href = "index.html";
  }
}
