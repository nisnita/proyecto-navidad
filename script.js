const mensajes = [
    "Que esta Navidad traiga paz, amor y mucha alegría a tu hogar y a toda tu familia.",
    "Que no falten los buñuelos, la natilla, las risas y los buenos momentos en este diciembre.",
    "Brindemos por los proyectos cumplidos este año y por todo lo bueno que viene en el próximo.",
    "Que la luz de estas fechas ilumine tus metas y te llene de energía bonita."
];

let indice = 0;
const btnMensaje = document.getElementById("btn-mensaje");
const textoMensaje = document.getElementById("mensaje");

btnMensaje.addEventListener("click", () => {
    textoMensaje.style.opacity = 0;
    setTimeout(() => {
        indice = (indice + 1) % mensajes.length;
        textoMensaje.textContent = mensajes[indice];
        textoMensaje.style.opacity = 1;
    }, 300);
});

// Contador regresivo para Navidad (25 de diciembre)
function actualizarContador() {
    const ahora = new Date();
    let anio = ahora.getFullYear();
    const navidad = new Date(`December 25, ${anio} 00:00:00`);

    if (ahora > navidad) {
        navidad.setFullYear(anio + 1);
    }

    const diferencia = navidad - ahora;

    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diferencia / (1000 * 60 * 60)) % 24);
    const minutos = Math.floor((diferencia / (1000 * 60)) % 60);
    const segundos = Math.floor((diferencia / 1000) % 60);

    document.getElementById("dias").textContent = String(dias).padStart(2, "0");
    document.getElementById("horas").textContent = String(horas).padStart(2, "0");
    document.getElementById("minutos").textContent = String(minutos).padStart(2, "0");
    document.getElementById("segundos").textContent = String(segundos).padStart(2, "0");
}

setInterval(actualizarContador, 1000);
actualizarContador();

// Nieve cayendo
function crearCopo() {
    const copo = document.createElement("div");
    copo.classList.add("copo");
    copo.innerHTML = "❄";
    copo.style.left = Math.random() * 100 + "vw";
    copo.style.fontSize = (Math.random() * 14 + 10) + "px";
    copo.style.animationDuration = (Math.random() * 5 + 4) + "s";
    copo.style.opacity = Math.random() * 0.7 + 0.3;

    document.body.appendChild(copo);
    setTimeout(() => copo.remove(), 9000);
}

setInterval(crearCopo, 250);