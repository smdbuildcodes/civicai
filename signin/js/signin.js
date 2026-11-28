(() => {
  const form = document.getElementById("signin");
  const message = document.getElementById("message");
  const submitButton = document.getElementById("submit");
  const googleButton = document.getElementById("google");
  const passwordInput = document.getElementById("password");
  const toggleButton = document.getElementById("toggle");
  const forgotButton = document.getElementById("forgot");

  const setMessage = (text, type = "info") => {
    message.textContent = text;
    message.dataset.type = type;
  };

  const url = window.CIVICAI_SUPABASE_URL;
  const key = window.CIVICAI_SUPABASE_ANON_KEY;
  const configured = url && key &&
    !url.includes("YOUR_SUPABASE") &&
    !key.includes("YOUR_SUPABASE");

  if (!window.supabase || !configured) {
    setMessage("Add your Supabase Project URL and publishable/anon key in js/supabase-config.js to enable sign in.", "warning");
  }

  const supabaseClient = (window.supabase && configured)
    ? window.supabase.createClient(url, key)
    : null;

  const callbackUrl = `${window.location.origin}${window.location.pathname}`;
  const dashboardUrl = window.CIVICAI_AUTH_REDIRECT_URL || "../civicai-dashboard/dashboard.html";

  toggleButton.addEventListener("click", () => {
    const show = passwordInput.type === "password";
    passwordInput.type = show ? "text" : "password";
    toggleButton.textContent = show ? "Hide" : "Show";
  });

  if (supabaseClient) {
    supabaseClient.auth.getSession().then(({ data, error }) => {
      if (error) return;
      if (data.session) {
        setMessage(`You're already signed in as ${data.session.user.email}.`, "success");
      }
    });

    supabaseClient.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) {
        setMessage("Sign in successful. Redirecting…", "success");
        window.location.assign(dashboardUrl);
      }
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setMessage("");

    const email = document.getElementById("email");
    const password = passwordInput;
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());

    document.getElementById("emailError").textContent = validEmail ? "" : "Please enter a valid email address.";
    document.getElementById("passwordError").textContent = password.value ? "" : "Please enter your password.";

    if (!validEmail || !password.value) return;

    if (!supabaseClient) {
      setMessage("Supabase is not configured. Update js/supabase-config.js first.", "warning");
      return;
    }

    submitButton.disabled = true;
    googleButton.disabled = true;
    submitButton.innerHTML = "Signing in…";

    try {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email.value.trim(),
        password: password.value
      });

      if (error) throw error;

      if (data.session) {
        setMessage("Sign in successful. Redirecting…", "success");
        window.location.assign(dashboardUrl);
      }
    } catch (error) {
      setMessage(error.message || "Unable to sign in. Please check your details and try again.", "error");
    } finally {
      submitButton.disabled = false;
      googleButton.disabled = false;
      submitButton.innerHTML = 'Sign in <span>→</span>';
    }
  });

  googleButton.addEventListener("click", async () => {
    if (!supabaseClient) {
      setMessage("Supabase is not configured. Update js/supabase-config.js first.", "warning");
      return;
    }

    googleButton.disabled = true;
    setMessage("Redirecting to Google…", "info");

    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl }
    });

    if (error) {
      setMessage(error.message || "Google sign-in could not start.", "error");
      googleButton.disabled = false;
    }
  });

  forgotButton.addEventListener("click", async () => {
    const email = document.getElementById("email").value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage("Enter your email address above first, then click Forgot password.", "warning");
      document.getElementById("email").focus();
      return;
    }

    if (!supabaseClient) {
      setMessage("Supabase is not configured. Update js/supabase-config.js first.", "warning");
      return;
    }

    forgotButton.disabled = true;
    setMessage("Sending password reset email…", "info");

    try {
      const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: `${callbackUrl}?mode=reset`
      });
      if (error) throw error;
      setMessage("If an account exists for this email, a password reset link has been sent.", "success");
    } catch (error) {
      setMessage(error.message || "Unable to send reset email. Please try again.", "error");
    } finally {
      forgotButton.disabled = false;
    }
  });
})();
