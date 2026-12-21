
/* =========================================================
   IM STUDIO — JAVASCRIPT PARTAGÉ
   Menu mobile, progression, animations et formulaire
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  const navbar = document.getElementById("navbar");
  const burger = document.getElementById("burger");
  const navLinks = document.getElementById("nav-links");
  const progressBar = document.querySelector(".reading-progress");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Bandeau de consentement cookies */
  const cookieBanner = document.getElementById("cookie-banner");
  const cookieAccept = document.getElementById("cookie-accept");
  const cookieDecline = document.getElementById("cookie-decline");

  if (cookieBanner && !localStorage.getItem("imstudio_cookie_notice")) {
    cookieBanner.hidden = false;
  }

  function dismissCookieBanner(choice) {
    localStorage.setItem("imstudio_cookie_notice", choice);
    if (cookieBanner) cookieBanner.hidden = true;
  }

  if (cookieAccept) {
    cookieAccept.addEventListener("click", function () {
      dismissCookieBanner("accepted");
    });
  }

  if (cookieDecline) {
    cookieDecline.addEventListener("click", function () {
      dismissCookieBanner("dismissed");
    });
  }

  /* Effet glass renforcé après le début du défilement */
  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;

    if (navbar) navbar.classList.toggle("scrolled", scrollTop > 20);

    if (progressBar) {
      const progress = scrollable > 0 ? (scrollTop / scrollable) * 100 : 0;
      progressBar.style.width = progress + "%";
    }
  }

  updateScrollUI();
  window.addEventListener("scroll", updateScrollUI, { passive: true });

  /* Ouverture et fermeture du menu burger */
  function closeMenu() {
    if (!burger || !navLinks) return;

    navLinks.classList.remove("open");
    burger.classList.remove("active");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Ouvrir le menu");
  }

  if (burger && navLinks) {
    burger.addEventListener("click", function () {
      const isOpen = navLinks.classList.toggle("open");

      burger.classList.toggle("active", isOpen);
      burger.setAttribute("aria-expanded", String(isOpen));
      burger.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (event) {
      if (!navLinks.contains(event.target) && !burger.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMenu();
        burger.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 720) closeMenu();
    });
  }

  /* =========================================================
     TILT 3D ET REFLET LUMINEUX
     Cartes existantes : Création digitale et Assemblage personnalisé
     ========================================================= */

  const universeCards = document.querySelectorAll(".universe-card");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const compactScreen = window.matchMedia("(max-width: 720px)");

  if (!reduceMotion && finePointer.matches && !compactScreen.matches) {
    universeCards.forEach(function (card) {
      let bounds = null;
      let frameRequested = false;
      let latestX = 0;
      let latestY = 0;

      function updateCardPointer() {
        frameRequested = false;

        if (!bounds) bounds = card.getBoundingClientRect();

        const localX = Math.max(0, Math.min(1, (latestX - bounds.left) / bounds.width));
        const localY = Math.max(0, Math.min(1, (latestY - bounds.top) / bounds.height));

        const tiltX = (localY - 0.5) * -9;
        const tiltY = (localX - 0.5) * 7;

        card.style.setProperty("--pointer-x", (localX * 100).toFixed(2) + "%");
        card.style.setProperty("--pointer-y", (localY * 100).toFixed(2) + "%");
        card.style.setProperty("--tilt-x", tiltX.toFixed(2) + "deg");
        card.style.setProperty("--tilt-y", tiltY.toFixed(2) + "deg");

        card.classList.add("is-tilting");
      }

      card.addEventListener("pointerenter", function (event) {
        if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;

        bounds = card.getBoundingClientRect();
      }, { passive: true });

      card.addEventListener("pointermove", function (event) {
        if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;

        latestX = event.clientX;
        latestY = event.clientY;

        if (!frameRequested) {
          frameRequested = true;
          window.requestAnimationFrame(updateCardPointer);
        }
      }, { passive: true });

      function resetCardPointer() {
        bounds = null;

        card.classList.remove("is-tilting");

        card.style.setProperty("--pointer-x", "50%");
        card.style.setProperty("--pointer-y", "50%");
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      }

      card.addEventListener("pointerleave", resetCardPointer, { passive: true });
      card.addEventListener("pointercancel", resetCardPointer, { passive: true });

      /* Animation courte lors de la pression */
      card.addEventListener("pointerdown", function () {
        card.classList.add("is-pressed");
      }, { passive: true });

      ["pointerup", "pointercancel", "pointerleave"].forEach(function (eventName) {
        card.addEventListener(eventName, function () {
          card.classList.remove("is-pressed");
        }, { passive: true });
      });

      /* Feedback visuel au focus clavier */
      card.addEventListener("focusin", function () {
        card.style.setProperty("--pointer-x", "50%");
        card.style.setProperty("--pointer-y", "35%");
      });

      card.addEventListener("focusout", function () {
        if (!card.contains(document.activeElement)) {
          resetCardPointer();
        }
      });
    });
  }

  /* =========================================================
     ANIMATIONS D'APPARITION AU SCROLL
     ========================================================= */

  const revealItems = document.querySelectorAll(".reveal");

  const staggerGroups = [
    ".offer-grid",
    ".process-grid",
    ".build-steps",
    ".config-grid",
    ".portfolio-list"
  ];

  staggerGroups.forEach(function (selector) {
    document.querySelectorAll(selector).forEach(function (group) {
      const cards = group.querySelectorAll(":scope > .reveal");

      cards.forEach(function (card, index) {
        if (
          !card.classList.contains("reveal-delay-1") &&
          !card.classList.contains("reveal-delay-2")
        ) {
          card.style.setProperty(
            "--reveal-delay",
            Math.min(index * 115, 345) + "ms"
          );
        }
      });
    });
  });

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    const observer = new IntersectionObserver(function (entries, currentObserver) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.14,
      rootMargin: "0px 0px -55px 0px"
    });

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* =========================================================
     FOND TOPOGRAPHIQUE — décalage fluide des lignes au scroll
     (pc-gaming.html, section #configurations)
     ========================================================= */

  const topoSection = document.querySelector(".config-section");
  const topoLayers = topoSection ? topoSection.querySelectorAll(".topo-layer") : [];

  if (topoSection && topoLayers.length && !reduceMotion) {
    let topoTicking = false;
    let currentProgress = 0.5;
    let targetProgress = 0.5;
    let topoAnimating = false;

    function computeTopoTarget() {
      const rect = topoSection.getBoundingClientRect();
      const viewport = window.innerHeight || document.documentElement.clientHeight;
      const raw = (viewport - rect.top) / (viewport + rect.height);
      targetProgress = Math.max(0, Math.min(1, raw));
    }

    function paintTopo() {
      /* Interpolation douce vers la cible pour un mouvement fluide */
      currentProgress += (targetProgress - currentProgress) * 0.12;

      topoLayers.forEach(function (layer) {
        const speed = parseFloat(layer.getAttribute("data-topo-speed")) || 0;
        const offset = (currentProgress - 0.5) * speed;
        const x = offset * 0.6;
        const y = offset;
        const rotate = offset * 0.035;
        layer.style.transform =
          "translate(" + x.toFixed(2) + "px," + y.toFixed(2) + "px) rotate(" + rotate.toFixed(3) + "deg)";
      });

      if (Math.abs(targetProgress - currentProgress) > 0.0008) {
        window.requestAnimationFrame(paintTopo);
      } else {
        topoAnimating = false;
      }
    }

    function startTopo() {
      topoTicking = false;
      computeTopoTarget();

      if (!topoAnimating) {
        topoAnimating = true;
        window.requestAnimationFrame(paintTopo);
      }
    }

    function requestTopoUpdate() {
      if (!topoTicking) {
        topoTicking = true;
        window.requestAnimationFrame(startTopo);
      }
    }

    window.addEventListener("scroll", requestTopoUpdate, { passive: true });
    window.addEventListener("resize", requestTopoUpdate, { passive: true });

    computeTopoTarget();
    currentProgress = targetProgress;
    requestTopoUpdate();
  }

  /* =========================================================
     PRÉREMPLISSAGE DU FORMULAIRE DE CONTACT
     ========================================================= */

  const projectSelect = document.getElementById("projet");

  if (projectSelect) {
    const projectKey = new URLSearchParams(window.location.search).get("projet");

    const projectValues = {
      "site-vitrine": "Site Vitrine",
      "site-sur-mesure": "Site Sur-Mesure",
      "refonte": "Refonte & Optimisation",
      "pc-essential": "PC Essential",
      "pc-performance": "PC Performance",
      "pc-advanced": "PC Advanced"
    };

    if (projectKey && projectValues[projectKey]) {
      projectSelect.value = projectValues[projectKey];

      projectSelect.dispatchEvent(
        new Event("change", { bubbles: true })
      );
    }
  }

  /* =========================================================
     FORMULAIRE DE CONTACT — FORMSPREE
     ========================================================= */

  const form = document.getElementById("contact-form");

  if (!form) return;

  const successMessage = document.getElementById("form-success");
  const formspreeUrl = "https://formspree.io/f/xvkraawp";

  function setError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const error = document.getElementById("erreur-" + fieldId);

    if (!field || !error) return;

    error.textContent = message;

    const formGroup = field.closest(".form-group");

    if (formGroup) {
      formGroup.classList.toggle("invalid", Boolean(message));
    }

    field.setAttribute("aria-invalid", message ? "true" : "false");
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (successMessage) {
      successMessage.textContent = "";
      successMessage.classList.remove("is-error");
    }

    const nom = document.getElementById("nom").value.trim();
    const email = document.getElementById("email").value.trim();
    const projet = document.getElementById("projet").value;
    const message = document.getElementById("message").value.trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let valid = true;

    if (nom.length < 2) {
      setError("nom", "Merci d'indiquer votre nom.");
      valid = false;
    } else {
      setError("nom", "");
    }

    if (!emailPattern.test(email)) {
      setError("email", "Merci d'indiquer une adresse e-mail valide.");
      valid = false;
    } else {
      setError("email", "");
    }

    if (!projet) {
      setError("projet", "Merci de choisir un type de projet.");
      valid = false;
    } else {
      setError("projet", "");
    }

    if (message.length < 10) {
      setError("message", "Votre message doit contenir au moins 10 caractères.");
      valid = false;
    } else {
      setError("message", "");
    }

    if (!valid) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');

      if (firstInvalid) {
        firstInvalid.focus();
      }

      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');

    if (!submitButton) return;

    const originalText = submitButton.innerHTML;

    submitButton.disabled = true;
    submitButton.textContent = "Envoi en cours…";

    try {
      const response = await fetch(formspreeUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          nom: nom,
          email: email,
          projet: projet,
          message: message
        })
      });

      if (!response.ok) {
        throw new Error("Formspree a refusé l'envoi.");
      }

      if (successMessage) {
        successMessage.textContent =
          "Merci " + nom +
          " ! Votre message a bien été envoyé. Je vous répondrai rapidement.";
      }

      form.reset();

      ["nom", "email", "projet", "message"].forEach(function (id) {
        setError(id, "");
      });

    } catch (error) {
      if (successMessage) {
        successMessage.classList.add("is-error");
        successMessage.textContent =
          "L'envoi n'a pas abouti. Réessayez ou contactez-moi directement par e-mail.";
      }

    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = originalText;
    }
  });
});
