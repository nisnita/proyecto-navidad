function obtenerNombreActual() {
    const params = new URLSearchParams(window.location.search);
    const desdeUrl = (params.get("de") || "").trim();
    if (desdeUrl) return desdeUrl;

    const span = document.getElementById("nombre-remitente");
    return span ? (span.textContent || "tu familia").trim() : "tu familia";
}

function construirMensajeTarjeta() {
    const nombre = obtenerNombreActual();
    const url = window.location.href.split("#")[0];
    return `🎄 ¡Feliz Navidad! De parte de ${nombre}. Que nunca te falte un motivo para sonreír: ${url}`;
}

function actualizarWhatsAppLink() {
    const linkWa = document.getElementById("link-whatsapp");
    if (!linkWa) return;
    const texto = construirMensajeTarjeta();
    linkWa.href = `https://api.whatsapp.com/send?text=${encodeURIComponent(texto)}`;
}

async function copiarMensajeSeguro() {
    const estado = document.getElementById("estado-compartir");
    const texto = construirMensajeTarjeta();

    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(texto);
            if (estado) estado.textContent = "¡Enlace copiado!";
            return;
        }
    } catch {
        // pasa al respaldo
    }

    const area = document.createElement("textarea");
    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();

    let copiado = false;
    try {
        copiado = document.execCommand("copy");
    } catch {
        copiado = false;
    }
    area.remove();

    if (copiado) {
        if (estado) estado.textContent = "¡Enlace copiado!";
    } else {
        window.prompt("Copia este enlace para enviarlo:", texto);
        if (estado) estado.textContent = "Listo para copiar.";
    }
}

document.addEventListener("click", (e) => {
    const btnCopiar = e.target.closest("#btn-copiar-enlace");
    if (btnCopiar && !btnCopiar.dataset.inlineBound) {
        e.preventDefault();
        copiarMensajeSeguro();
        return;
    }

    const linkWa = e.target.closest("#link-whatsapp");
    if (linkWa) {
        const texto = construirMensajeTarjeta();
        linkWa.href = `https://api.whatsapp.com/send?text=${encodeURIComponent(texto)}`;
    }
});

function iniciarTarjeta() {
    const nombreSpan = document.getElementById("nombre-remitente");
    if (nombreSpan) {
        nombreSpan.textContent = obtenerNombreActual();
    }
    actualizarWhatsAppLink();

    const formNombre = document.getElementById("form-nombre");
    const inputNombre = document.getElementById("input-nombre");
    if (formNombre && inputNombre && !formNombre.dataset.bound && !formNombre.dataset.inlineBound) {
        formNombre.dataset.bound = "1";
        formNombre.addEventListener("submit", (e) => {
            e.preventDefault();
            const valor = inputNombre.value.trim();
            if (!valor) return;

            const origen = window.location.origin && window.location.origin !== "null"
                ? window.location.origin
                : "";
            const rutaIndex = window.location.pathname.includes("/pages/")
                ? window.location.pathname.replace(/\/pages\/[^/]*$/, "/index.html")
                : window.location.pathname.replace(/[^/]*$/, "index.html");

            const params = new URLSearchParams({ de: valor });
            window.location.href = `${origen}${rutaIndex}?${params.toString()}`;
        });
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarTarjeta);
} else {
    iniciarTarjeta();
}

function crearCopo() {
    const copo = document.createElement("span");
    copo.className = "copo";
    copo.textContent = Math.random() > 0.2 ? "❄" : "✦";
    copo.style.left = `${Math.random() * 100}vw`;
    copo.style.fontSize = `${Math.random() * 11 + 10}px`;
    const duracion = Math.random() * 5 + 5;
    copo.style.animationDuration = `${duracion}s`;
    copo.style.opacity = `${Math.random() * 0.55 + 0.25}`;

    document.body.appendChild(copo);
    setTimeout(() => copo.remove(), duracion * 1000);
}

setInterval(crearCopo, 320);