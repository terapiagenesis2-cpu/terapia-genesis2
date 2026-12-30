// Generado a partir del PDF "ARBOL GENEOLOGICO GENESIS".
// Mismo formato que las interferencias: rueda con subPetalos -> PetalosTemplate, hoja -> FinalPageTemplate.
// Solo se lee: no va al historial ni al PDF. Se entra desde el panel lateral (Árbol genealógico).
// A y B: rueda numerada como Quantum Raíz (1 a 18) con cada ancestro del linaje.
const MATERNO = [
    "MADRE",
    "ABUELO MATERNO A",
    "ABUELA MATERNA B",
    "BISABUELO MAT (padre del abuelo materno) A",
    "BISABUELA MAT (madre del abuelo materno) A",
    "BISABUELO MAT (padre de la abuela materno) B",
    "BISABUELA MAT (madre de la abuela materno) B",
    "TATARABUELO MAT (padre del bisabuelo materno) A",
    "TATARABUELA MAT (madre del bisabuelo materno) A",
    "TATARABUELO MAT (padre de la bisabuela materno) B",
    "TATARABUELA MAT (madre de la bisabuela materno) B",
    "TATARABUELO MAT (padre del bisabuelo materno) A",
    "TATARABUELA MAT (madre del bisabuelo materno) A",
    "TATARABUELO MAT (padre de la bisabuela materno) B",
    "TATARABUELA MAT (madre de la bisabuela materno) B",
    "MAS ATRÁS",
    "TIOS/AS MATERNOS",
    "PRIMOS/AS MATERNOS",
];

const PATERNO = [
    "PADRE",
    "ABUELO PATERNO A",
    "ABUELA PATERNA B",
    "BISABUELO PAT (padre del abuelo paterno) A",
    "BISABUELA PAT (madre del abuelo paterno) A",
    "BISABUELO PAT (padre de la abuela paterna) B",
    "BISABUELA PAT (madre de la abuela paterna) B",
    "TATARABUELO PAT (padre del bisabuelo paterno) A",
    "TATARABUELA PAT (madre del bisabuelo paterno) A",
    "TATARABUELO PAT (padre de la bisabuela paterna) B",
    "TATARABUELA PAT (madre de la bisabuela paterna) B",
    "TATARABUELO PAT (padre del bisabuelo paterno) A",
    "TATARABUELA PAT (madre del bisabuelo paterno) A",
    "TATARABUELO PAT (padre de la bisabuela paterna) B",
    "TATARABUELA PAT (madre de la bisabuela paterna) B",
    "MAS ATRÁS",
    "TIOS/AS PATERNOS",
    "PRIMOS/AS PATERNOS",
];

const comun = { image: "fondoG5D", iconCenter: "arbol", tipo: "arbol" };

const linaje = (numero, letra, titulo, colorBorder, ancestros) => ({
    ...comun,
    linkName: `arbol/${numero}`,
    index: numero - 1,
    title: letra,
    titlePage: titulo,
    colorBorder,
    subPetalos: ancestros.map((ancestro, i) => ({
        ...comun,
        linkName: `arbol/${numero}/${i + 1}`,
        titlePage: titulo,
        titleText: ancestro,
    })),
});

const arbol = [
    {
        ...comun,
        linkName: "arbol",
        title: "ÁRBOL GENEALÓGICO",
        imagenCentro: "arbol/arbol-genealogico.webp", // el sello ocupa todo el centro (images/simbolos/)
        noNumbers: true,
        subPetalos: [
            linaje(1, "A", "LINAJE MATERNO", "red", MATERNO),
            linaje(2, "B", "LINAJE PATERNO", "blue", PATERNO),
        ],
    },
];

module.exports = { arbol };
