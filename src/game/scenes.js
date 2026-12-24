import { cordillera, desierto, puerto } from "./base.js";
import { lupinos, araucarias, arrecife, antartica, globos, cosmos, parque, faro, fiesta } from "./scenes-more.js";
import animales from "./art/animales.js";
import mar from "./art/mar.js";
import espacio from "./art/espacio.js";
import ciudades from "./art/ciudades.js";
import cuentos from "./art/cuentos.js";
import dinos from "./art/dinos.js";
import transportes from "./art/transportes.js";
import dulces from "./art/dulces.js";
import navidad from "./art/navidad.js";
import { SCENES } from "../../shared/catalog.js";

const DRAW = { cordillera, desierto, puerto, lupinos, araucarias, arrecife, antartica, globos, cosmos, parque, faro, fiesta, ...animales, ...mar, ...espacio, ...ciudades, ...cuentos, ...dinos, ...transportes, ...dulces, ...navidad };

export const scenes = SCENES.map((s) => ({ ...s, draw: DRAW[s.id] }));
export const sceneById = (id) => scenes.find((s) => s.id === id);

/** Opciones de un <select> agrupadas por categoría. */
export function groupedOptions(list) {
  const groups = new Map();
  for (const item of list) {
    if (!groups.has(item.tag)) groups.set(item.tag, []);
    groups.get(item.tag).push(new Option(item.name, item.id));
  }
  return [...groups].map(([label, options]) => {
    const group = document.createElement("optgroup");
    group.label = label;
    group.append(...options);
    return group;
  });
}
