document.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector(".na");
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.querySelector(".nav-links");
  const navLinks = document.querySelectorAll(".nav-links a[data-section]");
  const sections = document.querySelectorAll("main section[id]");
  const toastEl = document.getElementById("toast");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("visible");
    }, 2800);
  }

  // Navbar scrolled state
  const updateNavScroll = () => {
    if (!nav) return;
    nav.classList.toggle("scrolled", window.scrollY >= 60);
  };
  updateNavScroll();
  window.addEventListener("scroll", updateNavScroll, { passive: true });

  // Mobile menu toggle
  if (navToggle && navMenu) {
    const closeMenu = () => {
      navMenu.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    };

    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navMenu.classList.toggle("open", !expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  // Active nav highlight & reveal on scroll
  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.section === sectionId);
    });
  };

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -45% 0px" }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));

    const revealItems = document.querySelectorAll(".reveal");
    if (prefersReducedMotion) {
      revealItems.forEach((el) => el.classList.add("in-view"));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealItems.forEach((el) => revealObserver.observe(el));
    }
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in-view"));
  }

  // Interactive 3D perspective shelf tilt on hover
  const shelfContainer = document.querySelector(".shelcontain");
  const shelf = document.getElementById("tech-shelf");
  if (shelfContainer && shelf && !prefersReducedMotion) {
    shelfContainer.addEventListener("pointermove", (event) => {
      if (window.innerWidth <= 720) return;
      const rect = shelfContainer.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / rect.width - 0.5;
      const relY = (event.clientY - rect.top) / rect.height - 0.5;
      const rotateY = -24 + relX * 18;
      const rotateX = 10 - relY * 14;
      shelf.style.transform = `rotateY(${rotateY.toFixed(2)}deg) rotateX(${rotateX.toFixed(2)}deg)`;
    });

    shelfContainer.addEventListener("pointerleave", () => {
      shelf.style.transform = "";
    });
  }

  // Works category filter
  const filterButtons = document.querySelectorAll(".filter-btn");
  const workCards = document.querySelectorAll(".work-card");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle("active", isCurrent);
        b.setAttribute("aria-selected", String(isCurrent));
      });

      workCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });

  // Copy email button
  const copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "nandhumv145@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = "Copied!";
        showToast(`Copied ${email} to clipboard`);
        setTimeout(() => {
          copyBtn.textContent = "Copy";
        }, 2000);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  }

  // Helpful notice for social links awaiting custom profile URLs
  document.querySelectorAll("a[data-social]").forEach((link) => {
    link.addEventListener("click", () => {
      const name = link.dataset.social;
      showToast(`Use the quick note form below or email to connect on ${name}.`);
    });
  });

  // Contact form -> opens prefilled mailto draft
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("sender-name")?.value.trim() || "";
      const email = document.getElementById("sender-email")?.value.trim() || "";
      const message = document.getElementById("sender-message")?.value.trim() || "";

      if (!name || !email || !message) {
        if (formStatus) formStatus.textContent = "Please fill in all fields before sending.";
        return;
      }

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Hi Nandhu,\n\n${message}\n\nBest,\n${name} (${email})`);
      window.location.href = `mailto:nandhumv145@gmail.com?subject=${subject}&body=${body}`;

      if (formStatus) {
        formStatus.textContent = "Opening your email client with the message draft...";
      }
      showToast("Email draft ready!");
      contactForm.reset();
    });
  }
});
