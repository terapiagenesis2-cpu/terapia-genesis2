import 'firebase/auth';
import { petalos } from "../../../static/data";
import DATOS_APARTADO from "../../../static/data-apartados";
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import watermarkImg from "../../../static/images/LOGO GENESIS_OSCURO..png";
import { APARTADOS, apartadoDelLink, crearRepartidorDeRamas, leerHistorial, separarHistorial, tieneContenidoCirculoBase } from "./apartados";

// ── ESPACIADO DEL PDF ──────────────────────────────────────────────
// `y` siempre apunta a la línea base del PRÓXIMO renglón (último renglón - LINE).
// Cada bloque agrega espacio solo ANTES de sí mismo (nunca después), así los
// espacios no se suman entre pétalos y quedan parejos.
const TOP_Y = 780;          // primer renglón de cada página nueva
const BOTTOM_Y = 40;        // ningún renglón se dibuja por debajo de esto
const LINE = 15;            // interlineado del texto 12pt
const TITLE_TO_TEXT = 20;   // título en negrita -> su párrafo
const HEADING_TO_TEXT = 24; // título 16pt -> su párrafo

// espacio extra (además de LINE) antes de cada tipo de bloque.
// Jerarquía: fuente (81 entre renglones) > título 16pt (55) > título en negrita (37) > renglones sueltos
const GAP = {
    raiz: 66,    // título 16pt de una fuente (petalo-N)
    heading: 40, // título 16pt dentro de la fuente (pétalo con subpétalos)
    title: 22,   // título en negrita + párrafo
    text: 8,     // párrafo suelto
    item: 14,    // renglón suelto (pétalo sin texto, onlyText)
    bullet: 8,   // viñetas del textField
    legado: 12,  // SANANDO / REPARANDO / REVIVIENDO, HEREDADO DE
    mark: 22,    // DESDE/HASTA AQUI..., ramificaciones
    image: 10,
    vida: 30,    // "VIDA PASADA 1", "VIDA PASADA 2"…
};

// excepciones según el bloque anterior (ej: el hijo va más cerca de su título que de sus hermanos)
const GAP_TRAS = {
    fuente: { default: 30 },
    raiz: { default: 18 }, // debajo del título de una fuente, más aire que debajo de un título de grupo
    heading: { heading: 16, title: 14, raiz: GAP.raiz, default: 10 },
    image: { title: 28 }, // la imagen queda pegada a su texto y separada del pétalo siguiente
    item: { item: 8 },
    bullet: { bullet: 4 },
    legado: { legado: 14 },
    mark: { default: 16 },
    separador: { default: 0 },
    vida: { default: 8 }, // el primer bloque de la vida va pegado a su título
};

let prevBloque = null; // tipo del último bloque dibujado

const gapAntes = (tipo, y) => {
    if (prevBloque === null || y >= TOP_Y) return 0; // arriba de página no hace falta espacio
    const reglas = GAP_TRAS[prevBloque];
    if (reglas && tipo in reglas) return reglas[tipo];
    if (reglas && 'default' in reglas) return reglas.default;
    return GAP[tipo];
};

// alto que necesitan los primeros 2 renglones de un párrafo (para no dejar títulos solos al pie)
const altoParrafo = (renglones, salto = 0) => renglones ? salto + LINE * (Math.min(renglones, 2) - 1) : 0;

// si debajo hay pétalos con imagen (reiki, arcanos), el título necesita lugar también para la primera imagen
const tieneImagen = (petalo) => !!petalo.imageBody || (petalo.subPetalos || []).some(tieneImagen);

