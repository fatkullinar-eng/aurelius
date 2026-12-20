/* ============================================================
   AURELIUS — Private Trading Club
   Вся логика страницы. Контакты меняются в блоке КОНТАКТЫ ниже.
   ============================================================ */

"use strict";

/* ------------------------------------------------------------
   1. КОНТАКТЫ
   Поменяйте значения — они подставятся во все кнопки и ссылки.
   ------------------------------------------------------------ */

const КОНТАКТЫ = {
  telegram: "https://t.me/",           // ← ссылка на ваш Telegram
  email: "hello@example.com",          // ← ваш e-mail
};

/* ------------------------------------------------------------
   2. Подстановка контактов
   ------------------------------------------------------------ */

document.querySelectorAll('[data-link="telegram"]').forEach(function (el) {
  if (КОНТАКТЫ.telegram && КОНТАКТЫ.telegram !== "https://t.me/") {
    const fallback = el.parentElement.querySelector("[data-fallback]");
    if (fallback) fallback.hidden = true;
    el.setAttribute("href", КОНТАКТЫ.telegram);
  } else {
    el.hidden = true;
  }
});

document.querySelectorAll('[data-link="email"]').forEach(function (el) {
  if (КОНТАКТЫ.email && КОНТАКТЫ.email !== "hello@example.com") {
    el.setAttribute("href", "mailto:" + КОНТАКТЫ.email);
    if (el.closest(".legal")) el.textContent = КОНТАКТЫ.email;
  } else if (el.closest(".legal")) {
    el.removeAttribute("href");
    el.textContent = "[укажите адрес электронной почты]";
  } else {
    el.hidden = true;
  }
});

/* ------------------------------------------------------------
   3. Шапка: фон при прокрутке
   ------------------------------------------------------------ */

const header = document.getElementById("header");

function updateHeader() {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 24);
}

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

/* ------------------------------------------------------------
   4. Мобильное меню
   ------------------------------------------------------------ */

const burger = document.getElementById("burger");
const mobileMenu = document.getElementById("mobileMenu");

function closeMenu() {
  if (!burger || !mobileMenu) return;
  burger.classList.remove("is-open");
  burger.setAttribute("aria-expanded", "false");
  burger.setAttribute("aria-label", "Открыть меню");
  mobileMenu.classList.remove("is-open");
  mobileMenu.setAttribute("aria-hidden", "true");
  if (!document.querySelector(".modal.is-open")) document.body.classList.remove("is-locked");
}

function openMenu() {
  if (!burger || !mobileMenu) return;
  burger.classList.add("is-open");
  burger.setAttribute("aria-expanded", "true");
  burger.setAttribute("aria-label", "Закрыть меню");
  mobileMenu.classList.add("is-open");
  mobileMenu.setAttribute("aria-hidden", "false");
  document.body.classList.add("is-locked");
}

if (burger && mobileMenu) {
  burger.addEventListener("click", function () {
    if (mobileMenu.classList.contains("is-open")) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  mobileMenu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && mobileMenu.classList.contains("is-open")) {
      closeMenu();
      burger.focus();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 980) closeMenu();
  });
}

/* ------------------------------------------------------------
   5. FAQ: раскрывающиеся вопросы
   ------------------------------------------------------------ */

const faqItems = document.querySelectorAll(".faq__item");

faqItems.forEach(function (item) {
  const button = item.querySelector(".faq__button");
  if (!button) return;

  button.addEventListener("click", function () {
    const isOpen = item.classList.contains("is-open");

    faqItems.forEach(function (other) {
      other.classList.remove("is-open");
      const otherButton = other.querySelector(".faq__button");
      if (otherButton) otherButton.setAttribute("aria-expanded", "false");
    });

    if (!isOpen) {
      item.classList.add("is-open");
      button.setAttribute("aria-expanded", "true");
    }
  });
});

/* ------------------------------------------------------------
   6. Подсветка активного пункта меню
   ------------------------------------------------------------ */

const navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
const navSections = Array.prototype.slice.call(
  document.querySelectorAll("#club, #principles, #desk, #record, #circle, #faq")
);

if ("IntersectionObserver" in window && navLinks.length && navSections.length) {
  const navObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        navLinks.forEach(function (link) {
          link.classList.remove("is-active");
        });

        navLinks.forEach(function (link) {
          if (link.getAttribute("href") === "#" + entry.target.id) {
            link.classList.add("is-active");
          }
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  navSections.forEach(function (section) {
    navObserver.observe(section);
  });
}

/* ------------------------------------------------------------
   7. Кнопка «наверх»
   ------------------------------------------------------------ */

const toTop = document.getElementById("toTop");

if (toTop) {
  function updateToTop() {
    toTop.classList.toggle("is-visible", window.scrollY > 700);
  }

  window.addEventListener("scroll", updateToTop, { passive: true });
  updateToTop();

  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "auto" });
  });
}

