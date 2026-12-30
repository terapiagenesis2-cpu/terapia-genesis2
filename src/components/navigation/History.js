import { petalos } from "../../../static/data";

const historySave = (newLink) => {
    let history = localStorage.getItem("history");

    if (!history) history = [];
    else history = JSON.parse(history);

    history.push(newLink);
    localStorage.setItem("history", JSON.stringify(history));
}

// Guarda lo escrito en un campo de texto como "link:texto" en el historial (es lo que lee el PDF).
// Antes se escribía sobre el último elemento, y si justo se había apretado Ramificar / Legado / una terapia se
// pisaba ese marcador. Ahora nunca escribe sobre un marcador:
//   linkPagina: el paso de esa página (páginas finales); si no está en el historial, se usa el último link
//   sin linkPagina: el último link (ej. "HEREDADO DE" en la rueda de Legado: va en la opción A/B/C elegida)
const sinTexto = (item) => (item || "").split(":")[0];
const esLink = (item) => (item || "").startsWith("/");
const ultimoIndice = (lista, condicion) => {
    for (let i = lista.length - 1; i >= 0; i--) if (condicion(lista[i])) return i;
    return -1;
};

export const guardarTextoEnHistorial = (texto, linkPagina = null) => {
    let history = localStorage.getItem("history");
    history = history ? JSON.parse(history) : [];

    let i = linkPagina ? ultimoIndice(history, item => sinTexto(item) === linkPagina) : -1;
    if (i < 0) i = ultimoIndice(history, esLink);
    if (i < 0) return; // no hay un paso donde guardarlo

    history[i] = sinTexto(history[i]) + ":" + texto;
    localStorage.setItem("history", JSON.stringify(history));
};

// ── BORRAR ÚLTIMO ───────────────────────────────────────────────────
// - Si lo último fue un botón (Ramificar, Legado, una terapia) se deshace solo ese botón.
// - Si no, se borra el último recorrido entero: el último paso y los anteriores de los que desciende
//   (Fuente 1 -> 1/2 -> 1/2/1), con los Ramificar / Legado que se hayan apretado en el medio.
// - Si después queda una ramificación abierta sin nada adentro, también se borra.
// Devuelve el historial nuevo (para actualizar los carteles de Ramificando / Legado / terapia).
const ruta = (item) => sinTexto(item).replace(/^\/circulo-base/, ""); // "/circulo-base/petalo-1/2" -> "/petalo-1/2"
const desciende = (hijo, padre) => ruta(hijo).startsWith(ruta(padre) + "/");
const esBotonDentroDeRecorrido = (item) => item === "ramificar" || item === "correccion";

export const borrarUltimo = () => {
    let history = localStorage.getItem("history");
    history = history ? JSON.parse(history) : [];
    if (!history.length) return history;

    if (!esLink(history[history.length - 1])) {
        history.pop(); // un botón: se deshace solo
    } else {
        let inicio = history.length - 1;
        for (let i = inicio - 1; i >= 0; i--) {
            if (esBotonDentroDeRecorrido(history[i])) continue;
            if (!esLink(history[i]) || !desciende(history[inicio], history[i])) break;
            inicio = i;
        }
        history.splice(inicio);

        const ramaAbierta = history.filter(item => item === "ramificar").length % 2 === 1;
        if (ramaAbierta && history[history.length - 1] === "ramificar") history.pop(); // ramificación vacía
    }

    localStorage.setItem("history", JSON.stringify(history));
    return history;
};

// ── CAJA MÁGICA ─────────────────────────────────────────────────────
// Link de la Caja mágica del Quantum de esta pantalla ("/circulo-base/petalo-2/1/3" -> "/circulo-base/petalo-2/20"),
// o null si la pantalla no está dentro de un Quantum (Quantum Raíz, Interferencias, Fertilidad / Dinero).
export const cajaMagicaDe = (pathname) => {
    const quantum = /^\/circulo-base\/(petalo-\d+)/.exec(pathname || "");
    const raiz = quantum && petalos.find(p => p.linkName === quantum[1]);
    const caja = raiz && raiz.subPetalos.find(p => p.cajaMagica);
    return caja ? `/circulo-base/${caja.linkName}` : null;
};

const cuenta = (history, item) => history.filter(x => x === item).length;
export const estaRamificando = (history) => cuenta(history, "ramificar") % 2 === 1;
export const estaEnLegado = (history) => cuenta(history, "correccion") % 2 === 1;

// ── RAMIFICAR ───────────────────────────────────────────────────────
const buscarPetalo = (lista, linkName) => {
    for (const p of lista) {
        if (p.linkName === linkName) return p;
        const hijo = p.subPetalos && buscarPetalo(p.subPetalos, linkName);
        if (hijo) return hijo;
    }
    return null;
};

// paso padre en el historial: "/circulo-base/petalo-2/10/1" -> "/circulo-base/petalo-2/10"
// (la fuente se guarda como "/petalo-2": "/circulo-base/petalo-2/10" -> "/petalo-2")
const pasoPadre = (link) => link.slice(0, link.lastIndexOf('/')).replace(/^\/circulo-base(\/petalo-\d+)$/, '$1');

// Agrega "ramificar" al historial (se usa desde las ruedas y desde las páginas finales).
// Abrir: la rama arranca en el padre del paso actual (y en el abuelo si el padre es una opción A/B/C).
// Si el padre no está justo antes (ej. antes se eligió otra opción del mismo pétalo), se repite detrás
// del marcador, así esa otra opción no queda dentro de la ramificación.
// Cerrar, o con menos de 2 pasos, o si lo último no es un paso (ej. recién activada una terapia): al final.
export const marcarRamificar = (history) => {
    const actual = history.length >= 2 ? sinTexto(history[history.length - 1]) : "";
    if (cuenta(history, "ramificar") % 2 === 0 && esLink(actual)) {
        const padre = pasoPadre(actual);
        const petaloPadre = buscarPetalo(petalos, padre.replace('/circulo-base/', '').replace(/^\//, ''));
        const rama = petaloPadre && petaloPadre.title.length === 1 ? [pasoPadre(padre), padre] : [padre];
        const anteriores = history.slice(-1 - rama.length, -1).map(sinTexto);
        if (anteriores.join() === rama.join())
            history.splice(history.length - 1 - rama.length, 0, "ramificar");
        else
            history.splice(history.length - 1, 0, "ramificar", ...rama);
    } else if (history[history.length - 1] !== "ramificar") {
        history.push("ramificar");
    }
    return history;
};

export default historySave;