// historial: los links que van a este PDF. apartado: null = PDF normal (círculo base), o la clave de un apartado (ver APARTADOS).
const createAndSendPDF = async (historial, apartado = null) => {
    const existingPdfBytes = await loadPDF();
    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    const page = pdfDoc.getPage(0);
    const problems = (localStorage.getItem("problems") || "").split(",").filter(Boolean)
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const maxWidth = page.getSize().width - 30;

    // Marca de agua
    const watermarkBytes = await fetch(watermarkImg).then(r => r.arrayBuffer());
    const wm = await pdfDoc.embedPng(watermarkBytes); // ahora sí: es PNG

    const aplicarMarcaDeAguaEnPagina = (page, opacity = 0.10) => {
    const { width, height } = page.getSize();

    const targetWidth = width * 0.9;
    const scale = targetWidth / wm.width;

    const wmWidth = wm.width * scale;
    const wmHeight = wm.height * scale;

    page.drawImage(wm, {
        x: (width - wmWidth) / 2,
        y: (height - wmHeight) / 2,
        width: wmWidth,
        height: wmHeight,
        opacity, // subí/bajá esto
    });
    };

    // las páginas de la plantilla ya traen su marca de agua
    // 👉 Helper para crear SIEMPRE páginas nuevas con marca de agua
    const addWatermarkedPage = () => {
        const p = pdfDoc.addPage([595, 842]);
        aplicarMarcaDeAguaEnPagina(p, 0.10); // se dibuja ANTES del texto
        return p;
    };


    // ── PORTADA (plantilla.pdf: portada + "Acerca de esta devolución") ──
    // Los datos van en la columna clara de la tabla, tapando los textos de ejemplo de la plantilla.
    const COLUMNA = { x: 297.7, ancho: 240.85, texto: 308.75 };
    const anchoDato = COLUMNA.ancho - 2 * (COLUMNA.texto - COLUMNA.x);
    const colorDato = rgb(0.2, 0.06, 0.26);
    page.drawRectangle({ x: COLUMNA.x, y: 430.69, width: COLUMNA.ancho, height: 139.7, color: rgb(0.9725, 0.9608, 0.9804) });

    // el paciente se guarda como "Nombre Apellido (dd/mm/aaaa)"
    const [, nombre, nacimiento = ""] = (localStorage.getItem("paciente") || "").match(/^(.*?)(?: \((.*)\))?$/);
    const fechaSesion = new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());
    // un renglón por dato (se achica si no entra)
    [[nombre, 549.29], [nacimiento, 516.69], [fechaSesion, 486.69]].forEach(([dato, yDato]) => {
        const texto = limpiarTexto(dato, font);
        const size = Math.min(11, 11 * anchoDato / font.widthOfTextAtSize(texto || " ", 11));
        page.drawText(texto, { x: COLUMNA.texto, y: yDato, size, font, color: colorDato });
    });
    // motivo: las problemáticas, centradas en su celda (45pt de alto); la letra se achica hasta que entren
    const motivo = limpiarTexto(problems.join(", "), font);
    const renglonesMotivo = (size) => wrapText(motivo, anchoDato, font, size).split("\n");
    let sizeMotivo = 11;
    while (sizeMotivo > 7 && renglonesMotivo(sizeMotivo).length * (sizeMotivo + 2) > 40) sizeMotivo -= 0.5;
    const renglones = renglonesMotivo(sizeMotivo);
    const interlineado = sizeMotivo + 2;
    renglones.forEach((renglon, i) => page.drawText(renglon, {
        x: COLUMNA.texto, y: 453.2 + (renglones.length - 1) * interlineado / 2 - sizeMotivo * 0.35 - i * interlineado,
        size: sizeMotivo, font, color: colorDato,
    }));

    let y = TOP_Y;
    let currentPage = addWatermarkedPage();
    prevBloque = null;

    const nuevaPagina = () => { currentPage = addWatermarkedPage(); y = TOP_Y; };
    // Abre un bloque: si no entra (alto = espacio bajo su primer renglón) pasa de página, si entra deja el espacio previo
    const iniciarBloque = (tipo, alto = 0) => {
        const gap = gapAntes(tipo, y);
        if (y - gap - alto < BOTTOM_Y) nuevaPagina();
        else y -= gap;
        prevBloque = tipo;
    };
    const siguienteRenglon = (paso = LINE) => {
        y -= paso;
        if (y < BOTTOM_Y) nuevaPagina();
    };

    // Texto fijo de vidas pasadas: va debajo del último "BLOQUEO EN LA ACTUALIDAD" de la lista
    const dibujarTextoBloqueo = (petalo, petalosArray) => {
        if (petalo.title !== "BLOQUEO EN LA ACTUALIDAD") return;
        const lastBloqueoIndex = petalosArray.reduceRight((acc, item, index) =>
            item.title === "BLOQUEO EN LA ACTUALIDAD" && acc === -1 ? index : acc, -1);
        if (petalosArray.indexOf(petalo) !== lastBloqueoIndex) return;
        const defaultText = "Mediante la transmutación de Registros Akáshicos liberamos el bloqueo detectado en la actualidad, así de este modo incorporarlo en diferentes ámbitos de nuestra vida";
        const lines = wrapText(defaultText, maxWidth, font, 12).split("\n");
        iniciarBloque('item', altoParrafo(lines.length));
        for (const line of lines) {
            currentPage.drawText(line, { x: 22, y, size: 12, color: rgb(0.6, 0, 0.6) }); // violeta
            siguienteRenglon();
        }
    };

    const dibujarPetalo = async (petalo) => {
        const result = await textPetalo(petalo, currentPage, y, pdfDoc, maxWidth, font, fontBold, addWatermarkedPage);
        y = result.y;
        currentPage = result.currentPage;
    };

    const dibujarLinea = (desde, hasta) => currentPage.drawLine({ start: desde, end: hasta, thickness: 2, color: rgb(0, 0, 0) });

    // ── RAMIFICACIONES: flecha "Aqui se profundizo..." + pétalos de cada rama.
    // Se usa al final del PDF normal y debajo de cada punto de un apartado.
    const dibujarRamificaciones = async (ramifiArray, petalosArray) => {
        for (const petalo of ramifiArray) {
            if (petalo.title !== "RAMIFICAROPEN" && petalo.title !== "RAMIFICARCLOSE") {
                await dibujarPetalo(petalo);
                dibujarTextoBloqueo(petalo, petalosArray);
                continue;
            }

            if (petalo.title === "RAMIFICAROPEN") {
                iniciarBloque('mark', 40); // flecha + texto juntos en la misma página
                const x = 50;
                const arriba = y + 12;
                const punta = y - 22;
                const flecha = { largo: 10, ancho: 8 };

                dibujarLinea({ x, y: arriba }, { x, y: punta });
                dibujarLinea({ x, y: punta }, { x: x - flecha.ancho, y: punta + flecha.largo });
                dibujarLinea({ x, y: punta }, { x: x + flecha.ancho, y: punta + flecha.largo });
                y = y - 40;
            } else {
                iniciarBloque('mark');
            }

            const texto = petalo.title === "RAMIFICAROPEN" ? "Aqui se profundizo el siguiente punto" : "Hasta aquí se profundizo el punto seleccionado";
            currentPage.drawText(texto, { x: 22, y, size: 14, color: rgb(1, 0, 0) });
            siguienteRenglon();
        }
    };

    // ── PDF DE UN APARTADO (Fertilidad / Dinero): título del apartado, sus puntos en orden y,
    // debajo de cada punto, lo trabajado de círculo base (con legado y ramificaciones).
    const dibujarApartado = async () => {
        const cfg = APARTADOS[apartado];
        const colorApartado = rgb(...cfg.color);

        // título en una línea: 22 como las fuentes, o más chico si no entra (ej. CONEXIÓN CON EL DINERO Y DESBLOQUEO ECONÓMICO)
        const titulo = limpiarTexto(cfg.titulo, font);
        const anchoDisponible = currentPage.getSize().width - 44; // margen de 22 a cada lado
        let tamTitulo = 22;
        while (tamTitulo > 14 && font.widthOfTextAtSize(titulo, tamTitulo) > anchoDisponible) tamTitulo--;
        if (tamTitulo < 22) tamTitulo -= 2; // si hubo que achicarlo, un poco más para que no quede pegado al margen
        currentPage.drawText(titulo, { x: 22, y, size: tamTitulo, color: colorApartado });
        y -= LINE;
        prevBloque = 'fuente';

        let encabezadoAnterior = null;
        for (const grupo of agruparApartado(historial, apartado)) {
            if (grupo.link) {
                // encabezado del grupo de preguntas (ej. "Femenino – Exploración personal y familiar")
                if (grupo.encabezado && grupo.encabezado !== encabezadoAnterior) {
                    // el encabezado nunca queda solo al pie: reserva lugar para el punto (título + 2 renglones)
                    iniciarBloque('heading', LINE + 4 + GAP.title + TITLE_TO_TEXT + LINE * 2);
                    currentPage.drawText(limpiarTexto(grupo.encabezado, fontBold), { x: 22, y, size: 18, color: colorApartado, font: fontBold });
                    siguienteRenglon();
                    encabezadoAnterior = grupo.encabezado;
                }
                // el punto: la pregunta en negrita, o título + descripción (hormonas, vitaminas, minerales)
                if (grupo.nodo.text) {
                    await dibujarPetalo({ ...grupo.nodo, subPetalos: undefined });
                } else {
                    const lineas = wrapText(grupo.nodo.title, maxWidth, fontBold, 12).split('\n');
                    iniciarBloque('title', altoParrafo(lineas.length));
                    for (const line of lineas) {
                        currentPage.drawText(line, { x: 22, y, size: 12, color: rgb(0, 0, 0), font: fontBold });
                        siguienteRenglon();
                    }
                }
            }

            if (!grupo.recorridos.length) continue;

            const { petalosArray, ramifiArray } = getListOfPetalos(grupo.recorridos);
            for (const petalo of petalosArray) {
                await dibujarPetalo(petalo);
                dibujarTextoBloqueo(petalo, petalosArray);
            }
            if (ramifiArray.length) {
                iniciarBloque('heading', LINE + 4);
                currentPage.drawText("Ramificaciones", { x: 22, y, size: 14, color: rgb(0.865, 0, 1) });
                siguienteRenglon();
                await dibujarRamificaciones(ramifiArray, petalosArray);
            }
        }
    };

    // ── PDF NORMAL (círculo base): cada fuente en su página y al final las ramificaciones
    const dibujarCirculoBase = async () => {
        const { petalosArray, ramifiArray } = getListOfPetalos(historial);

        for (const petalo of petalosArray) {
            //FUENTES: cada una (petalo-1 a petalo-7) empieza en una página nueva, con su título en color y su texto debajo
            if (/^petalo-[1-7]$/.test(petalo.linkName)) {
                if (y !== TOP_Y) nuevaPagina();

                currentPage.drawText(limpiarTexto(petalo.title, font), { x: 22, y, size: 22, color: getColorOfFont(petalo.linkName) });
                y -= LINE;
                prevBloque = 'fuente';

                if (petalo.text) {
                    iniciarBloque('text');
                    for (const line of wrapText(petalo.text, maxWidth, font, 12).split('\n')) {
                        currentPage.drawText(line, { x: 22, y, size: 12, color: rgb(0, 0, 0), font });
                        siguienteRenglon();
                    }
                    prevBloque = 'text';
                }
            } else {
                await dibujarPetalo(petalo);
                dibujarTextoBloqueo(petalo, petalosArray); // vidas pasadas
            }
        }

        if (y !== TOP_Y) nuevaPagina();

        currentPage.drawText("Ramificaciones", { x: 22, y, size: 16, color: rgb(0.865, 0, 1) });
        y = y - 20;

        const subTitleRami = "Aquí se verán reflejados los puntos trabajados y profundizados para lograr desbloquear la corrección seleccionada";
        wrapText(subTitleRami, maxWidth, font, 12).split('\n').forEach(line => {
            currentPage.drawText(line, { x: 22, y, size: 12, color: rgb(0.865, 0, 1) });
            y = y - LINE;
        });

        prevBloque = 'fuente'; // mismo espacio que debajo del título de una fuente

        await dibujarRamificaciones(ramifiArray, petalosArray);
    };

    if (apartado) await dibujarApartado();
    else await dibujarCirculoBase();

    currentPage = addWatermarkedPage();
    y = 780;

    currentPage.drawText("CAMBIO CURATIVO", {
        x: 22,
        y: y,
        size: 16,
        color: rgb(0, 0, 0),
        font: font,
    });

    y = y - 30;

    const textoFinal = "DESPUÉS DE REALIZAR LA TERAPIA CUÁNTICA GENESIS, EN ALGUNAS OCASIONES SE PUEDE INICIAR UN PROCESO DE SANACIÓN CONOCIDA COMO ¨¡CAMBIO CURATIVO!¨, DONDE TANTO EL CUERPO COMO LA MENTE Y EL ESPÍRITU SE LIBERAN! AL DESBLOQUEARSE LAS EMOCIONES ATRAPADAS, TAMBIÉN SE LIBERAN TOXINAS Y DESECHOS DEL CUERPO. ESTO HACE QUE ALGUNAS VECES EL DOLOR Y LOS SÍNTOMAS DE AGUDICEN, PERO ESTE PROCESO ES PASAJERO Y NECESARIO PARA LA SANACIÓN DEFINITIVALAS REACCIONES FÍSICAS QUE SE EXPERIMENTAN DURANTE UNA CRISIS CURATIVA PUEDEN INCLUIR ERUPCIONES EN LA PIEL, NÁUSEAS, VÓMITOS, DOLOR DE CABEZA, SOMNOLENCIA, INSOMNIO, FATIGA, ESTREÑIMIENTO, RESFRIADO, ATAQUE DE RISA, LLANTO, SUBIDA DE TEMPERATURA CORPORAL, ETC. UNA CRISIS DE CURACIÓN NORMALMENTE DURA ALREDEDOR DE UNO O TRES DÍAS, PERO SI LA ENERGÍA O VITALIDAD DE LA PERSONA ES BAJA, PUEDE DURAR UN POCO MÁS... EN ESTE MOMENTO EL CUERPO NECESITA MUCHA AGUA Y EN LO POSIBLE DESCANSO LA MAYORÍADE LAS VECES, LA CRISIS CURATIVA ES POCO PERCEPTIBLE Y LA PERSONA CONTINÚA SU VIDA NORMAL. SIEMPRE DESPUÉS DE LA CRISIS CURATIVA VIENE EL PROCESO DE SANACIÓN."

    const wrappedTextoFinal = wrapText(textoFinal, maxWidth, font, 12);
    wrappedTextoFinal.split('\n').forEach(line => {
        currentPage.drawText(line, {
            x: 22,
            y: y,
            size: 12,
            color: rgb(0, 0, 0),
        });
        y -= 15;
        if (y <= 30) {
            currentPage = addWatermarkedPage();
            y = 780;
        }
    });

    const textoAdicional = "Recorda que somos cocreadores de nuestra realidad y que al hacer consciente toda esta información te re conectas con tu cambio. También ten en cuenta que todo lo trabajado ya no te pertenece";

    const wrappedTextoAdicional = wrapText(textoAdicional, maxWidth, font, 12);
    wrappedTextoAdicional.split('\n').forEach(line => {
        currentPage.drawText(line, {
            x: 22,
            y: y,
            size: 12,
            color: rgb(0.8, 0.6, 1),
        });
        y -= 15;
        if (y <= 30) {
            currentPage = addWatermarkedPage();
            y = 780;
        }
    });

    /*const arrayBufferToBase64 = (buffer) => {
        const chunkSize = 0x8000; // 32768 bytes, un tamaño razonable para dividir en trozos
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i += chunkSize) {
            const chunk = bytes.subarray(i, i + chunkSize);
            binary += String.fromCharCode.apply(null, chunk);
        }
        return btoa(binary);
    }*/

    const pdfBytes = await pdfDoc.save();
    const pdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
    const pdfUrl = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = localStorage.getItem("paciente") + ' ' + (apartado ? APARTADOS[apartado].archivo : 'DEVOLUCION TERAPIA GENESIS') + '.pdf';
    link.click();

   

    /*
    const pdfBase64 = arrayBufferToBase64(pdfBytes);


    fetch('/.netlify/functions/sendWhatsapp', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pdf: pdfBase64 }),
    })
        .then(response => {
            response.json().then(response => {
                const templateParams = {
                    'to_name': localStorage.getItem("paciente"),
                    'message': response.url,
                    'to_email': localStorage.getItem("email")
                }
                emailjs.send('service_u9dlni4', 'template_q0rb42f', templateParams, "GDJnvGlc9y4o6oeeR").then(
                    (response) => {
                        console.log('Enviado Correctamente!', response.status, response.text);
                    },
                    (error) => {
                        console.log('FAILED...', error);
                    },
                );
            });
        })
        .catch(error => console.error('Error:', error));
*/
};


