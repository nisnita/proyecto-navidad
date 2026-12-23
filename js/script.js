function leerParametrosTarjeta() {
    const params = new URLSearchParams(window.location.search);
    const de = (params.get("de") || "").trim();
    const para = (params.get("para") || "").trim();
    const abierta = params.get("abierta") === "1";
    return { de, para, abierta };
}

function construirMensajeTarjeta() {
    const { de, para } = leerParametrosTarjeta();
    const params = new URLSearchParams(window.location.search);
    params.delete("abierta");
    const query = params.toString();
    const base = window.location.href.split("?")[0].split("#")[0];
    const url = query ? `${base}?${query}` : base;

    if (de && para) {
        return `🎄 ¡Feliz Navidad! Para ${para}, de parte de ${de}. Que Dios bendiga tu hogar y el Niño Jesús llene tu vida de paz y luz: ${url}`;
    }
    if (de) {
        return `🎄 ¡Feliz Navidad! De parte de ${de}. Que Dios bendiga tu hogar y el Niño Jesús llene tu vida de paz y luz: ${url}`;
    }
    if (para) {
        return `🎄 ¡Feliz Navidad! Para ${para}. Que Dios bendiga tu hogar y el Niño Jesús llene tu vida de paz y luz: ${url}`;
    }
    return `🎄 ¡Feliz Navidad! Que Dios bendiga tu hogar y el Niño Jesús llene tu vida de paz y luz: ${url}`;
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

/* --- Explosión de copos por toda la pantalla al abrir --- */
function lanzarRafagaCopos() {
    const ancho = window.innerWidth;
    const alto = window.innerHeight;
    const radioMax = Math.hypot(ancho, alto) * 0.62;

    const totalAnillo = 54;
    for (let i = 0; i < totalAnillo; i++) {
        const c = document.createElement("span");
        c.className = "copo-rafaga";
        c.textContent = i % 4 === 0 ? "✦" : "❄";
        c.style.left = "50vw";
        c.style.top = "50vh";
        c.style.fontSize = `${Math.random() * 20 + 14}px`;

        const angulo = (Math.PI * 2 * i) / totalAnillo + (Math.random() - 0.5) * 0.14;
        const factor = 0.45 + Math.random() * 0.65;
        const dx = Math.cos(angulo) * radioMax * factor;
        const dy = Math.sin(angulo) * radioMax * factor;

        c.style.setProperty("--dx", `${dx}px`);
        c.style.setProperty("--dy", `${dy}px`);
        c.style.setProperty("--escala", `${(Math.random() * 0.8 + 1.05).toFixed(2)}`);
        c.style.setProperty("--rot", `${Math.random() > 0.5 ? "" : "-"}${Math.floor(Math.random() * 280 + 180)}deg`);
        c.style.setProperty("--dur", `${(Math.random() * 0.45 + 1.15).toFixed(2)}s`);

        document.body.appendChild(c);
        setTimeout(() => c.remove(), 1700);
    }

    const totalPantalla = 36;
    for (let i = 0; i < totalPantalla; i++) {
        const c = document.createElement("span");
        c.className = "copo-rafaga";
        const origenX = Math.random() * ancho;
        const origenY = Math.random() * alto;
        c.textContent = i % 3 === 0 ? "✦" : "❄";
        c.style.left = `${origenX}px`;
        c.style.top = `${origenY}px`;
        c.style.fontSize = `${Math.random() * 18 + 12}px`;

        const dx = (Math.random() - 0.5) * 260;
        const dy = (Math.random() - 0.5) * 260 + 90;

        c.style.setProperty("--dx", `${dx}px`);
        c.style.setProperty("--dy", `${dy}px`);
        c.style.setProperty("--escala", `${(Math.random() * 0.6 + 0.9).toFixed(2)}`);
        c.style.setProperty("--rot", `${Math.floor(Math.random() * 360)}deg`);
        c.style.setProperty("--dur", `${(Math.random() * 0.5 + 1.1).toFixed(2)}s`);

        document.body.appendChild(c);
        setTimeout(() => c.remove(), 1700);
    }
}

/* --- Villancico Web Audio API --- */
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
        if (!ctx || !reproduciendo) return;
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
        timer = null;
        if (ctx && ctx.state === "running") {
            ctx.suspend().catch(() => {});
        }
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
    const capaCopo = document.getElementById("capa-copo");
    const tarjeta = document.querySelector(".tarjeta");
    if (!sobre || !btnAbrir) return;

    const { abierta } = leerParametrosTarjeta();
    let recienCreada = false;
    try {
        recienCreada = sessionStorage.getItem("tarjeta_recien_creada") === "1";
        if (recienCreada) sessionStorage.removeItem("tarjeta_recien_creada");
    } catch {}

    if (abierta || recienCreada) {
        sobre.style.transition = "none";
        sobre.classList.add("oculto");
        if (abierta && window.history && window.history.replaceState) {
            const params = new URLSearchParams(window.location.search);
            params.delete("abierta");
            const qs = params.toString();
            const nuevaUrl = window.location.pathname + (qs ? `?${qs}` : "");
            window.history.replaceState({}, "", nuevaUrl);
        }
        return;
    }

    btnAbrir.addEventListener("click", async () => {
        if (capaCopo) {
            capaCopo.classList.add("activa");
        }
        lanzarRafagaCopos();
        sobre.classList.add("oculto");
        if (tarjeta) {
            tarjeta.classList.add("revelando");
        }
        await VillancicoAudio.iniciar();
        setTimeout(() => {
            if (capaCopo) capaCopo.classList.remove("activa");
        }, 1250);
    });
}

/* --- Detener música al salir, minimizar o ir a otra página --- */
document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        VillancicoAudio.detener();
    }
});

window.addEventListener("pagehide", () => {
    VillancicoAudio.detener();
});

window.addEventListener("beforeunload", () => {
    VillancicoAudio.detener();
});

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
        VillancicoAudio.detener();
        return;
    }

    const linkCrear = e.target.closest('a[href*="crear.html"]');
    if (linkCrear) {
        VillancicoAudio.detener();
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

            try {
                sessionStorage.setItem("tarjeta_recien_creada", "1");
            } catch {}

            const origen = window.location.origin && window.location.origin !== "null"
                ? window.location.origin
                : "";
            const rutaIndex = window.location.pathname.includes("/pages/")
                ? window.location.pathname.replace(/\/pages\/[^/]*$/, "/index.html")
                : window.location.pathname.replace(/[^/]*$/, "index.html");

            const params = new URLSearchParams({ de: deVal, para: paraVal, abierta: "1" });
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