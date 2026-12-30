// Generado a partir del PDF "LIBERACIÓN DE CARGAS POST SESIÓN GÉNESIS".
// Mismo formato que las interferencias: rueda numerada -> PetalosTemplate, hoja -> FinalPageTemplate.
// Solo se lee: no va al historial ni al PDF. Se entra desde el panel lateral (Liberación de cargas).
const PUNTOS = [
    ["Transferencia energética del consultante hacia el terapeuta", "ANULAR"],
    ["Resonancia con las estructuras del consultante", "ANULAR"],
    ["Acumulación de cargas energéticas de sesiones anteriores", "ANULAR"],
    ["Anclajes energéticos entre terapeuta y consultante", "ANULAR"],
    ["Interferencias energéticas externas", "ANULAR"],
    ["Identificación inconsciente con las emociones y dolencias del consultante", "ANULAR"],
    ["Permanencia de la conexión energética post sesión", "ANULAR"],
    ["Congestión y estancamiento energético", "CORREGIR"],
    ["Sobrecarga del campo energético personal", "CORREGIR"],
    ["Permeabilidad del campo áurico", "CORREGIR"],
    ["Centros y canales energéticos (chakras y meridianos)", "ARMONIZAR"],
    ["Frecuencia vibratoria personal", "ARMONIZAR"],
    ["Desgaste y agotamiento energético", "CORREGIR"],
    ["Energía vital y reservas energéticas personales", "ACTIVAR"],
    ["Protección y resguardo del campo energético", "ACTIVAR"],
    ["Enraizamiento y conexión con la Tierra", "ACTIVAR"],
    ["Conexión con la propia esencia y la fuente universal", "ACTIVAR"],
    ["Límites energéticos personales", "INCORPORAR"],
    ["Apego al proceso y al resultado de la sesión", "ANULAR"],
    ["Cargas y responsabilidades ajenas", "ANULAR"],
    ["Neutralidad terapéutica y desapego emocional", "INCORPORAR"],
    ["Campo energético del espacio terapéutico", "ARMONIZAR"],
    ["Equilibrio físico, emocional, mental y espiritual del terapeuta", "ARMONIZAR"],
    // cierre del PDF: queda como último número
    ["Intención de cierre Génesis®", "Desde la intención y el amor, libero todo aquello que no me pertenece, recupero mi equilibrio energético y permanezco en conexión con mi propia esencia."],
];

const comun = { image: "fondoG5D", iconCenter: "simbolo-interferencias", tipo: "interferencia" };

const cargas = [
    {
        ...comun,
        linkName: "cargas",
        title: "LIBERACIÓN DE CARGAS POST SESIÓN",
        imagenCentro: "cargas/liberacion-cargas.webp", // el sello ocupa todo el centro (images/simbolos/)
        subPetalos: PUNTOS.map(([titleText, desc], i) => ({
            ...comun,
            linkName: `cargas/${i + 1}`,
            titlePage: "Liberación de cargas post sesión",
            titleText,
            desc,
        })),
    },
];

module.exports = { cargas };