const textPetalo = async (petalo, currentPage, y, pdfDoc, maxWidth, font, fontBold , addWatermarkedPage) => {
    const nuevaPagina = () => { currentPage = addWatermarkedPage(); y = TOP_Y; };
    // Abre un bloque: si no entra (alto = espacio bajo su primer renglón) pasa de página, si entra deja el espacio previo
    const iniciarBloque = (tipo, alto = 0) => {
        const gap = gapAntes(tipo, y);
        if (y - gap - alto < BOTTOM_Y) nuevaPagina();
        else y -= gap;
        prevBloque = tipo;
    };
    const siguienteRenglon = (paso = LINE) => {
        y -= paso;
        if (y < BOTTOM_Y) nuevaPagina();
    };

    // "Caja mágica": cada vez que se usó, su título (negrita 14), subtítulo (negrita 12, gris) y texto en párrafos.
    // textField trae un JSON { titulo, subtitulo, texto } por renglón (uno por cada vez que se escribió en el Quantum).
    if (petalo.cajaMagica) {
        const cajas = (petalo.textField || "").split("\n").map(leerCaja).filter(c => c.titulo || c.subtitulo || c.texto);
        for (const caja of cajas) {
            const titulo = wrapText(caja.titulo || petalo.title, maxWidth, fontBold, 14).split("\n");
            const subtitulo = caja.subtitulo ? wrapText(caja.subtitulo, maxWidth, fontBold, 12).split("\n") : [];
            const parrafos = caja.texto.split("\n").map(p => p.trim()).filter(Boolean)
                .map(p => wrapText(p, maxWidth, font, 12).split("\n"));

            // el título no queda solo al pie: reserva lugar para subtítulo y el primer renglón del texto
            iniciarBloque('title', LINE * (titulo.length - 1 + subtitulo.length + (parrafos.length ? 1 : 0)) + TITLE_TO_TEXT);
            for (const line of titulo) {
                currentPage.drawText(line, { x: 22, y, size: 14, color: rgb(0, 0, 0), font: fontBold });
                siguienteRenglon();
            }
            for (const line of subtitulo) {
                currentPage.drawText(line, { x: 22, y, size: 12, color: rgb(0.35, 0.35, 0.35), font: fontBold });
                siguienteRenglon();
            }
            for (const [i, lineas] of parrafos.entries()) {
                siguienteRenglon(i === 0 ? 4 : 6); // aire antes del texto y entre párrafos
                for (const line of lineas) {
                    currentPage.drawText(line, { x: 22, y, size: 12, color: rgb(0, 0, 0), font });
                    siguienteRenglon();
                }
            }
            prevBloque = 'text';
        }
        return { y, currentPage };
    }

    // Vidas pasadas: título de cada vida ("VIDA PASADA 2"), con una línea que la separa de la anterior
    if (petalo.vidaTitulo) {
        // el título de la vida va en la misma página que su primer bloque (RECREACION: año, sexo, edad)
        iniciarBloque('vida', LINE * 7 + (petalo.primera ? 0 : 14));
        if (!petalo.primera) {
            currentPage.drawLine({ start: { x: 22, y: y + 14 }, end: { x: currentPage.getSize().width - 22, y: y + 14 }, thickness: 0.5, color: rgb(0.6, 0.6, 0.6) });
            y -= 14;
        }
        currentPage.drawText(petalo.vidaTitulo, { x: 22, y, size: 14, color: rgb(0, 0.55, 0.75), font: fontBold });
        siguienteRenglon();
        return { y, currentPage };
    }

    // Vidas pasadas: un bloque por título con sus opciones en viñetas (INDIVIDUOS INVOLUCRADOS: - MADRE - ESPOSO)
    if (petalo.vidaGrupo) {
        const renglones = petalo.renglones.map(r => wrapText(`- ${r}`, maxWidth, font, 12).split('\n'));
        // el título no queda solo al pie: los bloques cortos (hasta 6 renglones) van enteros en la misma página,
        // los largos necesitan lugar al menos para la primera viñeta
        const total = renglones.flat().length;
        iniciarBloque('title', !total ? 0 : total <= 6 ? LINE + GAP.bullet + (total - 1) * (LINE + GAP_TRAS.bullet.bullet) : LINE + GAP.bullet);
        currentPage.drawText(limpiarTexto(`${petalo.title}:`, fontBold), { x: 22, y, size: 12, color: rgb(0, 0, 0), font: fontBold });
        siguienteRenglon();
        for (const lineas of renglones) {
            iniciarBloque('bullet', altoParrafo(lineas.length));
            for (const line of lineas) {
                currentPage.drawText(line, { x: 22, y, size: 12, color: rgb(0, 0, 0), font });
                siguienteRenglon();
            }
        }
        return { y, currentPage };
    }

    if (petalo.subPetalos && petalo.subPetalos.length > 0) {
        const lineas = petalo.text ? wrapText(petalo.text, maxWidth, font, 12).split('\n') : [];
        // opciones A, B, C… que muestran su nombre real (ej. 6/10: ORÍGENES ESTELARES Y CÓSMICOS)
        const titulo = petalo.pdfTitlePage ? petalo.titlePage : petalo.title;

        if (titulo.length > 2) {
            const renderTitle = (titulo === 'Emociones')
            ? 'EMOCIONES (se anularon las siguientes emociones)'
            : titulo;
            const estilo = getEstiloForTextField(renderTitle, font, fontBold, 16);
            // el título nunca queda solo al pie: necesita lugar para su párrafo o para el primer hijo
            iniciarBloque(/^petalo-\d+$/.test(petalo.linkName) ? 'raiz' : 'heading', lineas.length ? altoParrafo(lineas.length, HEADING_TO_TEXT)
                : LINE + 4 + (tieneImagen(petalo) ? GAP.title + TITLE_TO_TEXT + LINE * 2 + GAP.image + 165 : 0));
            currentPage.drawText(limpiarTexto(renderTitle, estilo.font), {x: 22, y, size: estilo.size, color: estilo.color, font: estilo.font});
            siguienteRenglon(lineas.length ? HEADING_TO_TEXT : LINE);
        } else if (lineas.length) {
            iniciarBloque('text', altoParrafo(lineas.length));
        }

        for (const line of lineas) {
            const estilo = getEstiloForTextField(line, font, fontBold, 12);
            currentPage.drawText(line, { x: 22, y, size: estilo.size, color: estilo.color, font: estilo.font });
            siguienteRenglon();
        }
        if (lineas.length) prevBloque = 'text'; // después del párrafo, el siguiente bloque se separa como de un texto
    } else if (petalo.title === "CORRECCIONOPEN" || petalo.title === "CORRECCIONCLOSE") {
        // 🔹 Corrección con fuente 3
        const text = petalo.title === "CORRECCIONOPEN"
            ? "DESDE AQUI SE TRABAJO, LA SIGUIENTE INFORMACION DEL LEGADO"
            : "HASTA AQUI SE TRABAJO, LA INFORMACION DEL LEGADO";
        const estilo = getEstiloForTextField(text, font, fontBold, 14);
        // la apertura no queda sola al pie; el cierre necesita lugar para su línea separadora
        iniciarBloque('mark', petalo.title === "CORRECCIONOPEN" ? LINE + 8 : 12);
        currentPage.drawText(text, { x: 22, y, size: estilo.size, color: rgb(0.6, 0, 0.6), font: estilo.font });

        if (petalo.title === "CORRECCIONCLOSE") {
            y -= 12;
            currentPage.drawLine({
                start: { x: 22, y },
                end: { x: currentPage.getSize().width - 22, y },
                thickness: 0.5,
                color: rgb(0, 0, 0)
            });
            siguienteRenglon(24); // espacio entre la línea y lo que sigue
            prevBloque = 'separador';
        } else {
            siguienteRenglon();
        }
    } else {
        // PETALO FINAL
        // las imágenes que acompañan una descripción (arcanos, reiki) van más grandes que los símbolos de la fuente 7
        const imgHeight = petalo.imageBody?.startsWith("quantum/") ? 100 : 165;

        //Texto Princiapal
        if (petalo.text) {
            
            // 🚨 Nuevo control: si hay fieldText y NO es legado, no imprimo petalo.text
            if (petalo.noText && !petalo.isLegado) {
                // no escribo nada del text normal
            }else if(petalo.onlyTitleP || petalo.onlyT ){
                // 🔹 Imprime SOLO títuloPage - title    ¡¡Especialmente en VIDAS PASADAS!!
                
                //Va let porque es una variable no una constante
                let titleText = '';
               
                // Asigno a la variable titlePage - title
                if(petalo.onlyTitleP){
                    titleText = `${petalo.titlePage}:`;
                }else{
                    titleText = `${petalo.title}:`;
                }
                
                // 🔸 Dibuja el título en bold (12) — si tiene viñetas, no queda solo al pie
                iniciarBloque('title', petalo.textField ? LINE + 4 : 0);
                currentPage.drawText(limpiarTexto(titleText, fontBold), {
                    x: 22,
                    y,
                    size: 12,
                    color: rgb(0, 0, 0),
                    font: fontBold
                });
                siguienteRenglon();
            }
            else if (petalo.isLegado || petalo.onlyText) {
                // 🔹 Solo para  escibir en el pdf el texto del petalo, y no seguir el formato titulo:texto (Ejemplo legado : SANANDO, REPARANDO , REVIVIENDO)
                
                const wrappedText = wrapText(petalo.text, maxWidth, font, 12);
                const lineas = wrappedText.split('\n');
                iniciarBloque(petalo.isLegado ? 'legado' : 'item', altoParrafo(lineas.length));
                for (const line of lineas) {
                    const estilo = getEstiloForTextField(line, font, fontBold, 12);
                    currentPage.drawText(line, {
                        x: 22,
                        y,
                        size: estilo.size,
                        color: estilo.color,
                        font: estilo.font
                    });
                    siguienteRenglon();
                }
            } else if (!petalo.isLegado) {
                // 🔹 Imprime título + texto solo si no es legado , es decir a todos los demas que no entren en los else if de arriba
                const wrappedText = wrapText(petalo.text, maxWidth, font, 12);
                const lineas = wrappedText.split('\n');

                // 🔸 Dibuja el título en bold (12), junto con al menos 2 renglones de su párrafo
                // (con imagen, el pétalo entero: título, texto e imagen en la misma página)
                const titleText = `${petalo.title}:`;
                iniciarBloque('title', petalo.imageBody
                    ? TITLE_TO_TEXT + LINE * lineas.length + GAP.image + imgHeight - 10
                    : altoParrafo(lineas.length, TITLE_TO_TEXT));
                currentPage.drawText(limpiarTexto(titleText, fontBold), {
                    x: 22,
                    y,
                    size: 12,
                    color: rgb(0, 0, 0),
                    font: fontBold
                });
                siguienteRenglon(TITLE_TO_TEXT); // gap entre título y párrafo

                // 🔸Abajo del titulo dibuja el texto normal (12) 
                for (const line of lineas) {
                    const estilo = getEstiloForTextField(line, font, fontBold, 12);
                    currentPage.drawText(line, {
                        x: 22,
                        y,
                        size: estilo.size,
                        color: estilo.color,
                        font: estilo.font
                    });
                    siguienteRenglon();
                }
            } 

            // Imagen
            if (petalo.imageBody) {
                // la imagen arranca 10 por encima de `y` (justo debajo del último renglón) y tiene que entrar en la página
                iniciarBloque('image', imgHeight - 10);
                const imgTop = y + 10;

                // pdf-lib no soporta webp: se pasa a PNG dibujándolo en un canvas
                const imageBody = await fetch(`/images/simbolos/${petalo.imageBody}`);
                const imageBodyBitmap = await createImageBitmap(await imageBody.blob());
                const canvas = document.createElement("canvas");
                canvas.width = imageBodyBitmap.width;
                canvas.height = imageBodyBitmap.height;
                canvas.getContext("2d").drawImage(imageBodyBitmap, 0, 0);
                const imageBodyImage = await pdfDoc.embedPng(canvas.toDataURL("image/png"));
                // ancho según la proporción de la imagen (símbolos cuadrados, cartas de arcanos 2:3)
                const imgWidth = imgHeight * imageBodyImage.width / imageBodyImage.height;

                 currentPage.drawImage(imageBodyImage, {
                    x: 22,
                    y: imgTop - imgHeight,
                    width: imgWidth,
                    height: imgHeight,
                });

                // Ajustar el cursor Y **antes de continuar** con texto
                y = imgTop - imgHeight - 10;
            }
        } else if (petalo.title) {
            const estilo = getEstiloForTextField(petalo.title, font, fontBold, 12);
            iniciarBloque('item');
            currentPage.drawText(limpiarTexto(petalo.title, estilo.font), { x: 22, y, size: estilo.size, color: estilo.color, font: estilo.font });
            siguienteRenglon();
        }
    }

    // TEXTFIELD FINAL (para cualquier nodo)
    if (petalo.textField) {
        if (petalo.isLegado) {
            iniciarBloque('legado');

            const contenido = limpiarTexto(petalo.textField, font);
            currentPage.drawText("HEREDADO DE:", { x: 22, y, size: 13, font: fontBold, color: rgb(0,0,0) });
            currentPage.drawText(contenido,       { x: 127, y, size: 12, font,       color: rgb(0,0,0) });
            siguienteRenglon();
        } 
    }

    // TEXTFIELD FINAL fuera de LEGADO
    if (petalo.textField && !petalo.isLegado) {
        const lines = petalo.textField
            .split(/\n|:/)
            .map(l => l.trim())
            .filter(Boolean);

        for (const line of lines) {
            const bullet = `- ${line}`;
            const renglones = wrapText(bullet, maxWidth, font, 12).split('\n');

            iniciarBloque('bullet', altoParrafo(renglones.length));
            // cada renglón del bullet
            for (const subLine of renglones) {
                currentPage.drawText(subLine, {
                    x: 22,
                    y,
                    size: 12,
                    color: rgb(0, 0, 0),
                    font
                });
                siguienteRenglon();
            }
        }
    }

    return { y, currentPage };
}

