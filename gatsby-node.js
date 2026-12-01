const fs = require('fs');
const path = require('path');
const {petalos,interferencias} = require("./static/data");
const {fertilidad} = require("./static/data-fertilidad");
const {dinero} = require("./static/data-dinero");

exports.createPages = async ({ actions }) => {
    const { createPage } = actions;
    const createdPages = [];
    function subPetalos (petalos) {
        petalos.forEach((petalo) => {
            const pagePath = `circulo-base/${petalo.linkName}`
            if (petalo.subPetalos) {
                let context = {linkName: petalo.linkName, title: petalo.title, image: petalo.image, iconCenter: petalo.iconCenter, subPetalos: petalo.subPetalos, noNumber: petalo.noNumbers, titlePage: petalo.titlePage,}
                createPage({
                    path: pagePath, // Define la ruta de la página
                    component: require.resolve('./src/components/templates/PetalosTemplate.js'), // Especifica la plantilla a utilizar
                    context: context,
                });
                createdPages.push(pagePath);
                subPetalos(petalo.subPetalos);
            }
            else {
                createPage({
                    path: pagePath, // Define la ruta de la página
                    component: require.resolve('./src/components/templates/FinalPageTemplate.js'), // Especifica la plantilla a utilizar
                    context: {
                        titleText: petalo.title,
                        titlePage: petalo.titlePage,
                        desc: petalo.text,
                        image: petalo.image,
                        imageBody: petalo.imageBody,
                        separation: petalo.separation,
                        separate: petalo.separate,
                        fieldText: petalo.fieldText,
                        cajaMagica: petalo.cajaMagica, // "Caja mágica": formulario título / subtítulo / texto
                        // listas para elegir (Emociones, Emociones positivas): cada opción es un botón para marcar
                        opcionesParaElegir: !!(petalo.fieldText && petalo.separation && petalo.noText),
                        linkName: petalo.linkName,
                        tipo: petalo.tipo
                    },
                });
                createdPages.push(pagePath);
            }
        });
    }
    function subPetalosInterferencias(interferencias) {

    interferencias.forEach((petalo) => {

        const pagePath = petalo.linkName;

        if (petalo.subPetalos) {
            

            let context = {
                linkName: petalo.linkName,
                title: petalo.title,
                image: petalo.image,
                iconCenter: petalo.iconCenter,
                subPetalos: petalo.subPetalos,
                noNumber: petalo.noNumbers,
                titlePage: petalo.titlePage,
                tipo: petalo.tipo
            };

            createPage({
                path: pagePath,
                component: require.resolve('./src/components/templates/PetalosTemplate.js'),
                context: context,
            });

            createdPages.push(pagePath);

            subPetalosInterferencias(petalo.subPetalos);

        } else {

            createPage({
                path: pagePath,
                component: require.resolve('./src/components/templates/FinalPageTemplate.js'),
                context: {
                    titleText: petalo.titleText,
                    titlePage: petalo.titlePage,
                    desc: petalo.desc,
                    image: petalo.image,
                    imageBody: petalo.imageBody,
                    separation: petalo.separation,
                    fieldText: petalo.fieldText,
                    linkName: petalo.linkName,
                    action: petalo.action,
                    tipo: petalo.tipo
                },
            });

            createdPages.push(pagePath);
        }

    });

 }
    // Apartados (fertilidad, dinero): mismo formato que petalos, pero su ruta es el linkName directo (/fertilidad/1/2)
    // y el contexto lleva "apartado" para que los templates sepan a qué PDF pertenecen.
    function subPetalosApartado(nodos, apartado) {
        nodos.forEach((petalo) => {
            const pagePath = petalo.linkName;
            if (petalo.subPetalos) {
                createPage({
                    path: pagePath,
                    component: require.resolve('./src/components/templates/PetalosTemplate.js'),
                    context: {linkName: petalo.linkName, title: petalo.title, image: petalo.image, iconCenter: petalo.iconCenter, subPetalos: petalo.subPetalos, noNumber: petalo.noNumbers, titlePage: petalo.titlePage, apartado},
                });
                createdPages.push(pagePath);
                subPetalosApartado(petalo.subPetalos, apartado);
            } else {
                createPage({
                    path: pagePath,
                    component: require.resolve('./src/components/templates/FinalPageTemplate.js'),
                    context: {
                        titleText: petalo.title,
                        titlePage: petalo.titlePage,
                        desc: petalo.text,
                        image: petalo.image,
                        imageBody: petalo.imageBody,
                        separation: petalo.separation,
                        separate: petalo.separate,
                        fieldText: petalo.fieldText,
                        linkName: petalo.linkName,
                        apartado,
                    },
                });
                createdPages.push(pagePath);
            }
        });
    }

    subPetalos(petalos);
    subPetalosInterferencias(interferencias);
    subPetalosApartado(fertilidad, "fertilidad");
    subPetalosApartado(dinero, "dinero");

    const createdPagesPath = path.join(__dirname, '../createdPages.json');
    fs.writeFileSync(createdPagesPath, JSON.stringify(createdPages));
}

