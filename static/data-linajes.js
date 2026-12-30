// Generado a partir del PDF "SANANDO LINAJES GÉNESIS".
// Apartado con PDF propio (ver src/components/apis/apartados.js); se arma con static/crear-apartado.js.
const { crearApartado } = require("./crear-apartado");

const CATEGORIAS = [
    ["Relaciones y patrones familiares", [
        "¿Estás cargando con creencias limitantes heredadas de tu linaje?",
        "¿Repites patrones de sufrimiento de tus antepasados?",
        "¿Estás condicionado por mandatos o expectativas familiares?",
        "¿Repites situaciones conflictivas dentro de tu entorno familiar?",
        "¿Existen lealtades familiares inconscientes que limitan tu evolución?",
        "¿Sientes la necesidad de reparar o compensar la historia de algún antepasado?",
    ]],
    ["Relaciones interpersonales y sociales", [
        "¿Repites conflictos vinculares presentes en tu linaje?",
        "¿Tienes dificultades para tomar decisiones de manera autónoma?",
        "¿Existen patrones familiares que dificultan tu comunicación?",
        "¿Repites situaciones de rechazo, abandono o exclusión?",
        "¿Tienes dificultades para establecer límites saludables?",
        "¿Repites modelos de pareja o vínculos afectivos de tus antepasados?",
    ]],
    ["Trabajo, economía y prosperidad", [
        "¿Repites patrones de fracaso o inestabilidad laboral de tu linaje?",
        "¿Existen creencias familiares limitantes relacionadas con el dinero?",
        "¿Sientes resistencia para avanzar en tus proyectos personales o laborales?",
        "¿Existen mandatos familiares que condicionan tu desarrollo académico o profesional?",
        "¿Sientes culpa por prosperar más que tus antepasados?",
        "¿Repites patrones familiares de escasez, endeudamiento o pérdida económica?",
    ]],
    ["Estabilidad y orden en la vida cotidiana", [
        "¿Repites ciclos de desorganización presentes en tu linaje?",
        "¿Tienes dificultades para establecer rutinas saludables?",
        "¿Tienes dificultades para lograr estabilidad en tu hogar?",
        "¿Repites patrones familiares de inestabilidad emocional o material?",
        "¿Te resulta difícil sostener los logros alcanzados?",
    ]],
    ["Dependencias y vínculos energéticos", [
        "¿Existe un vínculo con tu madre o padre que limita tu autonomía emocional?",
        "¿Cargas con patrones de sobreprotección provenientes de tu linaje?",
        "¿Repites situaciones de dependencia o codependencia familiar?",
        "¿Existe algún conflicto vinculado a una figura femenina o masculina no reconocida en tu linaje?",
        "¿Asumes responsabilidades emocionales que pertenecen a otros miembros de tu familia?",
        "¿Sientes culpa al independizarte de tu sistema familiar?",
    ]],
    ["Memorias emocionales del linaje", [
        "¿Existen historias familiares de dolor o sufrimiento no elaboradas?",
        "¿Existen duelos no resueltos dentro de tu historia familiar?",
        "¿Repites patrones de miedo, culpa, tristeza o resentimiento?",
        "¿Existen antecedentes familiares de violencia, abuso o abandono que influyen en tus vínculos?",
        "¿Existen secretos familiares que condicionan tu identidad?",
        "¿Te identificas emocionalmente con el sufrimiento de algún antepasado?",
    ]],
    ["Pertenencia y orden familiar", [
        "¿Existen miembros excluidos, rechazados u olvidados dentro de tu linaje?",
        "¿Ocupas un rol familiar que no te corresponde?",
        "¿Has asumido el rol de padre o madre de tus propios padres?",
        "¿Existe un conflicto con tu sentido de pertenencia familiar?",
        "¿Tienes dificultades para aceptar tu origen familiar?",
        "¿Sientes que debes sufrir para pertenecer a tu familia?",
    ]],
    ["Identidad, libertad y evolución personal", [
        "¿Tienes miedo de vivir una vida diferente a la de tus antepasados?",
        "¿Renuncias a tus deseos para satisfacer expectativas familiares?",
        "¿Tienes dificultades para desarrollar tu propia identidad?",
        "¿Sientes culpa al elegir tu propio camino?",
        "¿Te permites ser feliz independientemente de la historia de tu linaje?",
        "¿Estás preparado para construir una historia diferente?",
    ]],
];

const linajes = crearApartado({
    clave: "linajes",
    titulo: "SANANDO LINAJES GÉNESIS",
    fondo: "fondo-linajes",
    categorias: CATEGORIAS,
});

module.exports = { linajes };