// Un renglón de la Caja mágica: '{"titulo":..,"subtitulo":..,"texto":..}' -> objeto (si no es JSON, se toma como texto)
const leerCaja = (renglon) => {
    let c;
    try { c = JSON.parse(renglon); } catch (e) { c = { texto: renglon }; }
    if (!c || typeof c !== "object") c = { texto: String(renglon) };
    return { titulo: (c.titulo || "").trim(), subtitulo: (c.subtitulo || "").trim(), texto: c.texto || "" };
};

const getColorOfFont = (link) => {
    const match = link.match(/petalo-(\d+)/);

    const number = parseInt(match[1]);
    switch (number) {
        case 1:
            return rgb(1, 0, 0);
        case 2:
            return rgb(1, 0.286, 0);
        case 3:
            return rgb(1, 0.925, 0);
        case 4:
            return rgb(0, 1, 0);
        case 5:
            return rgb(0, 0.865, 1);
        case 6:
            return rgb(0, 0, 1);
        default:
            return rgb(0.865, 0, 1);
    }
}

const getEstiloForTextField = (textField, font, fontBold , defaultSize = 12) => {
  if (!textField) {
    return {
      color: rgb(0, 0, 0),
      font: font,
      size: defaultSize,
    };
  }

  const text = textField.toLowerCase();
  const reSanado = /\b(sanando|reparando|reviviendo)(?:\s+legado)?\b/;

  if (reSanado.test(text)) {
    return {
      color: rgb(0.6, 0, 0.6), // violeta
      font: fontBold,          // bold
      size: defaultSize + 2,                // más grande
    };
  }

  return {
    color: rgb(0, 0, 0),
    font: font,
    size: defaultSize,
  };
};

