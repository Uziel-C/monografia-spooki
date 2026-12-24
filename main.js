// Botón "Visitar la tienda": lleva a la tienda publicada en internet.
// Al abrir el libro en esta computadora con XAMPP encendido, usa la copia local (sirve sin wifi).
const LINK_TIENDA = "https://spooki.ct.ws/principal.html";
const LINK_LOCAL = "http://localhost/spooki/principal.html";

function ponerLink(link) {
    document.querySelectorAll(".ir-tienda").forEach((enlace) => (enlace.href = link));
}
ponerLink(LINK_TIENDA);
if (["", "localhost", "127.0.0.1"].includes(location.hostname)) {
    fetch(LINK_LOCAL, { mode: "no-cors" }).then(() => ponerLink(LINK_LOCAL)).catch(() => {});
}

// Elementos de la página
const prevBtn = document.querySelector("#prev-btn");
const nextBtn = document.querySelector("#next-btn");
const book = document.querySelector("#book");
const papers = [...document.querySelectorAll(".paper")];

// Cada hoja tiene dos caras: la cara 0 es la portada y la última es la contraportada
const ultimaCara = papers.length * 2 - 1;
let cara = 0;

// En pantallas angostas o verticales se muestra una sola página a la vez
const pantallaAngosta = window.matchMedia("(max-width: 720px), (max-aspect-ratio: 1/1)");

// Eventos
prevBtn.addEventListener("click", goPrevPage);
nextBtn.addEventListener("click", goNextPage);
window.addEventListener("resize", mostrar);

// Índice: cada botón lleva a su página
document.querySelectorAll("[data-cara]").forEach((boton) => {
    boton.addEventListener("click", () => {
        cara = Number(boton.dataset.cara);
        mostrar();
    });
});

// Teclado: flecha izquierda / derecha
document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") goNextPage();
    if (e.key === "ArrowLeft") goPrevPage();
});

// Celular: deslizar el dedo para pasar la página
let inicioX = null;
let inicioY = null;
document.addEventListener("touchstart", (e) => {
    const unDedo = e.touches.length === 1;
    inicioX = unDedo ? e.touches[0].clientX : null;
    inicioY = unDedo ? e.touches[0].clientY : null;
}, { passive: true });
document.addEventListener("touchend", (e) => {
    if (inicioX === null) return;
    const dx = e.changedTouches[0].clientX - inicioX;
    const dy = e.changedTouches[0].clientY - inicioY;
    inicioX = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) goNextPage();
    else goPrevPage();
});

function hojasPasadas() {
    return Math.ceil(cara / 2);
}

function goNextPage() {
    // Angosta: avanza una cara. Ancha: avanza una hoja completa.
    const siguiente = pantallaAngosta.matches ? cara + 1 : hojasPasadas() * 2 + 1;
    cara = Math.min(siguiente, ultimaCara);
    mostrar();
}

function goPrevPage() {
    const anterior = pantallaAngosta.matches ? cara - 1 : hojasPasadas() * 2 - 3;
    cara = Math.max(anterior, 0);
    mostrar();
}

function mostrar() {
    const angosta = pantallaAngosta.matches;
    const pasadas = hojasPasadas();
    const abierto = pasadas > 0 && pasadas < papers.length;
    const caraIzquierda = cara % 2 === 1;

    document.body.classList.toggle("abierto", abierto);
    document.body.classList.toggle("una-pagina", angosta);

    papers.forEach((paper, i) => {
        const pasada = i < pasadas;
        paper.classList.toggle("flipped", pasada);
        paper.style.zIndex = pasada ? i + 1 : papers.length - i;
        // Con una sola página a la vista se oculta la página vecina
        paper.classList.toggle("oculta", angosta && pasada !== caraIzquierda);
        // Solo las páginas visibles se pueden usar con el teclado o un lector de pantalla
        const [delantera, trasera] = paper.children;
        delantera.inert = !(i === pasadas && (!angosta || !caraIzquierda));
        trasera.inert = !(i === pasadas - 1 && (!angosta || caraIzquierda));
    });

    prevBtn.disabled = pasadas === 0;
    nextBtn.disabled = angosta ? cara === ultimaCara : pasadas === papers.length;

    // Posición del libro para que lo visible quede centrado
    let posicion = 0;
    if (angosta) posicion = caraIzquierda ? 100 : 0;
    else if (abierto) posicion = 50;
    else if (pasadas > 0) posicion = 100;
    book.style.transform = `translateX(${posicion}%)`;

    // Ajusta el libro a la pantalla: crece en un proyector y se reduce en un celular
    const { clientWidth, clientHeight } = document.documentElement;
    const ancho = angosta ? (clientWidth - 20) / 400 : (clientWidth - 190) / 960;
    const alto = angosta ? (clientHeight - 104) / 670 : (clientHeight - 64) / 640;
    const escala = Math.min(1.8, ancho, alto);
    book.style.zoom = escala;
    document.body.style.setProperty("--medio", `${(abierto ? 480 : 240) * escala}px`);
}

mostrar();
