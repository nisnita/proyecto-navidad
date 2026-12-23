function leerParametrosTarjeta() {
    const params = new URLSearchParams(window.location.search);
    const de = (params.get("de") || "").trim();
    const para = (params.get("para") || "").trim();
    return { de, para };
}

function construirMensajeTarjeta() {
    const { de, para } = leerParametrosTarjeta();
    const url = window.location.href.split("#")[0];

    if (de && para) {
        return `🎄 ¡Feliz Navidad! Para ${para}, de parte de ${de}. Que nunca te falte un motivo para sonreír: ${url}`;
    }
    if (de) {
        return `🎄 ¡Feliz Navidad! De parte de ${de}. Que nunca te falte un motivo para sonreír: ${url}`;
    }
    if (para) {
        return `🎄 ¡Feliz Navidad! Para ${para}. Que nunca te falte un motivo para sonreír: ${url}`;
    }
    return `🎄 ¡Feliz Navidad! Que nunca te falte un motivo para sonreír: ${url}`;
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

/* --- Villancico Web Audio API (sin choque con el botón) --- */
const VillancicoAudio = (() => {
    let ctx = null;
    let timer = null;
    let reproduciendo = false;
    let paso = 0;

    const notas = [
        [659.25, 0.28], [659.25, 0.28], [659.25, 0.55],
        [659.25, 0.28], [659.25, 0.28], [659.25, 0.55],
        [659.25, 0.28], [783.99, 0.28], [523.25, 0.35], [587.33, 0.22], [659.25, 0.75],
        [698.46, 0.28], [698.46, 0.28], [698.46, 0.32], [698.46, 0.25],
        [698.46, 0.28], [659.25, 0.28], [659.25, 0.28], [659.25, 0.18],
        [659.25, 0.28], [587.33, 0.28], [587.33, 0.28], [659.25, 0.28], [587.33, 0.45], [783.99, 0.75]
    ];

    function sonarCampanita(freq, dur) {
        if (!ctx) return;
        const ahora = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, ahora);

        gain.gain.setValueAtTime(0.0001, ahora);
        gain.gain.exponentialRampToValueAtTime(0.08, ahora + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ahora + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ahora);
        osc.stop(ahora + dur + 0.03);
    }

    function programarSiguiente() {
        if (!reproduciendo) return;
        const [freq, dur] = notas[paso % notas.length];
        sonarCampanita(freq, dur);
        paso += 1;
        timer = setTimeout(programarSiguiente, dur * 1000 + 70);
    }

    function actualizarBoton() {
        const btn = document.getElementById("btn-musica");
        if (!btn) return;
        btn.textContent = reproduciendo ? "❚❚ Silenciar villancico" : "♪ Activar villancico";
        btn.setAttribute("aria-pressed", String(reproduciendo));
    }

    async function iniciar() {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;

        if (!ctx) ctx = new AudioCtx();
        if (ctx.state === "suspended") {
            try {
                await ctx.resume();
            } catch {
                return false;
            }
        }
        if (ctx.state !== "running") return false;

        if (!reproduciendo) {
            reproduciendo = true;
            paso = 0;
            actualizarBoton();
            programarSiguiente();
        }
        return true;
    }

    function detener() {
        reproduciendo = false;
        clearTimeout(timer);
        actualizarBoton();
    }

    function alternar() {
        if (reproduciendo) {
            detener();
        } else {
            iniciar();
        }
    }

    return { iniciar, detener, alternar };
})();

function configurarSobreEntrada() {
    const sobre = document.getElementById("sobre-entrada");
    const btnAbrir = document.getElementById("btn-abrir-tarjeta");
    if (!sobre || !btnAbrir) return;

    btnAbrir.addEventListener("click", async () => {
        sobre.classList.add("oculto");
        await VillancicoAudio.iniciar();
    });
}

document.addEventListener("click", (e) => {
    const btnMusica = e.target.closest("#btn-musica");
    if (btnMusica) {
        e.preventDefault();
        VillancicoAudio.alternar();
        return;
    }

    const btnCopiar = e.target.closest("#btn-copiar-enlace");
    if (btnCopiar) {
        e.preventDefault();
        copiarMensajeSeguro();
        return;
    }

    const linkWa = e.target.closest("#link-whatsapp");
    if (linkWa) {
        actualizarWhatsAppLink();
    }
});

function iniciarTarjeta() {
    const { de, para } = leerParametrosTarjeta();
    const spanDe = document.getElementById("nombre-remitente");
    const spanPara = document.getElementById("nombre-destinatario");

    if (spanDe) spanDe.textContent = de || "Por completar";
    if (spanPara) spanPara.textContent = para || "Por completar";

    actualizarWhatsAppLink();
    configurarSobreEntrada();

    const formNombre = document.getElementById("form-nombre");
    const inputDe = document.getElementById("input-nombre");
    const inputPara = document.getElementById("input-para");
    const errorForm = document.getElementById("error-form");

    if (formNombre && inputDe && inputPara && !formNombre.dataset.bound) {
        formNombre.dataset.bound = "1";

        if (de) inputDe.value = de;
        if (para) inputPara.value = para;

        formNombre.addEventListener("submit", (e) => {
            e.preventDefault();
            const deVal = inputDe.value.trim();
            const paraVal = inputPara.value.trim();

            if (!deVal || !paraVal) {
                if (errorForm) {
                    errorForm.textContent = "Completa ambos campos: De y Para.";
                }
                if (!deVal) inputDe.focus();
                else inputPara.focus();
                return;
            }

            if (errorForm) errorForm.textContent = "";

            const origen = window.location.origin && window.location.origin !== "null"
                ? window.location.origin
                : "";
            const rutaIndex = window.location.pathname.includes("/pages/")
                ? window.location.pathname.replace(/\/pages\/[^/]*$/, "/index.html")
                : window.location.pathname.replace(/[^/]*$/, "index.html");

            const params = new URLSearchParams({ de: deVal, para: paraVal });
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