// Helvetica (WinAnsi) no puede dibujar algunos caracteres (ej: "\u2212", "\u016B", emojis) y si aparece uno
// pdf-lib corta toda la generaci\u00F3n y el PDF no se descarga. Se reemplazan por un equivalente o se quitan.
const REEMPLAZOS = { '\u2212': '-', '\u2010': '-', '\u2011': '-', '\u2012': '-', '\u2015': '-' };
const soportadosPorFuente = new WeakMap();

const limpiarTexto = (text, font) => {
    if (!soportadosPorFuente.has(font)) soportadosPorFuente.set(font, new Set(font.getCharacterSet()));
    const soportados = soportadosPorFuente.get(font);
    let limpio = '';
    for (const ch of String(text ?? '')) {
        if (ch === '\n' || soportados.has(ch.codePointAt(0))) limpio += ch;
        else if (REEMPLAZOS[ch]) limpio += REEMPLAZOS[ch];
        // "\u016B" -> "u" + acento: queda la letra base; lo que no tiene equivalente (emojis) se quita
        else limpio += [...ch.normalize('NFD')].filter(c => soportados.has(c.codePointAt(0))).join('');
    }
    return limpio;
};

const wrapText = (text, width, font, fontSize) => {
    const cleanText = limpiarTexto(text.replace(/[\u200B-\u200D\uFEFF]/g, ''), font);
    const words = cleanText.split(' ');
    let line = '';
    let result = '';

    for (let n = 0; n < words.length; n++) {
        let testLine = line + words[n] + ' ';

        // Validar que testLine no sea null ni undefined
        if (!testLine) {
            testLine = '';
        }

        let testWidth;
        try {
            // Validar que testLine sea un string y tenga contenido
            if (typeof testLine === 'string' && testLine.length > 0) {
                testWidth = font.widthOfTextAtSize(testLine, fontSize);
            } else {
                testWidth = 0;
            }
        } catch (error) {
            console.error(`Error calculating width of text: "${testLine}". Error:`, error);
            testWidth = width + 1; // Forzar un salto de línea en caso de error
        }

        if (testWidth > width) {
            result += line.trim() + '\n'; // Asegura que no haya espacios al final de la línea
            line = words[n] + ' ';
        } else {
            line = testLine;
        }
    }

    result += line.trim(); // Asegura que no haya espacios al final de la última línea
    return result;
}

async function loadPDF() {
    const response = await fetch('/plantilla.pdf');
    const arrayBuffer = await response.arrayBuffer();
    return new Uint8Array(arrayBuffer);
}

const getPetaloWithLink = (petalos, linkName) => {
    let petalo = null;
    petalos.forEach(p => {
        if (p.linkName === linkName) {
            petalo = p;
        } else if (p.subPetalos) {
            const subPetalo = getPetaloWithLink(p.subPetalos, linkName);
            if (subPetalo) {
                petalo = subPetalo;
            }
        }
    });
    return petalo;
};

