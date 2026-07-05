import { Point } from "./geometry";

export type Level = {
  id: number;
  name: string;
  speed: number;
  spawnCount: number;
  cannon: Point;
  path: Point[];
};

export const levels: Level[] = [
  {
    id: 1,
    name: "Anello del Tempio",
    speed: 26,
    spawnCount: 26,
    cannon: { x: 0.5, y: 0.62 },
    path: [
      { x: 0.1, y: 0.12 },
      { x: 0.1, y: 0.82 },
      { x: 0.9, y: 0.82 },
      { x: 0.9, y: 0.32 },
      { x: 0.68, y: 0.2 },
      { x: 0.5, y: 0.3 },
      { x: 0.28, y: 0.58 },
      { x: 0.47, y: 0.66 }
    ]
  },
  {
    id: 2,
    name: "Serpente Spezzato",
    speed: 32,
    spawnCount: 32,
    cannon: { x: 0.5, y: 0.57 },
    path: [
      { x: 0.09, y: 0.2 },
      { x: 0.36, y: 0.2 },
      { x: 0.36, y: 0.42 },
      { x: 0.74, y: 0.42 },
      { x: 0.74, y: 0.68 },
      { x: 0.2, y: 0.68 },
      { x: 0.2, y: 0.86 },
      { x: 0.86, y: 0.86 }
    ]
  },
  {
    id: 3,
    name: "Spirale Solare",
    speed: 38,
    spawnCount: 38,
    cannon: { x: 0.5, y: 0.54 },
    path: [
      { x: 0.08, y: 0.14 },
      { x: 0.9, y: 0.14 },
      { x: 0.9, y: 0.84 },
      { x: 0.15, y: 0.84 },
      { x: 0.15, y: 0.28 },
      { x: 0.76, y: 0.28 },
      { x: 0.76, y: 0.7 },
      { x: 0.34, y: 0.7 },
      { x: 0.34, y: 0.45 },
      { x: 0.58, y: 0.45 }
    ]
  }
];
