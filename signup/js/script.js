(() => {
  const form = document.getElementById("signup");
  const message = document.getElementById("message");
  const submitButton = document.getElementById("submit");
  const googleButton = document.getElementById("google");
  const passwordInput = document.getElementById("password");
  const toggleButton = document.getElementById("toggle");

  const setMessage = (text, type = "info") => {
    message.textContent = text;
    message.dataset.type = type;
  };

  const setBusy = (busy, button, busyText, normalText) => {
    button.disabled = busy;
    button.textContent = busy ? busyText : normalText;
  };

  const configUrl = window.CIVICAI_SUPABASE_URL;
  const configKey = window.CIVICAI_SUPABASE_ANON_KEY;
  const hasConfig = configUrl && configKey &&
    !configUrl.includes("YOUR_SUPABASE") &&
    !configKey.includes("YOUR_SUPABASE");

  if (!window.supabase || !hasConfig) {
    setMessage("Add your Supabase Project URL and publishable/anon key in js/supabase-config.js to enable signup.", "warning");
  }

  const client = (window.supabase && hasConfig)
    ? window.supabase.createClient(configUrl, configKey)
    : null;

  const redirectUrl = `${window.location.origin}${window.location.pathname}`;

  toggleButton.addEventListener("click", () => {
    passwordInput.type = passwordInput.type === "password" ? "text" : "password";
    toggleButton.textContent = passwordInput.type === "password" ? "Show" : "Hide";
  });

  // Show a useful message after returning from email confirmation or Google OAuth.
  if (new URLSearchParams(window.location.search).get("confirmed") === "1") {
    setMessage("Email confirmed. You can now sign in.", "success");
  }

  if (client) {
    client.auth.getSession().then(({ data, error }) => {
      if (error) return;
      if (data.session) {
        window.location.replace("../dashboard/dashboard.html");
      }
    });

    client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) {
        setMessage(`Signed in successfully as ${session.user.email}. Opening dashboard…`, "success");
        window.location.assign("../dashboard/dashboard.html");
      }
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setMessage("");

    const name = document.getElementById("name");
    const email = document.getElementById("email");
    const password = passwordInput;

    const errors = {
      name: name.value.trim().length < 2 ? "Please enter your full name." : "",
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Please enter a valid email address.",
      password: password.value.length < 8 ? "Password must be at least 8 characters." : ""
    };

    let valid = true;
    Object.entries(errors).forEach(([field, error]) => {
      document.getElementById(`${field}Error`).textContent = error;
      if (error) valid = false;
    });

    if (!valid) return;
    if (!client) {
      setMessage("Supabase is not configured yet. Add your project URL and key to js/supabase-config.js.", "warning");
      return;
    }

    setBusy(true, submitButton, "Creating account…", "Create account →");
    googleButton.disabled = true;

    try {
      const { data, error } = await client.auth.signUp({
        email: email.value.trim(),
        password: password.value,
        options: {
          data: { full_name: name.value.trim() },
          emailRedirectTo: `${redirectUrl}?confirmed=1`
        }
      });

      if (error) throw error;

      if (data.session) {
        setMessage("Your account has been created. Opening your dashboard…", "success");
        window.location.assign("../dashboard/index.html");
      } else {
        setMessage("Account created. Check your email and click the confirmation link before signing in.", "success");
        form.reset();
      }
    } catch (error) {
      setMessage(error.message || "We couldn't create your account. Please try again.", "error");
    } finally {
      setBusy(false, submitButton, "Creating account…", "Create account →");
      googleButton.disabled = false;
    }
  });

  googleButton.addEventListener("click", async () => {
    if (!client) {
      setMessage("Supabase is not configured yet. Add your project URL and key to js/supabase-config.js.", "warning");
      return;
    }

    googleButton.disabled = true;
    setMessage("Redirecting to Google…", "info");

    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectUrl }
    });

    if (error) {
      setMessage(error.message || "Google sign-in couldn't start. Please try again.", "error");
      googleButton.disabled = false;
    }
  });
})();
