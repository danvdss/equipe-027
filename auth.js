/* Supabase Auth: accounts only; clinical drafts never leave the browser. */
const Access = (() => {
  const SITE = "https://danvdss.github.io/equipe-027/";
  let client, setupMode = false;
  // Ignore asynchronous results that belong to a closed session.
  let generation = 0;
  window.addEventListener("pagehide", () => {
    generation++;
    const previous = client;
    client = null;
    previous?.auth.stopAutoRefresh();
  });
  function discardEmbeddedTO() {
    // Unmount React BEFORE replacing login/workspace HTML, even when the
    // backend revokes the session asynchronously. Force discarding
    // temporary clinical notes: logging out must never retain them.
    if (typeof OccupationalPortal !== "undefined") OccupationalPortal.leave(true);
  }
  function clearWork() {
    generation++;
    discardEmbeddedTO();
    logged = false; drafts = {}; history = []; extraCount = 0; page = "home";
    Flow.reset(); destroyReceituario();
  }
  // Browser connectivity is advisory, not proof of backend availability or session validity.
  function syncConnectionStatus(reconnected = false) {
    const status = document.getElementById("connection-status");
    if (!status) return;
    if (!navigator.onLine) {
      status.dataset.state = "offline";
      status.textContent = document.getElementById("login")
        ? "Sem conexão detectada pelo navegador. Restabeleça a conexão para entrar ou recuperar o acesso."
        : "Sem conexão detectada pelo navegador. Não recarregue nem feche esta aba: o preenchimento é temporário. Serviços online podem estar indisponíveis.";
    } else if (reconnected) {
      status.dataset.state = "online";
      status.textContent = "Conexão restabelecida segundo o navegador. Se necessário, tente novamente.";
    } else {
      delete status.dataset.state;
      status.textContent = "";
    }
  }
  window.addEventListener("offline", () => syncConnectionStatus());
  window.addEventListener("online", () => syncConnectionStatus(true));
  function message(text, state = "error") {
    const el = document.querySelector("#error");
    if (!el) return;
    if (text) el.dataset.state = state;
    else delete el.dataset.state;
    el.textContent = text;
  }
  function protectPasswords(form) {
    for (const input of form.querySelectorAll('input[type="password"]')) {
      const label = input.closest("label");
      const field = document.createElement("div");
      field.className = "password-field";
      label.before(field);
      const toggle = document.createElement("button");
      toggle.type = "button";
      input.id = "access-" + input.name;
      input.spellcheck = false;
      input.autocapitalize = "none";
      toggle.setAttribute("aria-controls", input.id);
      const name = input.name === "confirmation" ? "confirmação da senha" : "senha";
      function show(visible) {
        input.type = visible ? "text" : "password";
        toggle.title = (visible ? "Ocultar " : "Mostrar ") + name;
        toggle.setAttribute("aria-label", toggle.title);
        toggle.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>${visible ? '<path d="M3 3L21 21"/>' : ''}</svg>`;
      }
      field.append(label, toggle);
      toggle.onmousedown = event => { if (document.activeElement === input) event.preventDefault(); };
      toggle.onclick = () => {
        if (!field.contains(document.activeElement)) toggle.focus();
        show(input.type === "password");
      };
      field.addEventListener("focusout", event => {
        if (!field.contains(event.relatedTarget)) show(false);
      });
      input.addEventListener("remask", () => show(false));
      form.addEventListener("submit", () => show(false));
      show(false);
    }
  }
  window.addEventListener("blur", () => {
    document.querySelectorAll("#login .password-field input[type=text]").forEach(input => {
      input.dispatchEvent(new Event("remask"));
    });
  });
  function screen(mode = "login", notice = "", state = "error", locked = false) {
    let busy = false;
    generation++;
    discardEmbeddedTO();
    destroyReceituario();
    const passwordMode = mode === "password";
    const recoveryMode = mode === "recovery";
    document.body.dataset.view = "access";
    const viva = typeof Viva !== "undefined" ? Viva : null;
    app.innerHTML = `<main class="login modern-login">
      <div class="v-entry">
        <header class="v-mast">${viva?.brand || 'Equipe 027'}<button id="v-theme" type="button" aria-label="Alternar tema"></button></header>
        <div class="access-layout">
          <section class="v-about" aria-labelledby="v-project">
            <p class="v-status" id="v-project">Proposta de TCR em desenvolvimento</p>
            <h2>Registros clínicos,<br><strong>cuidado em equipe.</strong></h2>
            <p class="v-description">O Equipe 027 é uma proposta de Trabalho de Conclusão de Residência (TCR) para apoiar o registro multiprofissional na Atenção Primária à Saúde.</p>
            ${viva?.visual() || ''}
          </section>
      <section class="login-access" aria-labelledby="login-title"><form class="login-card" id="login"><h1 id="login-title">${passwordMode ? "Defina sua senha" : recoveryMode ? "Recupere seu acesso" : "Acesse sua conta"}</h1><p class="muted">${passwordMode ? "Escolha uma senha exclusiva, com pelo menos 12 caracteres." : recoveryMode ? "Receba um link no seu e-mail cadastrado." : "Use o nome de usuário recebido no convite."}</p>${passwordMode ? "" : recoveryMode ? '<label>E-mail de recuperação<input name="email" type="email" autocomplete="email" required></label>' : '<label>Usuário<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" autocorrect="off" enterkeyhint="next" placeholder="Seu usuário" required></label>'}${recoveryMode ? "" : `<label>${passwordMode ? "Nova senha" : "Senha"}<input name="password" type="password" enterkeyhint="${passwordMode ? "next" : "go"}" autocomplete="${passwordMode ? "new-password" : "current-password"}" ${passwordMode ? 'minlength="12"' : ""} required></label>`}${passwordMode ? '<label>Confirme a senha<input name="confirmation" type="password" autocomplete="new-password" minlength="12" required></label>' : ""}<p id="connection-status" class="connection-status" role="status" aria-live="polite" aria-atomic="true"></p><p id="error" class="error" role="status" aria-live="polite"></p><button class="primary" type="submit">${passwordMode ? "Salvar senha" : recoveryMode ? "Enviar link" : "Entrar"}</button><button id="access-secondary" type="button">${passwordMode ? "Cancelar e sair" : recoveryMode ? "Voltar ao login" : "Esqueci minha senha"}</button><p class="login-note">Acesso por convite. Os rascunhos são temporários. Recarregar ou fechar esta página apaga o preenchimento.</p></form></section></div></div></main>`;
    protectPasswords(document.querySelector("#login"));
    viva?.bindTheme(document.getElementById('v-theme'));
    if (locked) {
      const form = document.querySelector("#login");
      form.querySelectorAll("button,input").forEach(control => control.disabled = true);
      form.onsubmit = event => event.preventDefault();
      syncConnectionStatus();
      message(notice, state);
      return;
    }
    if (mode !== "login" || window.matchMedia?.("(min-width: 900px)").matches) {
      document.querySelector("#login input")?.focus({preventScroll:true});
    }
    syncConnectionStatus();
    message(notice, state);
    document.querySelector("#access-secondary").onclick = () => {
      if (busy) return;
      if (passwordMode) return signOut();
      screen(recoveryMode ? "login" : "recovery");
      document.querySelector("#login input")?.focus();
    };
    document.querySelector("#login").onsubmit = async (event) => {
      event.preventDefault();
      if (busy) return;
      if (!client) { message("Não foi possível carregar o acesso. Recarregue a página."); return; }
      const form = event.currentTarget;
      const data = new FormData(form);
      if (passwordMode && data.get("password") !== data.get("confirmation")) {
        message("As senhas precisam ser iguais."); return;
      }
      const attempt = generation;
      const current = () => attempt === generation && form.isConnected;
      busy = true;
      form.querySelectorAll("button").forEach(b => b.disabled = true);
      message("Processando solicitação…", "loading");
      try {
        if (recoveryMode) {
          const { error } = await client.auth.resetPasswordForEmail(String(data.get("email")).trim(), {redirectTo: SITE});
          if (error) throw error;
          if (!current()) return;
          message("Se houver uma conta autorizada para este e-mail, você receberá um link. Verifique também o spam.", "success");
        } else if (passwordMode) {
          const {error: userError, data: verified} = await client.auth.getUser();
          if (!current()) return;
          if (userError || !verified.user) throw new Error("Sessão expirada");
          const {error} = await client.auth.updateUser({password: String(data.get("password"))});
          if (error) throw error;
          if (!current()) return;
          setupMode = false;
          await signOut("Senha salva. Entre com seu usuário e a nova senha.");
        } else {
          const response = await fetch("https://lqmvzdibbmbkbexeywwo.supabase.co/functions/v1/username-login", {
            method: "POST", headers: {"Content-Type":"application/json", apikey:"sb_publishable_5pFA-sZUIVNfk_10NJKAdQ_xMgMUGnN"},
            body: JSON.stringify({username: String(data.get("username")).trim(), password: String(data.get("password"))}),
            signal: AbortSignal.timeout(15000)
          });
          if (!current()) return;
          if (!response.ok) throw {status: response.status};
          const tokens = await response.json();
          if (!current()) return;
          if (!tokens.access_token || !tokens.refresh_token) throw new Error("Sessão inválida");
          const {error} = await client.auth.setSession(tokens);
          if (error) throw error;
          if (!current()) return;
          const {data: verified, error: userError} = await client.auth.getUser();
          if (!current()) return;
          if (userError || !verified.user || !verified.user.email_confirmed_at) throw new Error("Acesso não confirmado");
          clearWork(); logged = true; render();
        }
      } catch (error) {
        if (!current()) return;
        if (!recoveryMode && !passwordMode) { try { await client.auth.signOut({scope:"local"}); } catch {} }
        if (!form.isConnected) return;
        message(error?.status === 429 ? "Muitas tentativas. Aguarde alguns minutos e tente novamente." : passwordMode ? "Não foi possível salvar a senha. Confira os requisitos ou solicite um novo link." : recoveryMode ? "Não foi possível enviar o link. Tente novamente mais tarde ou contate o responsável pelo acesso." : "Não foi possível entrar. Confira o usuário e a senha e verifique sua conexão.");
      } finally {
        busy = false;
        form.querySelectorAll("button").forEach(b => b.disabled = false);
        form.querySelectorAll('input[type="password"]').forEach(el => el.value = "");
      }
    };
  }
  async function signOut(notice = "") {
    clearWork(); setupMode = false;
    screen("login", "Encerrando sessão…", "loading", true);
    const source = client;
    const form = document.querySelector("#login");
    try {
      const {error} = await source.auth.signOut({scope: "local"});
      if (client !== source || !form.isConnected) return;
      if (error) throw error;
      screen("login", notice, "success");
    } catch {
      if (client !== source || !form.isConnected) return;
      client = null;
      source?.auth.stopAutoRefresh();
      screen("login", "Os dados desta página foram apagados. Não foi possível confirmar a saída no servidor. Por segurança, feche esta aba.", "warning", true);
    }
  }
  async function start() {
    const callback = new URLSearchParams(location.hash.slice(1));
    setupMode = ["invite", "recovery"].includes(callback.get("type"));
    const hasCallbackError = callback.has("error") || callback.has("error_code");
    screen("login", "Carregando acesso…", "loading", true);
    const initial = generation;
    const loadingForm = document.querySelector("#login");
    try {
      client = window.supabase.createClient("https://lqmvzdibbmbkbexeywwo.supabase.co", "sb_publishable_5pFA-sZUIVNfk_10NJKAdQ_xMgMUGnN", {
        auth: {persistSession: false, autoRefreshToken: true, detectSessionInUrl: true},
        global: {fetch: async (url, options = {}) => {
          const controller = new AbortController();
          const abort = () => controller.abort();
          options.signal?.addEventListener("abort", abort, {once: true});
          if (options.signal?.aborted) abort();
          const timer = setTimeout(abort, 15000);
          try { return await fetch(url, {...options, signal: controller.signal}); }
          finally { clearTimeout(timer); options.signal?.removeEventListener("abort", abort); }
        }}
      });
      const source = client;
      client.auth.onAuthStateChange((event) => {
        if (source !== client) return;
        if (event === "PASSWORD_RECOVERY") setupMode = true;
        if (event === "SIGNED_OUT") {
          if (logged || setupMode || loadingForm.isConnected) {
            setupMode = false;
            clearWork();
            screen("login", "Sua sessão foi encerrada.", "warning");
          } else generation++;
        }
      });
      const {data, error} = await client.auth.getSession();
      if (initial !== generation || source !== client) return;
      if (error || hasCallbackError) throw error || new Error("Link inválido");
      if (data.session && setupMode) {
        const {data: verified, error: invalid} = await client.auth.getUser();
        if (initial !== generation || source !== client) return;
        if (invalid || !verified.user) throw invalid || new Error("Link inválido");
        screen("password");
      } else screen("login");
    } catch {
      if (initial !== generation) return;
      screen("login", "Não foi possível validar o acesso. Se você abriu um convite, solicite um novo link; caso contrário, tente entrar novamente.");
    } finally {
      if (callback.has("access_token") || callback.has("refresh_token") || hasCallbackError) {
        window.history.replaceState(null, "", location.pathname + location.search);
      }
    }
  }
  // Read-only bridge for the embedded TO module. Always rechecks identity on
  // the issuing Auth backend; never exposes credentials, tokens or user data.
  async function verifiedBridgeIdentity() {
    if (!logged || !client) return null;
    const session = generation;
    try {
      const {data, error} = await client.auth.getUser();
      if (!logged || session !== generation || error || !data?.user?.id || !data.user.email_confirmed_at) return null;
      return {userId: String(data.user.id)};
    } catch {
      return null;
    }
  }
  return {start, screen, signOut, verifiedBridgeIdentity, syncConnectionStatus};
})();
