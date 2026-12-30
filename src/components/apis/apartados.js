// Apartados que generan su propio PDF (Fertilidad, Conexión con el dinero, Sanando linajes, Conseguir trabajo...).
// Sus datos están en static/data-apartados.js, con la misma clave.
// En el historial funcionan como "ramificar": el marcador ("fertilidad" / "dinero") abre el apartado
// y el siguiente igual lo cierra. Todo lo que queda entre los dos va al PDF del apartado.
// Los links de sus páginas son "/fertilidad/..." y "/dinero/..." (con barra, así no se confunden con el marcador).

// icono: logo propio (centro de sus ruedas, esfera de abajo a la izquierda y panel derecho si no tiene sello).
// sello: imagen redonda de la terapia; si está, es su botón en el panel lateral.
// Subir el archivo a esa ruta dentro de /static;
// mientras no exista se muestra ICONO_RESPALDO.
export const ICONO_RESPALDO = "/genesis-assets/icon_simbolo-interferencias.svg";

export const APARTADOS = {
    fertilidad: {
        nombre: "Fertilidad",
        nombreCorto: "Fertilidad",
        etiquetaPanel: "Fertilidad",
        titulo: "FERTILIDAD",
        ruta: "/fertilidad/",
        archivo: "DEVOLUCION FERTILIDAD",
        icono: "/images/apartados/fertilidad.png",
        sello: "/images/simbolos/fertilidad/sello.webp",
        color: [0.85, 0.2, 0.55],
    },
    dinero: {
        nombre: "Conexión con el dinero",
        nombreCorto: "Dinero",
        etiquetaPanel: "Conexión con el dinero y desbloqueo económico",
        titulo: "CONEXIÓN CON EL DINERO Y DESBLOQUEO ECONÓMICO",
        ruta: "/dinero/",
        archivo: "DEVOLUCION CONEXION CON EL DINERO",
        icono: "/images/apartados/dinero.png",
        sello: "/images/simbolos/dinero/sello.webp",
        color: [0.75, 0.55, 0],
    },
    linajes: {
        nombre: "Sanando linajes",
        nombreCorto: "Linajes",
        etiquetaPanel: "Sanando linajes Génesis",
        titulo: "SANANDO LINAJES GÉNESIS",
        ruta: "/linajes/",
        archivo: "DEVOLUCION SANANDO LINAJES",
        icono: "/images/apartados/linajes.png",
        sello: "/images/simbolos/linajes/sello.webp",
        color: [0.5, 0.25, 0.7],
    },
    trabajo: {
        nombre: "Conseguir trabajo",
        nombreCorto: "Trabajo",
        etiquetaPanel: "Conseguir trabajo",
        titulo: "CONSEGUIR TRABAJO",
        ruta: "/trabajo/",
        archivo: "DEVOLUCION CONSEGUIR TRABAJO",
        icono: "/images/apartados/trabajo.png",
        sello: "/images/simbolos/trabajo/sello.webp",
        color: [0.1, 0.4, 0.75],
    },
    familiar: {
        nombre: "Sistema familiar",
        nombreCorto: "Familiar",
        etiquetaPanel: "Sistema familiar",
        titulo: "SISTEMA FAMILIAR",
        ruta: "/familiar/",
        archivo: "DEVOLUCION SISTEMA FAMILIAR",
        icono: "/images/apartados/familiar.png",
        sello: "/images/simbolos/familiar/sello.webp",
        color: [0.75, 0.1, 0.4],
    },
    infantil: {
        nombre: "Sistema familiar infantil",
        nombreCorto: "Infantil",
        etiquetaPanel: "Sistema familiar infantil",
        titulo: "SISTEMA FAMILIAR INFANTIL",
        ruta: "/infantil/",
        archivo: "DEVOLUCION SISTEMA FAMILIAR INFANTIL",
        icono: "/images/apartados/infantil.png",
        sello: "/images/simbolos/infantil/sello.webp",
        color: [0.85, 0.35, 0],
    },
    espacios: {
        nombre: "Liberación energética de espacios",
        nombreCorto: "Espacios",
        etiquetaPanel: "Liberación energética de espacios",
        titulo: "LIBERACIÓN ENERGÉTICA DE ESPACIOS",
        ruta: "/espacios/",
        archivo: "DEVOLUCION LIBERACION ENERGETICA DE ESPACIOS",
        icono: "/images/apartados/espacios.png",
        sello: "/images/simbolos/espacios/sello.webp",
        color: [0, 0.5, 0.45],
    },
    plantas: {
        nombre: "Sanación para plantas",
        nombreCorto: "Plantas",
        etiquetaPanel: "Sanación para plantas",
        titulo: "LECTURA GÉNESIS – PLANTAS",
        ruta: "/plantas/",
        archivo: "DEVOLUCION SANACION PARA PLANTAS",
        icono: "/images/apartados/plantas.png",
        sello: "/images/simbolos/plantas/sello.webp",
        color: [0.15, 0.55, 0.2],
    },
};