/* ------------------------------------------------------------
   8. Актуальный год в подвале
   ------------------------------------------------------------ */

const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

/* ------------------------------------------------------------
   9. Модальное окно заявки и отправка через Web3Forms
   Ключ доступа лежит в скрытом поле access_key в index.html.
   ------------------------------------------------------------ */

const accessModal = document.getElementById("accessModal");
const accessForm = document.getElementById("accessForm");
const accessSuccess = document.getElementById("accessSuccess");
const accessStatus = document.getElementById("accessStatus");
const accessProduct = document.getElementById("accessProduct");

if (accessModal && accessForm) {
  let lastFormTrigger = null;

  function setFormStatus(message, type) {
    if (!accessStatus) return;
    accessStatus.textContent = message;
    accessStatus.className = "access-form__status" + (type ? " is-" + type : "");
  }

  function openAccessModal(product) {
    if (mobileMenu && mobileMenu.classList.contains("is-open")) {
      closeMenu();
    }

    document.getElementById("accessModalTitle").textContent = product || "Запросить доступ";
    accessModal.querySelector(".modal__lead").hidden = false;
    accessForm.hidden = false;
    accessForm.reset();
    if (accessSuccess) accessSuccess.hidden = true;
    if (accessProduct) accessProduct.value = product || "";
    setFormStatus("", "");

    accessModal.classList.add("is-open");
    accessModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");

    window.setTimeout(function () {
      const nameInput = document.getElementById("accessName");
      if (nameInput && accessModal.classList.contains("is-open")) nameInput.focus();
    }, 80);
  }

  function closeAccessModal() {
    accessModal.classList.remove("is-open");
    accessModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");

    if (lastFormTrigger && typeof lastFormTrigger.focus === "function") {
      lastFormTrigger.focus();
    }
  }

  document.querySelectorAll("[data-open-form]").forEach(function (trigger) {
    trigger.addEventListener("click", function (event) {
      event.preventDefault();
      lastFormTrigger = mobileMenu?.contains(trigger) ? burger : trigger;

      let product = trigger.getAttribute("data-product") || "";

      if (!product) {
        const productCard = trigger.closest(".product");
        if (productCard) {
          const productName = productCard.querySelector(".product__name");
          if (productName) product = productName.textContent.trim();
        }
      }

      openAccessModal(product);
    });
  });

  accessModal.querySelectorAll("[data-modal-close]").forEach(function (closer) {
    closer.addEventListener("click", closeAccessModal);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && accessModal.classList.contains("is-open")) {
      closeAccessModal();
    }
  });

  accessModal.addEventListener("keydown", function (event) {
    if (event.key !== "Tab") return;

    const focusable = Array.prototype.filter.call(
      accessModal.querySelectorAll(
        'a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled])'
      ),
      function (element) {
        return element.offsetParent !== null;
      }
    );

    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  accessForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!accessForm.checkValidity()) {
      accessForm.reportValidity();
      return;
    }

    const keyField = accessForm.querySelector('input[name="access_key"]');
    if (!keyField || !keyField.value.trim() || keyField.value.indexOf("ВАШ_КЛЮЧ") !== -1) {
      setFormStatus("Форма ещё не подключена: добавьте ключ Web3Forms в index.html.", "error");
      return;
    }

    const submitButton = accessForm.querySelector('button[type="submit"]');
    const originalButton = submitButton ? submitButton.innerHTML : "";

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Отправляем...";
    }
    setFormStatus("", "");

    try {
      const response = await fetch(accessForm.action, {
        method: "POST",
        body: new FormData(accessForm),
        headers: { Accept: "application/json" },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Ошибка отправки");
      }

      accessForm.hidden = true;
      accessModal.querySelector(".modal__lead").hidden = true;
      if (accessSuccess) {
        accessSuccess.hidden = false;
        accessSuccess.querySelector("button").focus();
      }
      accessModal.querySelector(".modal__dialog").scrollTop = 0;
    } catch (error) {
      setFormStatus(
        "Не получилось отправить заявку. Проверьте подключение и повторите попытку.",
        "error"
      );
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = originalButton;
      }
    }
  });
}
