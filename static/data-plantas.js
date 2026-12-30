// Generado a partir del PDF "LECTURA GÉNESIS® – PLANTAS".
// Apartado con PDF propio (ver src/components/apis/apartados.js); se arma con static/crear-apartado.js.
const { crearApartado } = require("./crear-apartado");

const plantas = crearApartado({
    clave: "plantas",
    titulo: "LECTURA GÉNESIS – PLANTAS",
    fondo: "fondo-plantas",
    categorias: [
        ["Suelo y raíces", [
            "¿El suelo presenta problemas de drenaje o compactación?",
            "¿Existe un desequilibrio en el pH del suelo?",
            "¿Existe una falta de materia orgánica o microorganismos benéficos?",
            "¿Las raíces presentan daños, pudrición o dificultades para desarrollarse?",
            "¿Necesita un trasplante o renovación del suelo?",
            "¿Necesita estimular el crecimiento de nuevas raíces?",
        ]],
        ["Riego y condiciones ambientales", [
            "¿Presenta exceso o falta de riego?",
            "¿La calidad del agua afecta su desarrollo?",
            "¿Recibe demasiada o insuficiente luz solar?",
            "¿Las temperaturas o corrientes de aire afectan su bienestar?",
            "¿Necesita mejorar la humedad o ventilación ambiental?",
            "¿Necesita ser reubicada en un entorno más favorable?",
        ]],
        ["Nutrición y minerales", [
            "¿Presenta deficiencias nutricionales?",
            "¿Necesita incorporar fertilizantes naturales?",
            "¿Necesita incorporar nitrógeno?",
            "¿Necesita incorporar fósforo?",
            "¿Necesita incorporar potasio?",
            "¿Necesita incorporar otros minerales: calcio, magnesio, hierro, zinc, etc.?",
            "¿Presenta exceso de fertilizantes, sales o sustancias tóxicas?",
        ]],
        ["Enfermedades y plagas", [
            "¿Presenta alguna enfermedad?",
            "¿Existe presencia de hongos?",
            "¿Existe presencia de bacterias o virus?",
            "¿Existe presencia de insectos, ácaros u otras plagas?",
            "¿Presenta daños provocados por sustancias químicas o contaminantes?",
            "¿Necesita una limpieza física o tratamiento específico?",
        ]],
        ["Crecimiento, floración y fructificación", [
            "¿Presenta dificultades en su crecimiento y desarrollo?",
            "¿Presenta dificultades en la circulación de savia?",
            "¿Necesita poda o fortalecimiento de su estructura?",
            "¿Presenta dificultades para florecer?",
            "¿Presenta dificultades en la polinización?",
            "¿Presenta dificultades para producir o madurar frutos?",
            "¿Necesita un período de reposo o recuperación?",
            "¿Se beneficiaría con la presencia de otras plantas aliadas?",
        ]],
    ],
});

module.exports = { plantas };
