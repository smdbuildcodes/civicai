// CivicAI static-site interactions (no framework required)
document.addEventListener("DOMContentLoaded", () => {
  // Mobile navigation
  const navButtons = [...document.querySelectorAll("button")].filter(b =>
    b.querySelector("svg") && (b.getAttribute("aria-label") || "").toLowerCase().match(/menu|navigation/)
  );
  navButtons.forEach(button => {
    button.addEventListener("click", () => {
      const nav = document.querySelector("header nav");
      if (!nav) return;
      nav.classList.toggle("mobile-open");
      button.setAttribute("aria-expanded", String(nav.classList.contains("mobile-open")));
    });
  });

  // FAQ accordion: original server-rendered markup contains the question headings.
  const answers = [
    "No. CivicAI is an independent citizen-first platform and is not affiliated with, endorsed by, or operated by any government body. Always use the official portal for final submission and confirmation.",
    "Your documents are used to provide the requested analysis. Avoid uploading information you do not need to share, and review the platform's privacy and security terms before submitting sensitive documents.",
    "AI checks provide guidance and confidence indicators, not a legal guarantee or an official decision. Verify important details with the relevant department or scheme authority.",
    "The interface is designed for Hindi and English voice-first navigation. Availability of other languages may expand over time.",
    "CivicAI is designed to help people discover government and private opportunities across locations. Eligibility and availability depend on each scheme's rules and geographic scope."
  ];
  document.querySelectorAll("#faq h3").forEach((heading, index) => {
    const button = heading.querySelector("button");
    const region = heading.parentElement.querySelector('[role="region"]');
    if (!button || !region) return;
    region.hidden = false;
    region.textContent = answers[index] || "Check the relevant scheme's official guidelines for the latest details.";
    region.style.display = "none";
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(open));
      heading.parentElement.setAttribute("data-state", open ? "open" : "closed");
      region.style.display = open ? "block" : "none";
      region.setAttribute("data-state", open ? "open" : "closed");
    });
  });

  // Smooth-scroll for in-page links and close mobile navigation after selection.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      document.querySelector("header nav")?.classList.remove("mobile-open");
    });
  });

  // Add a small accessible fallback for any theme toggle rendered in the header.
  const themeButton = [...document.querySelectorAll("button")].find(b =>
    /theme|dark mode|light mode/i.test((b.getAttribute("aria-label") || "") + " " + b.textContent)
  );
  themeButton?.addEventListener("click", () => {
    document.documentElement.classList.toggle("dark");
  });
});
