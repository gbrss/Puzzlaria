import { cordillera, desierto, puerto } from "./base.js";
import { lupinos, araucarias, arrecife, antartica, globos, cosmos, parque, faro, fiesta } from "./scenes-more.js";
import { SCENES } from "../../shared/catalog.js";

const DRAW = { cordillera, desierto, puerto, lupinos, araucarias, arrecife, antartica, globos, cosmos, parque, faro, fiesta };

export const scenes = SCENES.map((s) => ({ ...s, draw: DRAW[s.id] }));
export const sceneById = (id) => scenes.find((s) => s.id === id);
