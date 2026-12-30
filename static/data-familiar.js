// Generado a partir del PDF "MODULO SISTEMA FAMILIAR".
// Apartado con PDF propio (ver src/components/apis/apartados.js); se arma con static/crear-apartado.js.
// En el PDF los puntos de cada bloque van con letras (A, B, C...); acá son la rueda numerada (1, 2, 3...).
const { crearApartado } = require("./crear-apartado");

const familiar = crearApartado({
    clave: "familiar",
    titulo: "SISTEMA FAMILIAR",
    fondo: "fondo-familiar",
    categorias: [
        ["Energía paterna – Función de sostén y protección", [
            "¿Esta energía se expresa con presencia y coherencia dentro del sistema?",
            "¿La función protectora se extiende al núcleo completo o está fragmentada?",
            "¿Qué significado interno tiene ocupar este rol?",
            "¿Existe un verdadero deseo de sostener esta función?",
            "¿Cómo es percibida esta energía por los demás integrantes?",
            "¿Se siente reconocida y respetada dentro del sistema?",
            "¿Existe sensación de exclusión o rechazo?",
            "¿Hay desconexión o deseo de no pertenecer al núcleo familiar?",
        ]],
        ["Hijos/as en vínculo con la energía paterna", [
            "Vacío de sostén",
            "Falta de validación",
            "Déficit de respaldo emocional",
            "Sensación de no haber sido elegido/a",
            "Inseguridad ante el mundo",
            "Necesidad de romper o exagerar la protección",
            "Confusión en el tipo de vínculo establecido",
            "Falta de valoración",
            "Presencia de entornos agresivos o desregulados",
        ]],
        ["Energía materna – Función de nutrición emocional", [
            "¿Esta energía fluye de manera saludable?",
            "¿Está enfocada solo en los hijos o también en el vínculo de pareja?",
            "¿Qué representa internamente esta función?",
            "¿Existe deseo genuino de ejercerla?",
            "¿Cómo se manifiesta hacia el sistema?",
            "¿Se siente valorada y cuidada en este rol?",
            "¿Percibe rechazo o desvalorización?",
            "¿Hay desconexión del núcleo familiar?",
            "¿La maternidad se vive como peso o carga?",
        ]],
        ["Hijos/as en vínculo con la energía materna", [
            "Dependencia extrema",
            "Falta de afecto",
            "Sensación de invasión o anulación",
            "Desajuste entre lo que se recibe y lo que se necesita",
            "Rechazo del alimento emocional por vivirse como nocivo",
            "Sensación de no haber sido deseado/a",
            "Bloqueo emocional como mecanismo de defensa",
            "Vivirse como carga",
            "Deuda emocional permanente",
        ]],
        ["Vínculo de pareja dentro del sistema", [
            "¿Desde qué lugar me expreso dentro de esta relación?",
            "¿Qué representa esta unión a nivel inconsciente?",
            "¿Existe deseo genuino de compartir?",
            "¿La relación se vive como castigo o expiación?",
            "Conflictos recurrentes",
            "Presencia de amor y respeto",
            "Sensación de abandono o rechazo",
            "Conexión con la entidad energética que conforma la pareja",
        ]],
        ["Vínculo entre hermanos/as", [
            "Proyección mutua",
            "Significado interno de tener un par",
            "Percepción de equidad afectiva",
            "Comparaciones",
            "Celos",
            "Conflictos de jerarquía",
            "Rechazo del vínculo fraterno",
            "Conexión con la entidad que conforma la relación",
        ]],
        ["Influencias externas sobre el núcleo", [
            "¿Es armoniosa la relación de los adultos con su trabajo, vínculos y entorno social?",
            "¿Es armoniosa la relación de los hijos con el estudio, amistades y cultura?",
        ]],
        ["Energía de autoridad y límites", [
            "Violencia",
            "Gritos",
            "Castigos excesivos",
            "Ausencia de límites claros",
        ]],
    ],
});

module.exports = { familiar };
