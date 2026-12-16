console.log("✅ app.js cargado");

const chatBox = document.getElementById("chatBox");
const closeChat = document.getElementById("closeChat");
const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const sendChat = document.getElementById("sendChat");

// Botones que pueden abrir el chat
const desktopButton = document.querySelector(".hero-text button");
const mobileButton = document.getElementById("mobileOpenChat");
const mobileBigButton = document.querySelector(".mobile-btn");

function openChat() {
    console.log("✅ Abriendo chat");
    chatBox.classList.remove("hidden");

    // En computadoras enfocamos el campo de inmediato. En teléfonos, hacerlo
    // abre el teclado y provoca que Safari acerque la página automáticamente.
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        chatInput.focus();
    }
}

if (desktopButton) {
    desktopButton.addEventListener("click", openChat);
}

if (mobileButton) {
    mobileButton.addEventListener("click", openChat);
}

if (mobileBigButton) {
    mobileBigButton.addEventListener("click", openChat);
}

if (closeChat) {
    closeChat.addEventListener("click", () => {
        chatInput.blur();
        chatBox.classList.add("hidden");
    });
}

function addMessage(text, type) {
    const message = document.createElement("div");
    message.className = type === "user" ? "user-message" : "bot-message";

    if (type === "bot") {
        for (const part of text.split(/(https?:\/\/[^\s<>"]+)/g)) {
            if (!/^https?:\/\//.test(part)) {
                message.append(part);
                continue;
            }
            const link = document.createElement("a");
            link.href = part;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = link.hostname === "wa.me" ? "Escribir por WhatsApp" : part;
            message.append(link);
        }
    } else {
        message.textContent = text;
    }

    chatMessages.appendChild(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendQuestion() {
    const question = chatInput.value.trim();

    if (!question) return;

    addMessage(question, "user");
    chatInput.value = "";

    const loadingMessage = document.createElement("div");
    loadingMessage.className = "bot-message";
    loadingMessage.textContent = "Estoy buscando información...";
    chatMessages.appendChild(loadingMessage);

    try {
        const response = await fetch((["localhost", "127.0.0.1"].includes(location.hostname) ? "http://" + location.hostname + ":5178" : "https://perfiles-la-casa-del-herrero-backend.onrender.com") + "/preguntar", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: question
            })
        });

        if (!response.ok) throw new Error("Consulta no disponible");
        const data = await response.json();
        if (typeof data.answer !== "string") throw new Error("Respuesta no disponible");

        loadingMessage.remove();
        addMessage(data.answer, "bot");

    } catch (error) {
        console.error("❌ Error en fetch:", error);

        loadingMessage.remove();
        addMessage("El asistente está fuera de línea. Podés consultar directamente a la tienda por WhatsApp: https://wa.me/50238714134", "bot");
    }
}

if (sendChat) {
    sendChat.addEventListener("click", sendQuestion);
}

if (chatInput) {
    chatInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            sendQuestion();
        }
    });
}

/* Galería del local: el orden se obtiene del HTML para admitir nuevas fotos. */
(() => {
    const items = [...document.querySelectorAll("[data-gallery-item]")];
    const lightbox = document.getElementById("galleryLightbox");

    if (!items.length || !lightbox) return;

    const viewer = lightbox.querySelector(".gallery-lightbox-content");
    const lightboxImage = viewer.querySelector("img");
    const caption = lightbox.querySelector("figcaption");
    const closeButton = lightbox.querySelector(".gallery-lightbox-close");
    const previousButton = lightbox.querySelector(".gallery-lightbox-prev");
    const nextButton = lightbox.querySelector(".gallery-lightbox-next");
    const focusableControls = [closeButton, previousButton, nextButton];
    let currentIndex = 0;
    let previousFocus = null;
    let pointerStartX = null;

    const showImage = (index) => {
        currentIndex = (index + items.length) % items.length;
        const item = items[currentIndex];
        const thumbnail = item.querySelector("img");
        const label = items[currentIndex].querySelector("span");

        lightboxImage.src = thumbnail.currentSrc || thumbnail.src;
        lightboxImage.alt = thumbnail.alt;
        caption.textContent = label ? label.textContent : thumbnail.alt;
    };

    const openLightbox = (index) => {
        previousFocus = document.activeElement;
        showImage(index);
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.classList.add("gallery-modal-open");
        setTimeout(() => closeButton.focus(), 0);
    };

    const closeLightbox = () => {
        lightbox.classList.remove("is-open");
        lightbox.setAttribute("aria-hidden", "true");
        document.body.classList.remove("gallery-modal-open");

        if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };

    items.forEach((item, index) => {
        item.addEventListener("click", () => openLightbox(index));
    });

    closeButton.addEventListener("click", closeLightbox);
    previousButton.addEventListener("click", () => showImage(currentIndex - 1));
    nextButton.addEventListener("click", () => showImage(currentIndex + 1));

    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeLightbox();
        if (event.key === "ArrowLeft") showImage(currentIndex - 1);
        if (event.key === "ArrowRight") showImage(currentIndex + 1);

        if (event.key === "Tab") {
            const firstControl = focusableControls[0];
            const lastControl = focusableControls[focusableControls.length - 1];

            if (event.shiftKey && document.activeElement === firstControl) {
                event.preventDefault();
                lastControl.focus();
            } else if (!event.shiftKey && document.activeElement === lastControl) {
                event.preventDefault();
                firstControl.focus();
            }
        }
    });

    viewer.addEventListener("pointerdown", (event) => {
        pointerStartX = event.clientX;
        viewer.setPointerCapture?.(event.pointerId);
    });

    viewer.addEventListener("pointerup", (event) => {
        if (pointerStartX === null) return;

        const distance = event.clientX - pointerStartX;
        pointerStartX = null;

        if (Math.abs(distance) < 45) return;
        showImage(currentIndex + (distance < 0 ? 1 : -1));
    });

    viewer.addEventListener("pointercancel", () => {
        pointerStartX = null;
    });
})();

