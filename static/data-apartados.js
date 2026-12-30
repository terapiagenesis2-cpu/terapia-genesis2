// Datos de cada apartado con PDF propio, por su clave (la misma de APARTADOS en src/components/apis/apartados.js).
// Lo usan gatsby-node (páginas) y pdf-email (PDF de cada apartado).
const { fertilidad } = require("./data-fertilidad");
const { dinero } = require("./data-dinero");
const { linajes } = require("./data-linajes");
const { trabajo } = require("./data-trabajo");
const { familiar } = require("./data-familiar");
const { infantil } = require("./data-infantil");
const { espacios } = require("./data-espacios");
const { plantas } = require("./data-plantas");

module.exports = { fertilidad, dinero, linajes, trabajo, familiar, infantil, espacios, plantas };