// historial: array de links (el del PDF normal, o lo trabajado debajo de un punto de un apartado)
const getListOfPetalos = (historial) => {
    let petalosArray = [];
    let ramifiArray = [];

    console.log("COMENZANDO VER HISTORIAL");

    if (historial) {
        const { historyArrayOrden, ramiLinks } = ordenarPetalo(historial.map(item => item.replace("/circulo-base/", "")));

        ordenarRamiLinks(ramiLinks)


        ramiLinks.forEach(rami => {
            const indexRamificar = rami.indexOf("ramificar");
            if (indexRamificar !== -1) {
                const primeros = rami.slice(0, indexRamificar + 1);
                console.log("PRIMEROS " + primeros);
                const resto = rami.slice(indexRamificar + 1);
                console.log("RESTO " + resto);

                const restoOrdenado = OrdenarFuenteByVidas(resto);

                rami.splice(0, rami.length, ...primeros, ...restoOrdenado);
            }
        });
        console.log("RAMILINKS");
        console.log(ramiLinks)
        // Los convierte a cada link en objeto petalo.
        let correcciones = 0;
        const getObjectOfLink = (link) => {
            let p;
            if (link === "correccion") {
                // Verificar si la corrección abre o cierra
                p = { title: ((correcciones % 2) === 0) ? "CORRECCIONOPEN" : "CORRECCIONCLOSE" }

                correcciones++;
            } else {
                // separar base y texto SIEMPRE (aunque p exista sin fieldText)
                const [base, ...rest] = link.split(':');
                p = getPetaloWithLink(petalos, base || link);
                if (!p) return;
                p = { ...p }; // clonar antes de tocar

                if (rest.length) {
                    const tf = rest.join(':');
                    
                    if (p.separate) {
                        
                        p.textField = tf;
                    } 
                    else if (isStringInCorrecciones(historyArrayOrden, link)) {
                        
                        p.textField = tf; // reemplazo dentro de corrección
                    } 
                    else {
                        
                        p.textField = p.textField ? `${p.textField}:${tf}` : tf; // acumular en el clon
                    }
                }

            }
            return { ...p }
        }

        //CONSIGUE EL OBJETO PETALO DE CADA LINK DE CADA PETALO.
        historyArrayOrden.forEach((link) => {
            console.log("LINK ", link);

            const p = getObjectOfLink(link);
            if (!p) return;

            const enCorreccion = isStringInCorrecciones(historyArrayOrden, link);
            const key = p.linkName || "";
            const idx = petalosArray.findIndex(item => item.linkName === key);

            // Helper para acumular texto (a:b:c); las Cajas mágicas (JSON) se juntan una por renglón
            const acc = (prev, val) => (prev ? `${prev}${p.cajaMagica ? "\n" : ":"}${val}` : val);

            if (
                idx !== -1 &&         // ya existe ese pétalo en el array
                p.textField &&        // viene nuevo texto
                !enCorreccion &&      // (si querés acumular también en corrección, quitá esta condición)
                !key.includes("petalo-5/13") // vidas pasadas: cada vida va por separado, no se junta con la anterior
            ) {
                // ✅ MERGE en vez de reemplazar/borrar
                const prev = petalosArray[idx];
                petalosArray[idx] = {
                ...prev,
                ...p,
                textField: acc(prev.textField, p.textField),
                };
            } else {
                // Alta normal: no existe aún, o estamos en corrección, o casos especiales
                if (!key || idx === -1 || key.includes("petalo-5/13") || enCorreccion) {
                petalosArray.push(p);
                }
            }
        });



        let x = 0;
        console.log(ramiLinks);

        ramiLinks.forEach((rami) => {
        let ramificando = false;
        const seenBase = new Set(); // bases ya agregadas en ESTA ramificación (sin :texto)
        let lastRoot = null;        // 👈 nuevo: para trackear la raíz (ej: petalo-7)
        
        rami.forEach((link) => {
            let p;
            if (link === "ramificar") {
            p = { title: ramificando ? "RAMIFICARCLOSE" : "RAMIFICAROPEN" };
            ramificando = !ramificando;
            lastRoot = null; // 👈 resetea al abrir/cerrar rama

            } else {
            p = getObjectOfLink(link);
            }

            if (!p) return;

            // Marcadores visuales de apertura/cierre: siempre se agregan
            if (p.title === "RAMIFICAROPEN" || p.title === "RAMIFICARCLOSE") {
            ramifiArray.push(p);
            return;
            }

            const baseName = ((p.linkName || "")).split(":")[0];   // ej: "petalo-3/2/2/8"
            const inCorreccion = isStringInCorrecciones(rami, link);

            // 👇 NUEVO BLOQUE: inserta el padre antes del primer hijo de cada raíz
            if (p.linkName) {
                const root = p.linkName.split("/")[0]; // ej: "petalo-7"
                if (root && root !== lastRoot) {
                    const parent = getPetaloWithLink(petalos, root);
                    if (parent) {
                        ramifiArray.push({ ...parent });
                    }
                    lastRoot = root;
                }
            }
            
            
            // Si no hay baseName (obj sin linkName) lo agrego igual
            if (!baseName) {
            ramifiArray.push(p);
            return;
            }

            // Si aún no agregué esta base en ESTA ramificación, o es un caso especial
            // (vidas pasadas petalo-5/13) o viene desde corrección, lo agrego.
            if (!seenBase.has(baseName) || baseName.includes("petalo-5/13") || inCorreccion) {
            ramifiArray.push(p);
            seenBase.add(baseName);
            return;
            }

            // Si ya estaba esa base y ahora viene una versión con textField (más “rica”),
            // reemplazo la anterior por esta.
            if (p.textField && !inCorreccion) {
            ramifiArray = ramifiArray.filter(
                (item) => ((item.linkName || "").split(":")[0]) !== baseName
            );
            ramifiArray.push(p);
            // seenBase ya la tenía marcada
            return;
            }

            // Si ya estaba y no trae nada nuevo, no hago nada.
        });

        x++;
        });
    }

    petalosArray = agruparVidasPasadas(petalosArray);
    ramifiArray = agruparVidasPasadas(ramifiArray);

    console.log("HISTORIAL", petalosArray);
    console.log("RAMIFICACIONES", ramifiArray);
    return { petalosArray, ramifiArray };
}

// ── VIDAS PASADAS (petalo-5/13): cada vida va por separado ("VIDA PASADA 1", "VIDA PASADA 2"…) y dentro de
// cada vida las opciones del mismo título se juntan en un solo bloque con viñetas:
//   INDIVIDUOS INVOLUCRADOS:  - MADRE  - ESPOSO
// Una vida empieza en "RECREACION DE VIDAS PASADAS" (petalo-5/13/1) y sigue mientras haya pasos de petalo-5/13/...
const esPasoDeVida = (p) => (p.linkName || "").startsWith("petalo-5/13/");
const separarRenglones = (texto) => (texto || "").split(/\n|:/).map(l => l.trim()).filter(Boolean);

const renglonesDeVida = (p) => {
    if (p.onlyTitleP) return { titulo: p.titlePage, renglones: separarRenglones(p.textField) };
    if (p.onlyT) return { titulo: p.title, renglones: p.textField ? separarRenglones(p.textField) : [p.text] };
    return { titulo: p.title, renglones: [p.text, ...separarRenglones(p.textField)].filter(Boolean) };
};

const agruparVidasPasadas = (lista) => {
    // 1) partir en vidas
    const resultado = [];
    const vidas = [];
    let vidaActual = null;
    lista.forEach(p => {
        if (!esPasoDeVida(p)) {
            vidaActual = null;
            resultado.push(p);
            return;
        }
        if (!vidaActual || p.linkName === "petalo-5/13/1") {
            vidaActual = { pasos: [] };
            vidas.push(vidaActual);
            resultado.push(vidaActual); // se reemplaza abajo por sus bloques
        }
        vidaActual.pasos.push(p);
    });
    if (!vidas.length) return lista;

    // 2) cada vida: título numerado (si hay más de una) + un bloque por título, en el orden en que aparecieron
    return resultado.flatMap(item => {
        if (!item.pasos) return [item];
        const grupos = [];
        item.pasos
            .filter(p => !(p.subPetalos && p.subPetalos.length)) // B, C, D… son solo navegación, no se imprimen
            .forEach(p => {
                const { titulo, renglones } = renglonesDeVida(p);
                const grupo = grupos.find(g => g.title === titulo);
                if (grupo) grupo.renglones.push(...renglones);
                else grupos.push({ linkName: p.linkName, title: titulo, renglones: [...renglones], vidaGrupo: true });
            });
        const numero = vidas.indexOf(item) + 1;
        return vidas.length > 1 ? [{ vidaTitulo: `VIDA PASADA ${numero}`, primera: numero === 1 }, ...grupos] : grupos;
    });
};

