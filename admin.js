(() => {
  const SUPABASE_URL = "https://uqplkhfrghqqsvwfeoxi.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Xs0w0YIqzfcius1Bl2W3uA_Kf7OhErj";
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

  const $ = (id) => document.getElementById(id);
  const loginView = $("login-view");
  const dashboardView = $("dashboard-view");
  let currentAdmin = null;

  function message(id, text, success = false) {
    const el = $(id);
    el.textContent = text || "";
    el.classList.toggle("success", success);
  }

  function showLogin() {
    loginView.classList.remove("hidden");
    dashboardView.classList.add("hidden");
  }

  function showDashboard() {
    loginView.classList.add("hidden");
    dashboardView.classList.remove("hidden");
    $("admin-label").textContent = currentAdmin?.username || currentAdmin?.email || "";
  }

  async function verifyAdmin(user) {
    const { data, error } = await client
      .from("admin_users")
      .select("user_id, username, role")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw error;
    if (!data || data.role !== "admin") {
      await client.auth.signOut();
      throw new Error("This account is not authorized as an administrator.");
    }
    currentAdmin = { ...data, email: user.email };
    showDashboard();
    await loadContent();
  }

  async function loadContent() {
    $("content-rows").innerHTML = '<tr><td colspan="3">Loading…</td></tr>';
    const { data, error } = await client
      .from("site_content")
      .select("id, content_key, content_value, updated_at")
      .order("content_key", { ascending: true });
    if (error) {
      $("content-rows").innerHTML = '<tr><td colspan="3">Could not load content. Check the site_content RLS policy.</td></tr>';
      message("content-message", error.message);
      return;
    }
    $("content-count").textContent = data.length;
    if (!data.length) {
      $("content-rows").innerHTML = '<tr><td colspan="3">No content records found.</td></tr>';
      return;
    }
    $("content-rows").innerHTML = "";
    data.forEach((item) => {
      const tr = document.createElement("tr");
      const key = document.createElement("td");
      key.textContent = item.content_key;
      const preview = document.createElement("td");
      preview.className = "preview";
      preview.textContent = JSON.stringify(item.content_value);
      const action = document.createElement("td");
      const button = document.createElement("button");
      button.className = "edit-button";
      button.type = "button";
      button.textContent = "Edit";
      button.addEventListener("click", () => {
        $("content-id").value = item.id;
        $("content-key").value = item.content_key;
        $("content-value").value = JSON.stringify(item.content_value, null, 2);
        $("content-form").scrollIntoView({ behavior: "smooth", block: "center" });
      });
      action.append(button);
      tr.append(key, preview, action);
      $("content-rows").append(tr);
    });
  }

  $("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    message("login-message", "Signing in…");
    const email = $("email").value.trim();
    const password = $("password").value;
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) {
      message("login-message", error.message);
      return;
    }
    try {
      await verifyAdmin(data.user);
      message("login-message", "");
    } catch (err) {
      message("login-message", err.message || "Admin verification failed.");
    }
  });

  $("logout-button").addEventListener("click", async () => {
    await client.auth.signOut();
    currentAdmin = null;
    showLogin();
  });

  $("refresh-button").addEventListener("click", loadContent);
  $("clear-button").addEventListener("click", () => {
    $("content-id").value = "";
    $("content-form").reset();
    message("content-message", "");
  });

  $("content-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    message("content-message", "Saving…");
    let value;
    try {
      value = JSON.parse($("content-value").value);
    } catch {
      message("content-message", "Content value must be valid JSON.");
      return;
    }
    const id = $("content-id").value;
    const content = {
      content_key: $("content-key").value.trim(),
      content_value: value,
      updated_at: new Date().toISOString()
    };
    if (!content.content_key) {
      message("content-message", "Content key is required.");
      return;
    }
    let result;
    if (id) {
      result = await client.from("site_content").update(content).eq("id", id);
    } else {
      result = await client.from("site_content").insert(content);
    }
    if (result.error) {
      message("content-message", result.error.message);
      return;
    }
    message("content-message", "Content saved successfully.", true);
    $("content-id").value = "";
    $("content-form").reset();
    await loadContent();
  });

  client.auth.getSession().then(async ({ data, error }) => {
    if (error || !data.session) {
      showLogin();
      return;
    }
    try {
      await verifyAdmin(data.session.user);
    } catch (err) {
      showLogin();
      message("login-message", err.message || "Please sign in again.");
    }
  });

  client.auth.onAuthStateChange((_event, session) => {
    if (!session) {
      currentAdmin = null;
      showLogin();
    }
  });
})();