// <img onError={usarIconoRespaldo}>: si el logo todavía no se subió, cambia al de respaldo (una sola vez)
export const usarIconoRespaldo = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = ICONO_RESPALDO;
};

export const esMarcador = (item) => Object.prototype.hasOwnProperty.call(APARTADOS, item);

// "/fertilidad/1/2" -> "fertilidad"; cualquier otra cosa -> null
export const apartadoDelLink = (item) => {
    const m = /^\/([^/:]+)\//.exec(item || "");
    return m && esMarcador(m[1]) ? m[1] : null;
};

export const leerHistorial = () => {
    try {
        const h = JSON.parse(localStorage.getItem("history") || "[]");
        return Array.isArray(h) ? h : [];
    } catch (e) {
        return [];
    }
};

// Apartado abierto al final del historial (o null)
export const apartadoActivo = (historial) => {
    let activo = null;
    for (const item of historial) {
        if (esMarcador(item)) activo = activo === item ? null : item;
    }
    return activo;
};

// "Ramificar" es un interruptor global del historial (abre / cierra). Cuando el historial se reparte en partes
// (círculo base, cada apartado, cada punto de un apartado), una rama abierta puede quedar partida entre dos partes.
// El repartidor mantiene cada parte balanceada: al cambiar de parte con la rama abierta la cierra en la que
// termina y la reabre en la siguiente (antes de su primer paso). Si la rama no tenía nada todavía, se mueve entera.
export const crearRepartidorDeRamas = () => {
    let ramaAbierta = false;
    let reabrir = false;
    return {
        // se va a empezar a escribir en otra parte; "anterior" es el array de la parte que termina
        cambiarDeParte(anterior) {
            if (ramaAbierta && !reabrir) {
                if (anterior[anterior.length - 1] === "ramificar") anterior.pop(); // rama vacía: se mueve entera
                else anterior.push("ramificar");                                  // se cierra acá...
                reabrir = true;                                                   // ...y sigue en la próxima
            }
        },
        // agrega un paso (o un "ramificar") a la parte actual
        agregar(destino, item) {
            if (item === "ramificar") {
                ramaAbierta = !ramaAbierta;
                if (reabrir) { reabrir = false; return; } // se cerraba la rama que venía de otra parte: no queda nada abierto acá
                destino.push(item);
                return;
            }
            if (reabrir) { destino.push("ramificar"); reabrir = false; }
            destino.push(item);
        },
    };
};

// Separa el historial en: lo de círculo base (PDF normal) y lo de cada apartado.
// Sin marcadores de apartados devuelve el historial tal cual (el PDF normal queda igual que siempre).
export const separarHistorial = (historial) => {
    const normal = [];
    const porApartado = Object.fromEntries(Object.keys(APARTADOS).map(k => [k, []]));
    const ramas = crearRepartidorDeRamas();
    let activo = null;
    const destino = () => (activo ? porApartado[activo] : normal);

    for (const item of historial) {
        if (esMarcador(item)) {
            ramas.cambiarDeParte(destino());
            activo = activo === item ? null : item;
            continue;
        }
        // links de apartados fuera de sus marcadores no van a ningún PDF
        if (!activo && apartadoDelLink(item)) continue;
        ramas.agregar(destino(), item);
    }

    return { normal, porApartado };
};

// El PDF normal solo se descarga junto a los de apartados si tiene algo trabajado de círculo base
export const tieneContenidoCirculoBase = (historial) => historial.some(item => (item || "").startsWith("/circulo-base/"));