const ordenarPetalo = (historyArray) => {

    //PRIMER PASO DE LA CADENA. RECORRE TODO EL HISTORIAL Y SEPARA EN DISTINTOS PETALOS, ADEMAS DE EN RAMIFICACIONES
    //LUEGO LLAMA AL METODO PARA ORDENAR CADA PETALO (EN CASO DE FUENTE 5 HACE UNA EXEPCION PARA VIDAS PASADAS)

    console.log("HISTOY ARRAY", historyArray)
    const petalos = {
        1: ["petalo-1"],
        2: ["petalo-2"],
        3: ["petalo-3"],
        4: ["petalo-4"],
        5: ["petalo-5"],
        6: ["petalo-6"],
        7: ["petalo-7"]
    }

    let ramificacion = []
    const ramiLinks = []

    let lastPetalo = 1; //ES PARA IDENTIFICAR EN QUE ARRAY PONERLO (DEPENDE EL NUMERO DEL PETALO)

    let ramificando = false;

    let correccion = false;

    historyArray.forEach(link => {
        if ((link === "/petalo-1") || (link === "/petalo-2") || (link === "/petalo-3") || (link === "/petalo-4") || (link === "/petalo-5") || (link === "/petalo-6") || link === ("/petalo-7"))
            return;

        if (link === "ramificar") {
            ramificacion.push(link);

            if (ramificando) {
                ramiLinks.push([...ramificacion])
                ramificacion = []
            }

            ramificando = !ramificando
            return;
        } else if (link === "correccion") {
            if (ramificando)
                ramificacion.push(link)
            else
                petalos[3].push("correccion")
            correccion = !correccion;
            return;
        }
        else if (ramificando) {
            ramificacion.push(link)
            return;
        }

        const match = link.match(/petalo-(\d+)/);

        const number = match ? parseInt(match[1], 10) : null;

        if (correccion) {
            if (ramificando)
                ramificacion.push(link)
            else
                petalos[lastPetalo].push(link)
        } else {
            petalos[number].push(link)
            lastPetalo = number;
        }
    })

    console.log(petalos)
    console.log(JSON.stringify(ramiLinks))
    console.log(ramiLinks)

    const historyArrayOrden = []


    //RECORRE TODOS LOS PETALOS Y LOS ORDENA UNO POR UNO.
    for (let i = 1; i < 8; i++) {
        if (petalos[i].length === 1)
            continue

        if (i === 5) {
            console.log("ORDENADO VIDAS: " + OrdenarFuenteByVidas(petalos[i]))

            OrdenarFuenteByVidas(petalos[i]).forEach(link => {
                historyArrayOrden.push(link)
            })
        }
        else {
            console.log("SIN ORDENAR " + petalos[i])
            console.log("ORDENADO: " + OrdenarFuente(petalos[i]))
            OrdenarFuente(petalos[i]).forEach(link => {
                historyArrayOrden.push(link)
            })
        }
    }

    return { historyArrayOrden, ramiLinks };
}


const ordenarRamiLinks = (ramiLinks) => {
    ramiLinks.forEach(ramificacion => {

        // ramificaciones cortas (1-2 pasos) o con un paso que no es un pétalo (ej. "/petalo-3") no tienen que romper el PDF
        const toCheck = ramificacion[2];
        const petaloToCheck = toCheck ? getPetaloWithLink(petalos, toCheck.split(":")[0]) : null;

        ramificacion.splice(0, 1);

        // Verificar el pétalo en la posición 3 antes de hacer el splice

        if (petaloToCheck && petaloToCheck.title.length === 1) {
            ramificacion.splice(3, 0, "ramificar");
        }
        else
            ramificacion.splice(2, 0, "ramificar");

    });
}

const OrdenarFuenteByVidas = (links, sort) => {

    //ORDENA LOS PETALOS Y LAS VIDAS PASADAS
    const linksWithOutVidas = []
    const vidasPasadas = []

    let startLink;
    let vidasp = false;
    let vidasPasadasPetalos = [];

    let x = 0;
    links.forEach(link => {
        x++;
        if (link.includes("petalo-5/13/1:")) {
            //APERTURA Y CIERRE DE LAS VIDAS PASADAS
            if (vidasp) {
                console.log("VIDA PASADA FINALIZADA", vidasPasadasPetalos);
                vidasPasadas.push({
                    startLink: startLink,
                    vidasPasadasPetalos: vidasPasadasPetalos
                })
                vidasPasadasPetalos = []
            }

            vidasp = true;
            startLink = link;
            linksWithOutVidas.push(link)
            return;
        } else if (vidasp && (!link.includes("petalo-5/13") || (x === links.length))) {
            //CIERRE EN CASO DE NO IR AL INICIO.
            console.log("VIDA PASADA FINALIZADA", vidasPasadasPetalos);
            vidasp = false;
            vidasPasadas.push({
                startLink: startLink,
                vidasPasadasPetalos: vidasPasadasPetalos
            })
            vidasPasadasPetalos = []
        }

        if (!vidasp) {
            linksWithOutVidas.push(link)
        }
        else {
            if (link !== "petalo-5/13")
                vidasPasadasPetalos.push(link)
        }
    })

    const fuenteOrdenada = OrdenarFuente(linksWithOutVidas); //UTILIZA EL ORDENAR FUENTE COMO LAS DEMAS Y LUEGO LES AGREGA LAS VIDAS PASADAS

    return vidasPasadas.length > 0 ? putVidasPasadas(vidasPasadas, fuenteOrdenada) : fuenteOrdenada;
}


//ORDENA LOS PETALOS DE LA FUENTE (EXCEPTO VIDAS PASADAS)
const OrdenarFuente = (links) => {
    // BUSCO TODAS LAS CORRECCIONES Y LAS GUARDO EN UN ARRAY APARTE , MIENTAS QUE LOS DEMAS LINKS LOS GUARDO EN OTRO ARRAY
    const linksWithOutCorreciones = [];
    let antLink;

    const correcciones = [];
    let correccion = false;
    let correccionPetalos = [];

    links.forEach(link => {
        if (link === "correccion") {
            if (correccion) {
                correcciones.push({
                    antLink: antLink,
                    correccionPetalos: dedupeLinksByBase(correccionPetalos)
                })
                correccionPetalos = []
            }
            else
                antLink = linksWithOutCorreciones[linksWithOutCorreciones.length - 1];

            correccion = !correccion;
        } else if (correccion) {
            correccionPetalos.push(link);
        } else linksWithOutCorreciones.push(link);
    });

    // ORDENAR LOS LINKS SIN CORRECCIONES, MANTENIENDO "petalo-3/3" AL FINAL
    const petaloEspecial = [];
    const linksNormales = [];

    
    console.log("Links sin correcciones:", linksWithOutCorreciones);
    linksWithOutCorreciones.forEach(link => {
        const base = getBaseFromLink(link); // <-- usamos la base
        if (base === "petalo-3/3") {
            petaloEspecial.push(link);      // cualquier variante: con o sin :texto
        } else {
            linksNormales.push(link);
        }
    });

    // Ordenar solo los PETALOS normales
    linksNormales.sort(sortArray);
    // Combinar los arrays: primero los normales ordenados, luego los especiales al final
    const linksOrdenados = [...linksNormales, ...petaloEspecial];
    console.log("Links finales ordenados:", linksOrdenados);
    
    
    // ⚠️ NUEVO: Ordenar los elementos dentro de cada corrección
    correcciones.forEach(correccion => {
    // Arrays para los pétalos prioritarios y los demás especiales
    const petalosPrioritarios = [];
    const otrosEspeciales = [];
    const elementosNormales = [];

    correccion.correccionPetalos.forEach(elemento => {
        if (
            elemento.startsWith("petalo-3/3/1/") ||
            elemento.startsWith("petalo-3/3/2/") ||
            elemento.startsWith("petalo-3/3/3/")
        ) {
            petalosPrioritarios.push(elemento);
        } else if (elemento.startsWith("petalo-3/3/")) {
            otrosEspeciales.push(elemento);
        } else {
            elementosNormales.push(elemento);
        }
    });

    // Ordenar los prioritarios por el número final (1, 2, 3)
    petalosPrioritarios.sort((a, b) => {
        const numA = parseInt(a.split('/')[3]);
        const numB = parseInt(b.split('/')[3]);
        return numA - numB;
    });

    // Ordenar otros especiales por el número final
    otrosEspeciales.sort((a, b) => {
        const numA = parseInt(a.split('/')[3]);
        const numB = parseInt(b.split('/')[3]);
        return numA - numB;
    });

    // Ordenar normales
    elementosNormales.sort(sortArray);

    // Combinar: prioritarios arriba, luego otros especiales, luego normales
    correccion.correccionPetalos = [
        ...petalosPrioritarios,
        ...otrosEspeciales,
        ...elementosNormales
    ];
    
    // 🛡 Limpieza final por si todavía quedó algún duplicado
    correccion.correccionPetalos = dedupeLinksByBase(correccion.correccionPetalos);
 });

    console.log("🔧 Correcciones ordenadas:", correcciones);
    console.log("🔧 Links sin correcciones:", linksOrdenados);
    return putCorrecciones(correcciones, Array.from(new Set(linksOrdenados)))
}


