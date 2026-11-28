(() => {
  const url = window.CIVICAI_SUPABASE_URL;
  const key = window.CIVICAI_SUPABASE_ANON_KEY;
  const configured = url && key && !url.includes("YOUR_SUPABASE") && !key.includes("YOUR_SUPABASE");
  if (!window.supabase || !configured) {
    document.body.innerHTML = `<main style="max-width:620px;margin:12vh auto;padding:28px;font:15px Arial;color:#17233b">
      <h2>Supabase is not configured</h2><p>Add your Project URL and publishable/anon key in <code>js/supabase-config.js</code>.</p></main>`;
    return;
  }
  const client = window.supabase.createClient(url, key);
  window.civicaiSupabase = client;
  const signin = "../signin/signin.html";
  const initials = value => (value || "U").trim().split(/\\s+/).slice(0,2).map(x => x[0]).join("").toUpperCase();

  async function protectAndLoad() {
    try {
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError || !sessionData.session) { window.location.replace(signin); return; }

      // getUser validates the identity with Supabase Auth.
      const { data, error } = await client.auth.getUser();
      if (error || !data.user) {
        await client.auth.signOut();
        window.location.replace(signin);
        return;
      }

      const user = data.user;
      const meta = user.user_metadata || {};
      const name = meta.full_name || meta.name || (user.email ? user.email.split("@")[0] : "Citizen");
      document.querySelectorAll(".user-name,.top-user-name,.welcome-name").forEach(el => el.textContent = name);
      document.querySelectorAll(".user-initials").forEach(el => el.textContent = initials(name));
      window.CIVICAI_CURRENT_USER = { id:user.id, email:user.email || "", fullName:name, metadata:meta };

      const signOut = async () => {
        if (!confirm("Sign out of CivicAI?")) return;
        const { error } = await client.auth.signOut();
        if (error) alert(error.message);
        else window.location.replace(signin);
      };
      [document.querySelector(".user"), document.querySelector(".top-right")].forEach(el => {
        if (el) { el.title = user.email || ""; el.style.cursor = "pointer"; el.addEventListener("click", signOut); }
      });
      client.auth.onAuthStateChange(event => {
        if (event === "SIGNED_OUT") window.location.replace(signin);
      });
    } catch (err) {
      console.error("CivicAI authentication check failed:", err);
      window.location.replace(signin);
    }
  }
  protectAndLoad();
})();
