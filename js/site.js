(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var header = document.querySelector(".site-top");

  var subToggle = nav ? nav.querySelector(".sub-toggle") : null;
  var subItem = nav ? nav.querySelector(".has-sub") : null;
  var mobileQuery = window.matchMedia("(max-width: 860px)");

  function placeReveal() {
    if (!toggle || !nav) {
      return;
    }
    var rect = toggle.getBoundingClientRect();
    var bar = document.querySelector(".site-header");
    var below = bar ? bar.getBoundingClientRect().bottom : rect.bottom;
    nav.style.setProperty("--menu-x", (rect.left + rect.width / 2) + "px");
    nav.style.setProperty("--menu-y", (rect.top + rect.height / 2) + "px");
    nav.style.setProperty("--menu-pad", (below + 20) + "px");
  }

  function syncSubFocus() {
    if (!subItem) {
      return;
    }
    var expanded = subItem.classList.contains("is-expanded");
    var links = subItem.querySelectorAll(".sub a");
    links.forEach(function (link) {
      if (mobileQuery.matches && !expanded) {
        link.setAttribute("tabindex", "-1");
      } else {
        link.removeAttribute("tabindex");
      }
    });
  }

  function setSubOpen(open) {
    if (!subToggle || !subItem) {
      return;
    }
    subItem.classList.toggle("is-expanded", open);
    subToggle.setAttribute("aria-expanded", open ? "true" : "false");
    subToggle.setAttribute("aria-label", open ? "Hide sectors" : "Show sectors");
    syncSubFocus();
  }

  function menuItems() {
    var items = [toggle];
    nav.querySelectorAll("a, button").forEach(function (el) {
      if (el.getAttribute("tabindex") === "-1") {
        return;
      }
      items.push(el);
    });
    return items;
  }

  function setOpen(open, returnFocus) {
    if (!toggle || !nav) {
      return;
    }
    if (open) {
      placeReveal();
    }
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menu-open", open);
    if (!open) {
      setSubOpen(false);
    }
    if (open) {
      var first = nav.querySelector(".nav-list > li > a, .sub-row > a");
      if (first) {
        first.focus();
      }
    } else if (returnFocus) {
      toggle.focus();
    }
  }

  if (toggle && nav) {
    syncSubFocus();
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!open, false);
    });
    if (subToggle) {
      subToggle.addEventListener("click", function () {
        var open = subToggle.getAttribute("aria-expanded") === "true";
        setSubOpen(!open);
      });
    }
    document.addEventListener("keydown", function (event) {
      var menuOpen = toggle.getAttribute("aria-expanded") === "true";
      if (!menuOpen || !mobileQuery.matches) {
        return;
      }
      if (event.key === "Escape") {
        setOpen(false, true);
        return;
      }
      if (event.key !== "Tab") {
        return;
      }
      var items = menuItems();
      if (!items.length) {
        return;
      }
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    nav.addEventListener("click", function (event) {
      var link = event.target.closest("a");
      if (link && mobileQuery.matches) {
        setOpen(false, false);
      }
    });
    window.addEventListener("resize", syncSubFocus);
  }

  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nodes = document.querySelectorAll(".section, .page-intro, .cta, .card, .plan, .qa, .steps > li");
  if (!reduce && "IntersectionObserver" in window && nodes.length) {
    var groups = new Map();
    nodes.forEach(function (el) {
      var parent = el.parentElement;
      if (!groups.has(parent)) {
        groups.set(parent, 0);
      }
      var index = groups.get(parent);
      groups.set(parent, index + 1);
      el.style.transitionDelay = (index * 70) + "ms";
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        el.classList.add("is-in");
      }
      el.classList.add("reveal");
    });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    nodes.forEach(function (el) {
      if (!el.classList.contains("is-in")) {
        observer.observe(el);
      }
    });
    document.documentElement.classList.add("reveal-on");
  }

  var form = document.getElementById("demo-form");
  if (!form) {
    return;
  }

  var summary = document.getElementById("error-summary");
  var summaryList = document.getElementById("error-summary-list");
  var status = document.getElementById("form-status");

  function setFieldError(id, message) {
    var input = document.getElementById(id);
    var error = document.getElementById(id + "-error");
    if (!input || !error) {
      return;
    }
    if (message) {
      error.textContent = message;
      error.hidden = false;
      input.setAttribute("aria-invalid", "true");
    } else {
      error.textContent = "";
      error.hidden = true;
      input.removeAttribute("aria-invalid");
    }
  }

  function emailOk(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var errors = [];

    function requireField(id, message) {
      var input = document.getElementById(id);
      var value = input.value.trim();
      if (!value) {
        setFieldError(id, message);
        errors.push({ id: id, message: message });
        return "";
      }
      setFieldError(id, "");
      return value;
    }

    requireField("name", "Enter your name.");
    requireField("business", "Enter your business name.");

    var sector = document.getElementById("sector");
    if (!sector.value) {
      setFieldError("sector", "Choose a sector.");
      errors.push({ id: "sector", message: "Choose a sector." });
    } else {
      setFieldError("sector", "");
    }

    var email = requireField("email", "Enter an email address.");
    if (email && !emailOk(email)) {
      var emailMessage = "Enter an email address like name@example.com.";
      setFieldError("email", emailMessage);
      errors.push({ id: "email", message: emailMessage });
    }

    var phoneInput = document.getElementById("phone");
    var phone = phoneInput.value.trim();
    if (phone && !/^[0-9+().\s-]{6,40}$/.test(phone)) {
      var phoneMessage = "Check the phone number. Use digits and spaces, and a plus sign if you need one.";
      setFieldError("phone", phoneMessage);
      errors.push({ id: "phone", message: phoneMessage });
    } else {
      setFieldError("phone", "");
    }

    if (errors.length) {
      status.hidden = true;
      summary.hidden = false;
      summaryList.replaceChildren();
      errors.forEach(function (item) {
        var li = document.createElement("li");
        var link = document.createElement("a");
        link.href = "#" + item.id;
        link.textContent = item.message;
        li.appendChild(link);
        summaryList.appendChild(li);
      });
      summary.focus();
      return;
    }

    summary.hidden = true;
    status.hidden = false;
    status.focus();
  });
})();