const sortArray = (a, b) => {
    const parsePath = (str) => {
        const parts = str.split(':');
        const numericPath = parts[0].split('/').map(part => {
            if (part.startsWith('petalo-')) {
                return part.split('-')[1];
            }
            return part;
        }).map(Number);
        const label = parts[1] ? parts[1] : "";
        return { numericPath, label };
    };

    const pathA = parsePath(a);
    const pathB = parsePath(b);

    // First compare the numeric paths
    for (let i = 0; i < Math.max(pathA.numericPath.length, pathB.numericPath.length); i++) {
        const partA = pathA.numericPath[i] !== undefined ? pathA.numericPath[i] : -Infinity;
        const partB = pathB.numericPath[i] !== undefined ? pathB.numericPath[i] : -Infinity;

        if (partA !== partB) {
            return partA - partB;
        }
    }

    // If numeric paths are the same, compare the labels if they exist
    if (pathA.label !== pathB.label) {
        return pathA.label.localeCompare(pathB.label);
    }

    return 0;
};

const putCorrecciones = (correcciones, arrayWithOutCorrecciones) => {
    let newArray = [...arrayWithOutCorrecciones];
    correcciones.forEach(correccion => {
        console.log("🔧 Insertando corrección ordenada para", correccion.antLink, ":", correccion.correccionPetalos);
        newArray.push("correccion", ...correccion.correccionPetalos, "correccion");
    });
    console.log("🔧 putCorrecciones resultado:", newArray);
    return newArray;
}

const putVidasPasadas = (vidasPasadas, arrayWithOutVidas) => {
    let newArray = [];
    arrayWithOutVidas.forEach(link => {
        newArray.push(link)
        console.log("EN EL LINK " + link + " HAY " + vidasPasadas.length)
        vidasPasadas.forEach(vida => {
            console.log("EN EL LINK " + link + " COMPARANDO CON " + vida.startLink)
            if (vida.startLink === link) {
                console.log("ENCONTRO LA VIDA ORDENANDO")
                vida.vidasPasadasPetalos.forEach(vidaP => newArray.push(vidaP))
            }
        })
    })
    return newArray;
}

const isStringInCorrecciones = (array, targetString) => {
   let inCorreccion = false;
   
  for (let i = 0; i < array.length; i++) {
    const item = array[i];

    if (item === "correccion") {
      // Si hay dos 'correccion' seguidas => cierre + apertura (no cambia el estado neto)
      if (array[i + 1] === "correccion") {
        i++;                // consumir la segunda
        continue;           // estado inCorreccion queda igual
      }
      inCorreccion = !inCorreccion; // toggle normal
      continue;
    }

    if (inCorreccion && item === targetString) {
      return true;
    }
  }

  return false;
};

// Devuelve la parte "base" del link, sin el texto a la derecha de los :
const getBaseFromLink = (link) => (link || "").split(':')[0];


// Paso el Array de links y devuelve otro sin duplicados por base
// Elimina duplicados por base (petalo-3/3/1/2) dejando, si es posible,
// la versión que tenga texto (petalo-3/3/1/2:algo)
const dedupeLinksByBase = (links) => {
    const result = [];
    const indexByBase = new Map();

    links.forEach(link => {
        const base = getBaseFromLink(link);
        const hasText = (link || "").includes(':');

        if (!indexByBase.has(base)) {
            indexByBase.set(base, result.length);
            result.push(link);
        } else {
            const idx = indexByBase.get(base);
            const existing = result[idx];
            const existingHasText = existing.includes(':');

            // Si el nuevo tiene texto y el viejo no, reemplazo
            if (hasText && !existingHasText) {
                result[idx] = link;
            }
            // Si ambos tienen texto, dejo el primero (o podrías combinar, pero no hace falta)
        }
    });

    return result;
};

// ── APARTADOS ───────────────────────────────────────────────────────
// Agrupa lo trabajado dentro de un apartado: cada punto (link del apartado) con lo de círculo base que se hizo
// después de tocarlo. Los puntos van en el orden en que se tocaron; solo se agrupan por rama principal
// (Femenino / Masculino, Conexión / Desbloqueo), siempre en ese orden. Si un punto se toca de nuevo, aparece
// otra vez con lo trabajado esa vez. Lo hecho antes de tocar un punto va primero.
const agruparApartado = (historial, apartado) => {
    const datos = DATOS_APARTADO[apartado];
    const grupos = [{ link: null, recorridos: [] }];
    const ramas = crearRepartidorDeRamas(); // una rama que cruza de un punto a otro se cierra y se reabre
    for (const item of historial) {
        const deApartado = apartadoDelLink(item);
        const actual = grupos[grupos.length - 1];
        if (deApartado === apartado) {
            const link = item.slice(1); // "/fertilidad/1/2" -> "fertilidad/1/2"
            if (link !== actual.link) {
                ramas.cambiarDeParte(actual.recorridos);
                grupos.push({ link, recorridos: [] });
            }
        } else if (!deApartado) {
            ramas.agregar(actual.recorridos, item);
        }
    }

    const rama = (link) => Number(link.split("/")[1]); // "fertilidad/2/1/3" -> 2 (Masculino)
    const ultimaVez = new Map(grupos.map((g, i) => [g.link, i]));

    return grupos
        .map((g, i) => {
            const recorridos = tieneContenidoCirculoBase(g.recorridos) ? g.recorridos : [];
            if (g.link === null) return { link: null, recorridos };
            const nodo = getPetaloWithLink(datos, g.link);
            // un punto tocado de nuevo sin haber trabajado nada la vez anterior no se repite vacío
            const repetidoVacio = !recorridos.length && ultimaVez.get(g.link) !== i;
            return nodo && !repetidoVacio && { link: g.link, nodo, recorridos, encabezado: encabezadoDe(datos, g.link) };
        })
        // las preguntas siempre van; las ruedas intermedias (Femenino, Exploración...) solo si se trabajó algo debajo
        .filter(g => g && (g.link === null ? g.recorridos.length : (!g.nodo.subPetalos || g.recorridos.length)))
        // por rama principal (sort estable: dentro de cada rama queda el orden en que se tocaron)
        .sort((a, b) => (a.link === null ? 0 : rama(a.link)) - (b.link === null ? 0 : rama(b.link)));
};

// "fertilidad/1/1/2/3" -> "Femenino – Exploración personal y familiar" (primer y último nivel por encima del punto)
const encabezadoDe = (datos, link) => {
    const partes = link.split("/");
    const titulos = [];
    for (let i = 2; i < partes.length; i++) {
        const nodo = getPetaloWithLink(datos, partes.slice(0, i).join("/"));
        if (nodo) titulos.push(nodo.title);
    }
    if (!titulos.length) return null;
    return [...new Set([titulos[0], titulos[titulos.length - 1]])].join(" – ");
};

// ── DESCARGA ("Guardar como PDF") ───────────────────────────────────
// Un PDF por cada cosa trabajada en la sesión (estén cerrados o no los apartados):
//  - círculo base: si no se usó ningún apartado (el PDF de siempre) o si hubo trabajo fuera de ellos
//  - Fertilidad / Dinero: si se tocó algún punto o se trabajó círculo base dentro de ellos
// Si un PDF falla, los demás se descargan igual. Devuelve { fallidos: [nombres] }.
// Mientras se generan no arranca otra descarga encima (comparten el estado de dibujo, ej. prevBloque).
let generandoPDFs = false;
const generarPDFs = async () => {
    if (generandoPDFs) return { fallidos: [] };
    generandoPDFs = true;
    try {
        const { normal, porApartado } = separarHistorial(leerHistorial());
        const apartados = Object.keys(porApartado).filter(k =>
            porApartado[k].some(item => apartadoDelLink(item) === k) || tieneContenidoCirculoBase(porApartado[k]));

        const descargas = [];
        if (!apartados.length || tieneContenidoCirculoBase(normal)) descargas.push([normal, null]);
        apartados.forEach(k => descargas.push([porApartado[k], k]));

        const fallidos = [];
        for (const [i, [items, apartado]] of descargas.entries()) {
            if (i > 0) await new Promise(res => setTimeout(res, 700)); // el navegador corta descargas simultáneas
            try {
                await createAndSendPDF(items, apartado);
            } catch (e) {
                console.error("No se pudo generar el PDF " + (apartado || "de círculo base"), e);
                fallidos.push(apartado ? APARTADOS[apartado].nombre : "Círculo base");
            }
        }
        return { fallidos };
    } finally {
        generandoPDFs = false;
    }
};

export default generarPDFs;