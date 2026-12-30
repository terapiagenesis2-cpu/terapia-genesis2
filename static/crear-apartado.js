// Apartados armados como "categorías con preguntas" (Sanando linajes, Conseguir trabajo, Sistema familiar...).
// Mismo formato que data.js: rueda con subPetalos -> PetalosTemplate, hoja -> FinalPageTemplate.
//   - inicio: rueda de categorías A, B, C...
//   - cada categoría: rueda numerada con sus puntos (title se usa en el PDF)
// Un punto es el texto de la pregunta, o [título, descripción] cuando trae una explicación.

// hay 7 colores de esfera: a partir de la octava categoría se repiten
const COLORES = ["red", "orange", "yellow", "greenLight", "blueLight", "blue", "purple"];

const crearApartado = ({ clave, titulo, fondo, categorias }) => {
    const comun = { image: fondo, iconCenter: "simbolo-interferencias" };
    return [{
        ...comun,
        linkName: clave,
        title: titulo,
        noNumbers: true,
        subPetalos: categorias.map(([categoria, puntos], i) => ({
            ...comun,
            linkName: `${clave}/${i + 1}`,
            title: categoria,
            label: String.fromCharCode(65 + i), // A, B, C...
            titlePage: categoria,
            index: i,
            colorBorder: COLORES[i % COLORES.length],
            subPetalos: puntos.map((punto, j) => {
                const [title, text = ""] = [].concat(punto);
                return { ...comun, linkName: `${clave}/${i + 1}/${j + 1}`, titlePage: categoria, title, text };
            }),
        })),
    }];
};

module.exports = { crearApartado };
