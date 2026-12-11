// SHARED-UI

// Made from the nightingale pixel art: one path per colour, pixels of a row merged, the black background left out.
// Frames of one animation share a box, so the bird doesn't jump between them. `outline` is the ring of pixels
// around the bird, drawn on light backgrounds where the white bird would vanish

export interface NightingaleFrame {
  width: number;
  height: number;
  layers: readonly (readonly [fill: string, path: string])[];
  outline: string;
}

export const STANDARD: NightingaleFrame = {
  width: 24,
  height: 20,
  layers: [
    ["#FFFFFF", "M9 8h4v1h-4zM8 9h1v1h-1zM13 9h1v1h-1zM8 10h1v1h-1zM7 11h1v1h-1zM13 11h1v1h-1zM6 12h1v1h-1zM11 12h2v1h-2zM10 13h5v1h-5zM9 14h5v1h-5zM9 15h4v1h-4zM8 16h4v1h-4zM7 17h4v1h-4z"],
    ["#D4D4D4", "M9 9h4v1h-4zM9 10h1v1h-1zM11 10h4v1h-4zM8 11h2v1h-2zM11 11h2v1h-2zM7 12h4v1h-4zM13 12h1v1h-1zM1 13h1v1h-1zM8 13h2v1h-2zM2 14h1v1h-1zM14 14h1v1h-1zM3 15h1v1h-1zM13 15h1v1h-1zM12 16h1v1h-1zM6 17h1v1h-1zM11 17h1v1h-1zM7 18h4v1h-4z"],
    ["#9C9C9C", "M15 10h1v1h-1zM14 11h1v1h-1zM1 14h1v1h-1zM2 15h1v1h-1zM3 16h2v1h-2z"],
    ["#5C5C5C", "M5 13h3v1h-3zM4 14h1v1h-1zM8 14h1v1h-1z"],
    ["#2B2B2B", "M5 14h3v1h-3zM4 15h5v1h-5zM5 16h3v1h-3z"],
    ["#000000", "M10 10h1v1h-1zM10 11h1v1h-1z"],
  ],
  outline: "M8 7h6v1h-6zM7 8h2v1h-2zM13 8h2v1h-2zM7 9h1v1h-1zM14 9h3v1h-3zM6 10h2v1h-2zM16 10h1v1h-1zM5 11h2v1h-2zM15 11h2v1h-2zM0 12h3v1h-3zM4 12h2v1h-2zM14 12h2v1h-2zM0 13h1v1h-1zM2 13h3v1h-3zM15 13h1v1h-1zM0 14h1v1h-1zM3 14h1v1h-1zM15 14h1v1h-1zM0 15h2v1h-2zM14 15h2v1h-2zM1 16h2v1h-2zM13 16h2v1h-2zM2 17h4v1h-4zM12 17h2v1h-2zM5 18h2v1h-2zM11 18h2v1h-2zM6 19h6v1h-6z",
};

export const SAD: NightingaleFrame = {
  width: 24,
  height: 20,
  layers: [
    ["#FFFFFF", "M9 8h4v1h-4zM8 9h1v1h-1zM13 9h1v1h-1zM8 10h1v1h-1zM7 11h1v1h-1zM13 11h1v1h-1zM6 12h1v1h-1zM12 12h1v1h-1zM10 13h1v1h-1zM12 13h3v1h-3zM9 14h5v1h-5zM9 15h4v1h-4zM8 16h4v1h-4zM7 17h4v1h-4z"],
    ["#D4D4D4", "M9 9h1v1h-1zM11 9h2v1h-2zM10 10h5v1h-5zM8 11h2v1h-2zM11 11h2v1h-2zM7 12h4v1h-4zM13 12h1v1h-1zM1 13h1v1h-1zM8 13h2v1h-2zM2 14h1v1h-1zM14 14h1v1h-1zM3 15h1v1h-1zM13 15h1v1h-1zM12 16h1v1h-1zM6 17h1v1h-1zM11 17h1v1h-1zM7 18h4v1h-4z"],
    ["#9C9C9C", "M15 10h1v1h-1zM14 11h1v1h-1zM1 14h1v1h-1zM2 15h1v1h-1zM3 16h2v1h-2z"],
    ["#5C5C5C", "M5 13h3v1h-3zM4 14h1v1h-1zM8 14h1v1h-1z"],
    ["#4C9AFF", "M11 12h1v1h-1zM11 13h1v1h-1z"],
    ["#2B2B2B", "M10 9h1v1h-1zM9 10h1v1h-1zM5 14h3v1h-3zM4 15h5v1h-5zM5 16h3v1h-3z"],
    ["#000000", "M10 11h1v1h-1z"],
  ],
  outline: "M8 7h6v1h-6zM7 8h2v1h-2zM13 8h2v1h-2zM7 9h1v1h-1zM14 9h3v1h-3zM6 10h2v1h-2zM16 10h1v1h-1zM5 11h2v1h-2zM15 11h2v1h-2zM0 12h3v1h-3zM4 12h2v1h-2zM14 12h2v1h-2zM0 13h1v1h-1zM2 13h3v1h-3zM15 13h1v1h-1zM0 14h1v1h-1zM3 14h1v1h-1zM15 14h1v1h-1zM0 15h2v1h-2zM14 15h2v1h-2zM1 16h2v1h-2zM13 16h2v1h-2zM2 17h4v1h-4zM12 17h2v1h-2zM5 18h2v1h-2zM11 18h2v1h-2zM6 19h6v1h-6z",
};

export const ANGRY: NightingaleFrame = {
  width: 24,
  height: 20,
  layers: [
    ["#FFFFFF", "M9 8h4v1h-4zM8 9h1v1h-1zM13 9h1v1h-1zM8 10h1v1h-1zM7 11h1v1h-1zM13 11h1v1h-1zM6 12h1v1h-1zM11 12h2v1h-2zM10 13h5v1h-5zM9 14h5v1h-5zM9 15h4v1h-4zM8 16h4v1h-4zM7 17h4v1h-4z"],
    ["#E5484D", "M18 2h1v1h-1zM20 2h1v1h-1zM17 3h2v1h-2zM20 3h2v1h-2zM17 5h2v1h-2zM20 5h2v1h-2zM18 6h1v1h-1zM20 6h1v1h-1z"],
    ["#D4D4D4", "M11 9h2v1h-2zM9 10h2v1h-2zM12 10h3v1h-3zM8 11h2v1h-2zM11 11h2v1h-2zM7 12h4v1h-4zM13 12h1v1h-1zM1 13h1v1h-1zM8 13h2v1h-2zM2 14h1v1h-1zM14 14h1v1h-1zM3 15h1v1h-1zM13 15h1v1h-1zM12 16h1v1h-1zM6 17h1v1h-1zM11 17h1v1h-1zM7 18h4v1h-4z"],
    ["#9C9C9C", "M15 10h1v1h-1zM14 11h1v1h-1zM1 14h1v1h-1zM2 15h1v1h-1zM3 16h2v1h-2z"],
    ["#5C5C5C", "M5 13h3v1h-3zM4 14h1v1h-1zM8 14h1v1h-1z"],
    ["#2B2B2B", "M5 14h3v1h-3zM4 15h5v1h-5zM5 16h3v1h-3z"],
    ["#000000", "M9 9h2v1h-2zM11 10h1v1h-1zM10 11h1v1h-1z"],
  ],
  outline: "M17 1h5v1h-5zM16 2h2v1h-2zM19 2h1v1h-1zM21 2h2v1h-2zM16 3h1v1h-1zM19 3h1v1h-1zM22 3h1v1h-1zM16 4h7v1h-7zM16 5h1v1h-1zM19 5h1v1h-1zM22 5h1v1h-1zM16 6h2v1h-2zM19 6h1v1h-1zM21 6h2v1h-2zM8 7h6v1h-6zM17 7h5v1h-5zM7 8h2v1h-2zM13 8h2v1h-2zM7 9h1v1h-1zM14 9h3v1h-3zM6 10h2v1h-2zM16 10h1v1h-1zM5 11h2v1h-2zM15 11h2v1h-2zM0 12h3v1h-3zM4 12h2v1h-2zM14 12h2v1h-2zM0 13h1v1h-1zM2 13h3v1h-3zM15 13h1v1h-1zM0 14h1v1h-1zM3 14h1v1h-1zM15 14h1v1h-1zM0 15h2v1h-2zM14 15h2v1h-2zM1 16h2v1h-2zM13 16h2v1h-2zM2 17h4v1h-4zM12 17h2v1h-2zM5 18h2v1h-2zM11 18h2v1h-2zM6 19h6v1h-6z",
};

export const HEART: NightingaleFrame = {
  width: 24,
  height: 20,
  layers: [
    ["#FFFFFF", "M9 8h4v1h-4zM8 9h1v1h-1zM13 9h1v1h-1zM8 10h1v1h-1zM7 11h1v1h-1zM13 11h1v1h-1zM6 12h1v1h-1zM11 12h2v1h-2zM10 13h5v1h-5zM9 14h5v1h-5zM9 15h4v1h-4zM8 16h4v1h-4zM7 17h4v1h-4z"],
    ["#E5484D", "M17 1h2v1h-2zM20 1h2v1h-2zM16 2h7v1h-7zM16 3h7v1h-7zM17 4h5v1h-5zM18 5h3v1h-3zM19 6h1v1h-1z"],
    ["#D4D4D4", "M9 9h4v1h-4zM9 10h1v1h-1zM11 10h4v1h-4zM8 11h1v1h-1zM10 11h1v1h-1zM12 11h1v1h-1zM7 12h4v1h-4zM13 12h1v1h-1zM1 13h1v1h-1zM8 13h2v1h-2zM2 14h1v1h-1zM14 14h1v1h-1zM3 15h1v1h-1zM13 15h1v1h-1zM12 16h1v1h-1zM6 17h1v1h-1zM11 17h1v1h-1zM7 18h4v1h-4z"],
    ["#9C9C9C", "M15 10h1v1h-1zM14 11h1v1h-1zM1 14h1v1h-1zM2 15h1v1h-1zM3 16h2v1h-2z"],
    ["#5C5C5C", "M5 13h3v1h-3zM4 14h1v1h-1zM8 14h1v1h-1z"],
    ["#2B2B2B", "M5 14h3v1h-3zM4 15h5v1h-5zM5 16h3v1h-3z"],
    ["#000000", "M10 10h1v1h-1zM9 11h1v1h-1zM11 11h1v1h-1z"],
  ],
  outline: "M16 0h7v1h-7zM15 1h2v1h-2zM19 1h1v1h-1zM22 1h2v1h-2zM15 2h1v1h-1zM23 2h1v1h-1zM15 3h1v1h-1zM23 3h1v1h-1zM15 4h2v1h-2zM22 4h2v1h-2zM16 5h2v1h-2zM21 5h2v1h-2zM17 6h2v1h-2zM20 6h2v1h-2zM8 7h6v1h-6zM18 7h3v1h-3zM7 8h2v1h-2zM13 8h2v1h-2zM7 9h1v1h-1zM14 9h3v1h-3zM6 10h2v1h-2zM16 10h1v1h-1zM5 11h2v1h-2zM15 11h2v1h-2zM0 12h3v1h-3zM4 12h2v1h-2zM14 12h2v1h-2zM0 13h1v1h-1zM2 13h3v1h-3zM15 13h1v1h-1zM0 14h1v1h-1zM3 14h1v1h-1zM15 14h1v1h-1zM0 15h2v1h-2zM14 15h2v1h-2zM1 16h2v1h-2zM13 16h2v1h-2zM2 17h4v1h-4zM12 17h2v1h-2zM5 18h2v1h-2zM11 18h2v1h-2zM6 19h6v1h-6z",
};

export const QUESTION: NightingaleFrame = {
  width: 22,
  height: 20,
  layers: [
    ["#FFFFFF", "M9 8h4v1h-4zM8 9h1v1h-1zM13 9h1v1h-1zM8 10h1v1h-1zM7 11h1v1h-1zM13 11h1v1h-1zM6 12h1v1h-1zM11 12h2v1h-2zM10 13h5v1h-5zM9 14h5v1h-5zM9 15h4v1h-4zM8 16h4v1h-4zM7 17h4v1h-4z"],
    ["#E5484D", "M18 1h2v1h-2zM17 2h1v1h-1zM20 2h1v1h-1zM20 3h1v1h-1zM19 4h1v1h-1zM19 6h1v1h-1z"],
    ["#D4D4D4", "M9 9h1v1h-1zM11 9h2v1h-2zM9 10h1v1h-1zM11 10h4v1h-4zM8 11h5v1h-5zM7 12h4v1h-4zM13 12h1v1h-1zM1 13h1v1h-1zM8 13h2v1h-2zM2 14h1v1h-1zM14 14h1v1h-1zM3 15h1v1h-1zM13 15h1v1h-1zM12 16h1v1h-1zM6 17h1v1h-1zM11 17h1v1h-1zM7 18h4v1h-4z"],
    ["#9C9C9C", "M15 10h1v1h-1zM14 11h1v1h-1zM1 14h1v1h-1zM2 15h1v1h-1zM3 16h2v1h-2z"],
    ["#5C5C5C", "M5 13h3v1h-3zM4 14h1v1h-1zM8 14h1v1h-1z"],
    ["#2B2B2B", "M5 14h3v1h-3zM4 15h5v1h-5zM5 16h3v1h-3z"],
    ["#000000", "M10 9h1v1h-1zM10 10h1v1h-1z"],
  ],
  outline: "M17 0h4v1h-4zM16 1h2v1h-2zM20 1h2v1h-2zM16 2h1v1h-1zM18 2h2v1h-2zM21 2h1v1h-1zM16 3h4v1h-4zM21 3h1v1h-1zM18 4h1v1h-1zM20 4h2v1h-2zM18 5h3v1h-3zM18 6h1v1h-1zM20 6h1v1h-1zM8 7h6v1h-6zM18 7h3v1h-3zM7 8h2v1h-2zM13 8h2v1h-2zM7 9h1v1h-1zM14 9h3v1h-3zM6 10h2v1h-2zM16 10h1v1h-1zM5 11h2v1h-2zM15 11h2v1h-2zM0 12h3v1h-3zM4 12h2v1h-2zM14 12h2v1h-2zM0 13h1v1h-1zM2 13h3v1h-3zM15 13h1v1h-1zM0 14h1v1h-1zM3 14h1v1h-1zM15 14h1v1h-1zM0 15h2v1h-2zM14 15h2v1h-2zM1 16h2v1h-2zM13 16h2v1h-2zM2 17h4v1h-4zM12 17h2v1h-2zM5 18h2v1h-2zM11 18h2v1h-2zM6 19h6v1h-6z",
};

export const FLY_1: NightingaleFrame = {
  width: 24,
  height: 23,
  layers: [
    ["#FFFFFF", "M9 10h4v1h-4zM8 11h1v1h-1zM13 11h1v1h-1zM8 12h1v1h-1zM7 13h1v1h-1zM13 13h1v1h-1zM6 14h1v1h-1zM11 14h2v1h-2zM10 15h5v1h-5zM9 16h5v1h-5zM9 17h4v1h-4zM8 18h4v1h-4zM7 19h4v1h-4z"],
    ["#D4D4D4", "M9 11h4v1h-4zM9 12h1v1h-1zM11 12h4v1h-4zM8 13h2v1h-2zM11 13h2v1h-2zM7 14h4v1h-4zM13 14h1v1h-1zM1 15h1v1h-1zM8 15h2v1h-2zM2 16h1v1h-1zM14 16h1v1h-1zM3 17h1v1h-1zM13 17h1v1h-1zM12 18h1v1h-1zM6 19h1v1h-1zM11 19h1v1h-1zM7 20h4v1h-4z"],
    ["#9C9C9C", "M15 12h1v1h-1zM14 13h1v1h-1zM1 16h1v1h-1zM2 17h1v1h-1zM3 18h2v1h-2z"],
    ["#5C5C5C", "M5 15h3v1h-3zM4 16h1v1h-1zM8 16h1v1h-1z"],
    ["#2B2B2B", "M5 16h3v1h-3zM4 17h5v1h-5zM5 18h3v1h-3z"],
    ["#000000", "M10 12h1v1h-1zM10 13h1v1h-1z"],
  ],
  outline: "M8 9h6v1h-6zM7 10h2v1h-2zM13 10h2v1h-2zM7 11h1v1h-1zM14 11h3v1h-3zM6 12h2v1h-2zM16 12h1v1h-1zM5 13h2v1h-2zM15 13h2v1h-2zM0 14h3v1h-3zM4 14h2v1h-2zM14 14h2v1h-2zM0 15h1v1h-1zM2 15h3v1h-3zM15 15h1v1h-1zM0 16h1v1h-1zM3 16h1v1h-1zM15 16h1v1h-1zM0 17h2v1h-2zM14 17h2v1h-2zM1 18h2v1h-2zM13 18h2v1h-2zM2 19h4v1h-4zM12 19h2v1h-2zM5 20h2v1h-2zM11 20h2v1h-2zM6 21h6v1h-6z",
};

export const FLY_2: NightingaleFrame = {
  width: 24,
  height: 23,
  layers: [
    ["#FFFFFF", "M9 11h4v1h-4zM8 12h1v1h-1zM13 12h1v1h-1zM8 13h1v1h-1zM7 14h1v1h-1zM13 14h1v1h-1zM6 15h1v1h-1zM11 15h2v1h-2zM10 16h5v1h-5zM9 17h5v1h-5zM9 18h4v1h-4zM8 19h4v1h-4zM7 20h4v1h-4z"],
    ["#D4D4D4", "M9 12h4v1h-4zM9 13h1v1h-1zM11 13h4v1h-4zM8 14h2v1h-2zM11 14h2v1h-2zM7 15h4v1h-4zM13 15h1v1h-1zM1 16h1v1h-1zM8 16h2v1h-2zM2 17h1v1h-1zM14 17h1v1h-1zM3 18h1v1h-1zM13 18h1v1h-1zM12 19h1v1h-1zM6 20h1v1h-1zM11 20h1v1h-1zM7 21h4v1h-4z"],
    ["#9C9C9C", "M15 13h1v1h-1zM14 14h1v1h-1zM1 17h1v1h-1zM2 18h1v1h-1zM3 19h2v1h-2z"],
    ["#5C5C5C", "M5 16h3v1h-3zM4 17h1v1h-1zM8 17h1v1h-1z"],
    ["#2B2B2B", "M5 17h3v1h-3zM4 18h5v1h-5zM5 19h3v1h-3z"],
    ["#000000", "M10 13h1v1h-1zM10 14h1v1h-1z"],
  ],
  outline: "M8 10h6v1h-6zM7 11h2v1h-2zM13 11h2v1h-2zM7 12h1v1h-1zM14 12h3v1h-3zM6 13h2v1h-2zM16 13h1v1h-1zM5 14h2v1h-2zM15 14h2v1h-2zM0 15h3v1h-3zM4 15h2v1h-2zM14 15h2v1h-2zM0 16h1v1h-1zM2 16h3v1h-3zM15 16h1v1h-1zM0 17h1v1h-1zM3 17h1v1h-1zM15 17h1v1h-1zM0 18h2v1h-2zM14 18h2v1h-2zM1 19h2v1h-2zM13 19h2v1h-2zM2 20h4v1h-4zM12 20h2v1h-2zM5 21h2v1h-2zM11 21h2v1h-2zM6 22h6v1h-6z",
};

export const FLY_3: NightingaleFrame = {
  width: 24,
  height: 23,
  layers: [
    ["#FFFFFF", "M10 8h4v1h-4zM9 9h1v1h-1zM14 9h1v1h-1zM14 11h1v1h-1zM12 12h2v1h-2zM6 13h1v1h-1zM11 13h5v1h-5zM5 14h1v1h-1zM10 14h5v1h-5zM10 15h4v1h-4zM9 16h4v1h-4zM8 17h4v1h-4z"],
    ["#D4D4D4", "M10 9h4v1h-4zM9 10h2v1h-2zM12 10h4v1h-4zM10 11h1v1h-1zM12 11h2v1h-2zM11 12h1v1h-1zM14 12h1v1h-1zM2 13h1v1h-1zM7 13h4v1h-4zM3 14h1v1h-1zM6 14h4v1h-4zM15 14h1v1h-1zM4 15h6v1h-6zM14 15h1v1h-1zM7 16h2v1h-2zM13 16h1v1h-1zM7 17h1v1h-1zM12 17h1v1h-1zM8 18h4v1h-4z"],
    ["#9C9C9C", "M16 10h1v1h-1zM15 11h1v1h-1zM2 14h1v1h-1zM3 15h1v1h-1zM4 16h3v1h-3z"],
    ["#5C5C5C", "M3 8h3v1h-3zM6 9h2v1h-2zM8 10h1v1h-1zM9 11h1v1h-1zM10 12h1v1h-1z"],
    ["#2B2B2B", "M4 9h2v1h-2zM4 10h4v1h-4zM5 11h4v1h-4zM5 12h5v1h-5z"],
    ["#000000", "M11 10h1v1h-1zM11 11h1v1h-1z"],
  ],
  outline: "M2 7h5v1h-5zM9 7h6v1h-6zM2 8h1v1h-1zM6 8h4v1h-4zM14 8h2v1h-2zM2 9h2v1h-2zM8 9h1v1h-1zM15 9h3v1h-3zM3 10h1v1h-1zM17 10h1v1h-1zM3 11h2v1h-2zM16 11h2v1h-2zM1 12h4v1h-4zM15 12h2v1h-2zM1 13h1v1h-1zM3 13h3v1h-3zM16 13h1v1h-1zM1 14h1v1h-1zM4 14h1v1h-1zM16 14h1v1h-1zM1 15h2v1h-2zM15 15h2v1h-2zM2 16h2v1h-2zM14 16h2v1h-2zM3 17h4v1h-4zM13 17h2v1h-2zM6 18h2v1h-2zM12 18h2v1h-2zM7 19h6v1h-6z",
};

export const FLY_4: NightingaleFrame = {
  width: 24,
  height: 23,
  layers: [
    ["#FFFFFF", "M12 6h4v1h-4zM11 7h1v1h-1zM16 7h1v1h-1zM11 8h1v1h-1zM10 9h1v1h-1zM16 9h1v1h-1zM9 10h1v1h-1zM14 10h2v1h-2zM8 11h1v1h-1zM13 11h5v1h-5zM7 12h1v1h-1zM12 12h5v1h-5zM12 13h4v1h-4zM11 14h4v1h-4zM10 15h4v1h-4z"],
    ["#D4D4D4", "M12 7h4v1h-4zM12 8h1v1h-1zM14 8h4v1h-4zM11 9h2v1h-2zM14 9h2v1h-2zM10 10h4v1h-4zM16 10h1v1h-1zM4 11h1v1h-1zM9 11h4v1h-4zM5 12h1v1h-1zM8 12h4v1h-4zM17 12h1v1h-1zM6 13h6v1h-6zM16 13h1v1h-1zM8 14h3v1h-3zM15 14h1v1h-1zM14 15h1v1h-1zM10 16h4v1h-4z"],
    ["#9C9C9C", "M18 8h1v1h-1zM17 9h1v1h-1zM4 12h1v1h-1zM5 13h1v1h-1zM6 14h2v1h-2z"],
    ["#5C5C5C", "M6 15h4v1h-4zM5 16h1v1h-1zM4 18h1v1h-1z"],
    ["#2B2B2B", "M6 16h4v1h-4zM5 17h4v1h-4zM5 18h3v1h-3zM4 19h2v1h-2z"],
    ["#000000", "M13 8h1v1h-1zM13 9h1v1h-1z"],
  ],
  outline: "M11 5h6v1h-6zM10 6h2v1h-2zM16 6h2v1h-2zM10 7h1v1h-1zM17 7h3v1h-3zM9 8h2v1h-2zM19 8h1v1h-1zM8 9h2v1h-2zM18 9h2v1h-2zM3 10h3v1h-3zM7 10h2v1h-2zM17 10h2v1h-2zM3 11h1v1h-1zM5 11h3v1h-3zM18 11h1v1h-1zM3 12h1v1h-1zM6 12h1v1h-1zM18 12h1v1h-1zM3 13h2v1h-2zM17 13h2v1h-2zM4 14h2v1h-2zM16 14h2v1h-2zM4 15h2v1h-2zM15 15h2v1h-2zM4 16h1v1h-1zM14 16h2v1h-2zM3 17h2v1h-2zM9 17h6v1h-6zM3 18h1v1h-1zM8 18h2v1h-2zM3 19h1v1h-1zM6 19h3v1h-3zM3 20h4v1h-4z",
};

export const FLY_5: NightingaleFrame = {
  width: 24,
  height: 23,
  layers: [
    ["#FFFFFF", "M14 4h4v1h-4zM13 5h1v1h-1zM18 5h1v1h-1zM18 7h1v1h-1zM16 8h2v1h-2zM10 9h1v1h-1zM15 9h5v1h-5zM9 10h1v1h-1zM14 10h5v1h-5zM14 11h4v1h-4zM13 12h4v1h-4zM12 13h4v1h-4z"],
    ["#D4D4D4", "M14 5h4v1h-4zM13 6h2v1h-2zM16 6h4v1h-4zM14 7h1v1h-1zM16 7h2v1h-2zM15 8h1v1h-1zM18 8h1v1h-1zM6 9h1v1h-1zM11 9h4v1h-4zM7 10h1v1h-1zM10 10h4v1h-4zM19 10h1v1h-1zM8 11h6v1h-6zM18 11h1v1h-1zM11 12h2v1h-2zM17 12h1v1h-1zM11 13h1v1h-1zM16 13h1v1h-1zM12 14h4v1h-4z"],
    ["#9C9C9C", "M20 6h1v1h-1zM19 7h1v1h-1zM6 10h1v1h-1zM7 11h1v1h-1zM8 12h3v1h-3z"],
    ["#5C5C5C", "M7 4h3v1h-3zM10 5h2v1h-2zM12 6h1v1h-1zM13 7h1v1h-1zM14 8h1v1h-1z"],
    ["#2B2B2B", "M8 5h2v1h-2zM8 6h4v1h-4zM9 7h4v1h-4zM9 8h5v1h-5z"],
    ["#000000", "M15 6h1v1h-1zM15 7h1v1h-1z"],
  ],
  outline: "M6 3h5v1h-5zM13 3h6v1h-6zM6 4h1v1h-1zM10 4h4v1h-4zM18 4h2v1h-2zM6 5h2v1h-2zM12 5h1v1h-1zM19 5h3v1h-3zM7 6h1v1h-1zM21 6h1v1h-1zM7 7h2v1h-2zM20 7h2v1h-2zM5 8h4v1h-4zM19 8h2v1h-2zM5 9h1v1h-1zM7 9h3v1h-3zM20 9h1v1h-1zM5 10h1v1h-1zM8 10h1v1h-1zM20 10h1v1h-1zM5 11h2v1h-2zM19 11h2v1h-2zM6 12h2v1h-2zM18 12h2v1h-2zM7 13h4v1h-4zM17 13h2v1h-2zM10 14h2v1h-2zM16 14h2v1h-2zM11 15h6v1h-6z",
};

export const FLY_6: NightingaleFrame = {
  width: 24,
  height: 23,
  layers: [
    ["#FFFFFF", "M16 2h4v1h-4zM15 3h1v1h-1zM20 3h1v1h-1zM15 4h1v1h-1zM14 5h1v1h-1zM20 5h1v1h-1zM13 6h1v1h-1zM18 6h2v1h-2zM12 7h1v1h-1zM17 7h5v1h-5zM11 8h1v1h-1zM16 8h5v1h-5zM16 9h4v1h-4zM15 10h4v1h-4zM14 11h4v1h-4z"],
    ["#D4D4D4", "M16 3h4v1h-4zM16 4h1v1h-1zM18 4h4v1h-4zM15 5h2v1h-2zM18 5h2v1h-2zM14 6h4v1h-4zM20 6h1v1h-1zM8 7h1v1h-1zM13 7h4v1h-4zM9 8h1v1h-1zM12 8h4v1h-4zM21 8h1v1h-1zM10 9h6v1h-6zM20 9h1v1h-1zM12 10h3v1h-3zM19 10h1v1h-1zM18 11h1v1h-1zM14 12h4v1h-4z"],
    ["#9C9C9C", "M22 4h1v1h-1zM21 5h1v1h-1zM8 8h1v1h-1zM9 9h1v1h-1zM10 10h2v1h-2z"],
    ["#5C5C5C", "M10 11h4v1h-4zM9 12h1v1h-1zM8 14h1v1h-1z"],
    ["#2B2B2B", "M10 12h4v1h-4zM9 13h4v1h-4zM9 14h3v1h-3zM8 15h2v1h-2z"],
    ["#000000", "M17 4h1v1h-1zM17 5h1v1h-1z"],
  ],
  outline: "M15 1h6v1h-6zM14 2h2v1h-2zM20 2h2v1h-2zM14 3h1v1h-1zM21 3h3v1h-3zM13 4h2v1h-2zM23 4h1v1h-1zM12 5h2v1h-2zM22 5h2v1h-2zM7 6h3v1h-3zM11 6h2v1h-2zM21 6h2v1h-2zM7 7h1v1h-1zM9 7h3v1h-3zM22 7h1v1h-1zM7 8h1v1h-1zM10 8h1v1h-1zM22 8h1v1h-1zM7 9h2v1h-2zM21 9h2v1h-2zM8 10h2v1h-2zM20 10h2v1h-2zM8 11h2v1h-2zM19 11h2v1h-2zM8 12h1v1h-1zM18 12h2v1h-2zM7 13h2v1h-2zM13 13h6v1h-6zM7 14h1v1h-1zM12 14h2v1h-2zM7 15h1v1h-1zM10 15h3v1h-3zM7 16h4v1h-4z",
};

export const FLY_LOOP_1: NightingaleFrame = {
  width: 24,
  height: 23,
  layers: [
    ["#FFFFFF", "M16 1h4v1h-4zM15 2h1v1h-1zM20 2h1v1h-1zM20 4h1v1h-1zM18 5h2v1h-2zM12 6h1v1h-1zM17 6h5v1h-5zM11 7h1v1h-1zM16 7h5v1h-5zM16 8h4v1h-4zM15 9h4v1h-4zM14 10h4v1h-4z"],
    ["#D4D4D4", "M16 2h4v1h-4zM15 3h2v1h-2zM18 3h4v1h-4zM16 4h1v1h-1zM18 4h2v1h-2zM17 5h1v1h-1zM20 5h1v1h-1zM8 6h1v1h-1zM13 6h4v1h-4zM9 7h1v1h-1zM12 7h4v1h-4zM21 7h1v1h-1zM10 8h6v1h-6zM20 8h1v1h-1zM13 9h2v1h-2zM19 9h1v1h-1zM13 10h1v1h-1zM18 10h1v1h-1zM14 11h4v1h-4z"],
    ["#9C9C9C", "M22 3h1v1h-1zM21 4h1v1h-1zM8 7h1v1h-1zM9 8h1v1h-1zM10 9h3v1h-3z"],
    ["#5C5C5C", "M9 1h3v1h-3zM12 2h2v1h-2zM14 3h1v1h-1zM15 4h1v1h-1zM16 5h1v1h-1z"],
    ["#2B2B2B", "M10 2h2v1h-2zM10 3h4v1h-4zM11 4h4v1h-4zM11 5h5v1h-5z"],
    ["#000000", "M17 3h1v1h-1zM17 4h1v1h-1z"],
  ],
  outline: "M8 0h5v1h-5zM15 0h6v1h-6zM8 1h1v1h-1zM12 1h4v1h-4zM20 1h2v1h-2zM8 2h2v1h-2zM14 2h1v1h-1zM21 2h3v1h-3zM9 3h1v1h-1zM23 3h1v1h-1zM9 4h2v1h-2zM22 4h2v1h-2zM7 5h4v1h-4zM21 5h2v1h-2zM7 6h1v1h-1zM9 6h3v1h-3zM22 6h1v1h-1zM7 7h1v1h-1zM10 7h1v1h-1zM22 7h1v1h-1zM7 8h2v1h-2zM21 8h2v1h-2zM8 9h2v1h-2zM20 9h2v1h-2zM9 10h4v1h-4zM19 10h2v1h-2zM12 11h2v1h-2zM18 11h2v1h-2zM13 12h6v1h-6z",
};

export const FLY_LOOP_2: NightingaleFrame = {
  width: 24,
  height: 23,
  layers: [
    ["#FFFFFF", "M16 2h4v1h-4zM15 3h1v1h-1zM20 3h1v1h-1zM15 4h1v1h-1zM14 5h1v1h-1zM20 5h1v1h-1zM13 6h1v1h-1zM18 6h2v1h-2zM12 7h1v1h-1zM17 7h5v1h-5zM11 8h1v1h-1zM16 8h5v1h-5zM16 9h4v1h-4zM15 10h4v1h-4zM14 11h4v1h-4z"],
    ["#D4D4D4", "M16 3h4v1h-4zM16 4h1v1h-1zM18 4h4v1h-4zM15 5h2v1h-2zM18 5h2v1h-2zM14 6h4v1h-4zM20 6h1v1h-1zM8 7h1v1h-1zM13 7h4v1h-4zM9 8h1v1h-1zM12 8h4v1h-4zM21 8h1v1h-1zM10 9h6v1h-6zM20 9h1v1h-1zM12 10h3v1h-3zM19 10h1v1h-1zM18 11h1v1h-1zM14 12h4v1h-4z"],
    ["#9C9C9C", "M22 4h1v1h-1zM21 5h1v1h-1zM8 8h1v1h-1zM9 9h1v1h-1zM10 10h2v1h-2z"],
    ["#5C5C5C", "M10 11h4v1h-4zM9 12h1v1h-1zM8 14h1v1h-1z"],
    ["#2B2B2B", "M10 12h4v1h-4zM9 13h4v1h-4zM9 14h3v1h-3zM8 15h2v1h-2z"],
    ["#000000", "M17 4h1v1h-1zM17 5h1v1h-1z"],
  ],
  outline: "M15 1h6v1h-6zM14 2h2v1h-2zM20 2h2v1h-2zM14 3h1v1h-1zM21 3h3v1h-3zM13 4h2v1h-2zM23 4h1v1h-1zM12 5h2v1h-2zM22 5h2v1h-2zM7 6h3v1h-3zM11 6h2v1h-2zM21 6h2v1h-2zM7 7h1v1h-1zM9 7h3v1h-3zM22 7h1v1h-1zM7 8h1v1h-1zM10 8h1v1h-1zM22 8h1v1h-1zM7 9h2v1h-2zM21 9h2v1h-2zM8 10h2v1h-2zM20 10h2v1h-2zM8 11h2v1h-2zM19 11h2v1h-2zM8 12h1v1h-1zM18 12h2v1h-2zM7 13h2v1h-2zM13 13h6v1h-6zM7 14h1v1h-1zM12 14h2v1h-2zM7 15h1v1h-1zM10 15h3v1h-3zM7 16h4v1h-4z",
};

export const TYPING_1: NightingaleFrame = {
  width: 16,
  height: 15,
  layers: [
    ["#FFFFFF", "M5 1h6v1h-6zM4 2h1v1h-1zM11 2h1v1h-1zM3 3h1v1h-1zM12 3h1v1h-1zM3 4h1v1h-1zM7 10h2v1h-2z"],
    ["#D4D4D4", "M5 2h6v1h-6zM4 3h8v1h-8zM4 4h8v1h-8zM3 5h2v1h-2zM6 5h4v1h-4zM11 5h1v1h-1zM3 6h2v1h-2zM6 6h1v1h-1zM9 6h1v1h-1zM11 6h1v1h-1zM5 7h6v1h-6z"],
    ["#9C9C9C", "M12 4h1v1h-1zM12 5h1v1h-1zM12 6h1v1h-1zM3 7h2v1h-2zM11 7h2v1h-2zM2 8h12v1h-12zM7 11h2v1h-2zM1 13h14v1h-14z"],
    ["#5C5C5C", "M2 5h1v1h-1zM1 6h1v1h-1zM13 7h1v1h-1zM14 8h1v1h-1zM2 9h12v1h-12zM2 10h5v1h-5zM9 10h5v1h-5zM2 11h5v1h-5zM9 11h5v1h-5zM2 12h12v1h-12z"],
    ["#2B2B2B", "M2 6h1v1h-1zM1 7h2v1h-2zM14 9h1v1h-1z"],
    ["#000000", "M5 5h1v1h-1zM10 5h1v1h-1zM5 6h1v1h-1zM7 6h2v1h-2zM10 6h1v1h-1z"],
  ],
  outline: "M4 0h8v1h-8zM3 1h2v1h-2zM11 1h2v1h-2zM2 2h2v1h-2zM12 2h2v1h-2zM2 3h1v1h-1zM13 3h1v1h-1zM1 4h2v1h-2zM13 4h1v1h-1zM0 5h2v1h-2zM13 5h1v1h-1zM0 6h1v1h-1zM13 6h2v1h-2zM0 7h1v1h-1zM14 7h2v1h-2zM0 8h2v1h-2zM15 8h1v1h-1zM1 9h1v1h-1zM15 9h1v1h-1zM1 10h1v1h-1zM14 10h2v1h-2zM1 11h1v1h-1zM14 11h1v1h-1zM0 12h2v1h-2zM14 12h2v1h-2zM0 13h1v1h-1zM15 13h1v1h-1zM0 14h16v1h-16z",
};

export const TYPING_2: NightingaleFrame = {
  width: 16,
  height: 15,
  layers: [
    ["#FFFFFF", "M5 1h6v1h-6zM4 2h1v1h-1zM11 2h1v1h-1zM3 3h1v1h-1zM12 3h1v1h-1zM3 4h1v1h-1zM3 5h1v1h-1zM3 6h1v1h-1zM7 10h2v1h-2z"],
    ["#D4D4D4", "M5 2h6v1h-6zM4 3h8v1h-8zM4 4h8v1h-8zM4 5h1v1h-1zM6 5h4v1h-4zM11 5h1v1h-1zM4 6h1v1h-1zM6 6h1v1h-1zM9 6h1v1h-1zM11 6h1v1h-1zM5 7h6v1h-6z"],
    ["#9C9C9C", "M12 4h1v1h-1zM12 5h1v1h-1zM12 6h1v1h-1zM3 7h2v1h-2zM11 7h2v1h-2zM2 8h12v1h-12zM7 11h2v1h-2zM1 13h14v1h-14z"],
    ["#5C5C5C", "M2 7h1v1h-1zM13 7h1v1h-1zM1 8h1v1h-1zM14 8h1v1h-1zM2 9h12v1h-12zM2 10h5v1h-5zM9 10h5v1h-5zM2 11h5v1h-5zM9 11h5v1h-5zM2 12h12v1h-12z"],
    ["#2B2B2B", "M1 9h1v1h-1zM14 9h1v1h-1z"],
    ["#000000", "M5 5h1v1h-1zM10 5h1v1h-1zM5 6h1v1h-1zM7 6h2v1h-2zM10 6h1v1h-1z"],
  ],
  outline: "M4 0h8v1h-8zM3 1h2v1h-2zM11 1h2v1h-2zM2 2h2v1h-2zM12 2h2v1h-2zM2 3h1v1h-1zM13 3h1v1h-1zM2 4h1v1h-1zM13 4h1v1h-1zM2 5h1v1h-1zM13 5h1v1h-1zM1 6h2v1h-2zM13 6h2v1h-2zM0 7h2v1h-2zM14 7h2v1h-2zM0 8h1v1h-1zM15 8h1v1h-1zM0 9h1v1h-1zM15 9h1v1h-1zM0 10h2v1h-2zM14 10h2v1h-2zM1 11h1v1h-1zM14 11h1v1h-1zM0 12h2v1h-2zM14 12h2v1h-2zM0 13h1v1h-1zM15 13h1v1h-1zM0 14h16v1h-16z",
};

export const TYPING_3: NightingaleFrame = {
  width: 16,
  height: 15,
  layers: [
    ["#FFFFFF", "M5 1h6v1h-6zM4 2h1v1h-1zM11 2h1v1h-1zM3 3h1v1h-1zM12 3h1v1h-1zM3 4h1v1h-1zM3 5h1v1h-1zM3 6h1v1h-1zM7 10h2v1h-2z"],
    ["#D4D4D4", "M5 2h6v1h-6zM4 3h8v1h-8zM4 4h8v1h-8zM4 5h1v1h-1zM6 5h4v1h-4zM11 5h2v1h-2zM4 6h1v1h-1zM6 6h1v1h-1zM9 6h1v1h-1zM11 6h2v1h-2zM5 7h6v1h-6z"],
    ["#9C9C9C", "M12 4h1v1h-1zM3 7h2v1h-2zM11 7h2v1h-2zM2 8h12v1h-12zM7 11h2v1h-2zM1 13h14v1h-14z"],
    ["#5C5C5C", "M13 5h1v1h-1zM14 6h1v1h-1zM2 7h1v1h-1zM1 8h1v1h-1zM2 9h12v1h-12zM2 10h5v1h-5zM9 10h5v1h-5zM2 11h5v1h-5zM9 11h5v1h-5zM2 12h12v1h-12z"],
    ["#2B2B2B", "M13 6h1v1h-1zM13 7h2v1h-2zM1 9h1v1h-1z"],
    ["#000000", "M5 5h1v1h-1zM10 5h1v1h-1zM5 6h1v1h-1zM7 6h2v1h-2zM10 6h1v1h-1z"],
  ],
  outline: "M4 0h8v1h-8zM3 1h2v1h-2zM11 1h2v1h-2zM2 2h2v1h-2zM12 2h2v1h-2zM2 3h1v1h-1zM13 3h1v1h-1zM2 4h1v1h-1zM13 4h2v1h-2zM2 5h1v1h-1zM14 5h2v1h-2zM1 6h2v1h-2zM15 6h1v1h-1zM0 7h2v1h-2zM15 7h1v1h-1zM0 8h1v1h-1zM14 8h2v1h-2zM0 9h1v1h-1zM14 9h1v1h-1zM0 10h2v1h-2zM14 10h1v1h-1zM1 11h1v1h-1zM14 11h1v1h-1zM0 12h2v1h-2zM14 12h2v1h-2zM0 13h1v1h-1zM15 13h1v1h-1zM0 14h16v1h-16z",
};

export const SING_1: NightingaleFrame = {
  width: 24,
  height: 19,
  layers: [
    ["#FFFFFF", "M9 7h4v1h-4zM8 8h1v1h-1zM13 8h1v1h-1zM8 9h1v1h-1zM7 10h1v1h-1zM13 10h1v1h-1zM6 11h1v1h-1zM11 11h2v1h-2zM10 12h5v1h-5zM9 13h5v1h-5zM9 14h4v1h-4zM8 15h4v1h-4zM7 16h4v1h-4z"],
    ["#D4D4D4", "M9 8h4v1h-4zM9 9h1v1h-1zM11 9h4v1h-4zM8 10h2v1h-2zM11 10h2v1h-2zM7 11h4v1h-4zM13 11h1v1h-1zM1 12h1v1h-1zM8 12h2v1h-2zM2 13h1v1h-1zM14 13h1v1h-1zM3 14h1v1h-1zM13 14h1v1h-1zM12 15h1v1h-1zM6 16h1v1h-1zM11 16h1v1h-1zM7 17h4v1h-4z"],
    ["#9C9C9C", "M15 9h1v1h-1zM14 10h1v1h-1zM1 13h1v1h-1zM2 14h1v1h-1zM3 15h2v1h-2z"],
    ["#5C5C5C", "M5 12h3v1h-3zM4 13h1v1h-1zM8 13h1v1h-1z"],
    ["#4C9AFF", "M19 5h1v1h-1zM19 6h2v1h-2zM19 7h1v1h-1zM19 8h1v1h-1zM17 9h3v1h-3zM17 10h3v1h-3z"],
    ["#2B2B2B", "M5 13h3v1h-3zM4 14h5v1h-5zM5 15h3v1h-3z"],
    ["#000000", "M10 9h1v1h-1zM10 10h1v1h-1z"],
  ],
  outline: "M18 4h3v1h-3zM18 5h1v1h-1zM20 5h2v1h-2zM8 6h6v1h-6zM18 6h1v1h-1zM21 6h1v1h-1zM7 7h2v1h-2zM13 7h2v1h-2zM18 7h1v1h-1zM20 7h2v1h-2zM7 8h1v1h-1zM14 8h5v1h-5zM20 8h1v1h-1zM6 9h2v1h-2zM16 9h1v1h-1zM20 9h1v1h-1zM5 10h2v1h-2zM15 10h2v1h-2zM20 10h1v1h-1zM0 11h3v1h-3zM4 11h2v1h-2zM14 11h7v1h-7zM0 12h1v1h-1zM2 12h3v1h-3zM15 12h1v1h-1zM0 13h1v1h-1zM3 13h1v1h-1zM15 13h1v1h-1zM0 14h2v1h-2zM14 14h2v1h-2zM1 15h2v1h-2zM13 15h2v1h-2zM2 16h4v1h-4zM12 16h2v1h-2zM5 17h2v1h-2zM11 17h2v1h-2zM6 18h6v1h-6z",
};

export const SING_2: NightingaleFrame = {
  width: 24,
  height: 19,
  layers: [
    ["#FFFFFF", "M9 7h4v1h-4zM8 8h1v1h-1zM13 8h1v1h-1zM8 9h1v1h-1zM7 10h1v1h-1zM6 11h1v1h-1zM11 11h3v1h-3zM10 12h4v1h-4zM9 13h5v1h-5zM9 14h4v1h-4zM8 15h4v1h-4zM7 16h4v1h-4z"],
    ["#D4D4D4", "M9 8h4v1h-4zM9 9h1v1h-1zM11 9h3v1h-3zM8 10h2v1h-2zM11 10h3v1h-3zM7 11h4v1h-4zM14 11h1v1h-1zM1 12h1v1h-1zM8 12h2v1h-2zM14 12h1v1h-1zM2 13h1v1h-1zM14 13h1v1h-1zM3 14h1v1h-1zM13 14h1v1h-1zM12 15h1v1h-1zM6 16h1v1h-1zM11 16h1v1h-1zM7 17h4v1h-4z"],
    ["#9C9C9C", "M14 9h2v1h-2zM15 11h1v1h-1zM1 13h1v1h-1zM2 14h1v1h-1zM3 15h2v1h-2z"],
    ["#5C5C5C", "M5 12h3v1h-3zM4 13h1v1h-1zM8 13h1v1h-1z"],
    ["#4C9AFF", "M20 3h1v1h-1zM20 4h2v1h-2zM20 5h1v1h-1zM20 6h1v1h-1zM18 7h3v1h-3zM18 8h3v1h-3z"],
    ["#2B2B2B", "M5 13h3v1h-3zM4 14h5v1h-5zM5 15h3v1h-3z"],
    ["#000000", "M10 9h1v1h-1zM10 10h1v1h-1z"],
  ],
  outline: "M19 2h3v1h-3zM19 3h1v1h-1zM21 3h2v1h-2zM19 4h1v1h-1zM22 4h1v1h-1zM19 5h1v1h-1zM21 5h2v1h-2zM8 6h6v1h-6zM17 6h3v1h-3zM21 6h1v1h-1zM7 7h2v1h-2zM13 7h2v1h-2zM17 7h1v1h-1zM21 7h1v1h-1zM7 8h1v1h-1zM14 8h4v1h-4zM21 8h1v1h-1zM6 9h2v1h-2zM16 9h6v1h-6zM5 10h2v1h-2zM14 10h3v1h-3zM0 11h3v1h-3zM4 11h2v1h-2zM16 11h1v1h-1zM0 12h1v1h-1zM2 12h3v1h-3zM15 12h2v1h-2zM0 13h1v1h-1zM3 13h1v1h-1zM15 13h1v1h-1zM0 14h2v1h-2zM14 14h2v1h-2zM1 15h2v1h-2zM13 15h2v1h-2zM2 16h4v1h-4zM12 16h2v1h-2zM5 17h2v1h-2zM11 17h2v1h-2zM6 18h6v1h-6z",
};

export const SING_3: NightingaleFrame = {
  width: 24,
  height: 19,
  layers: [
    ["#FFFFFF", "M9 7h4v1h-4zM8 8h1v1h-1zM13 8h1v1h-1zM8 9h1v1h-1zM7 10h1v1h-1zM6 11h1v1h-1zM11 11h3v1h-3zM10 12h5v1h-5zM9 13h5v1h-5zM9 14h4v1h-4zM8 15h4v1h-4zM7 16h4v1h-4z"],
    ["#D4D4D4", "M9 8h4v1h-4zM14 8h1v1h-1zM9 9h1v1h-1zM11 9h3v1h-3zM8 10h2v1h-2zM11 10h3v1h-3zM7 11h4v1h-4zM14 11h1v1h-1zM1 12h1v1h-1zM8 12h2v1h-2zM2 13h1v1h-1zM14 13h1v1h-1zM3 14h1v1h-1zM13 14h1v1h-1zM12 15h1v1h-1zM6 16h1v1h-1zM11 16h1v1h-1zM7 17h4v1h-4z"],
    ["#9C9C9C", "M15 7h1v1h-1zM14 9h1v1h-1zM15 12h1v1h-1zM1 13h1v1h-1zM2 14h1v1h-1zM3 15h2v1h-2z"],
    ["#5C5C5C", "M5 12h3v1h-3zM4 13h1v1h-1zM8 13h1v1h-1z"],
    ["#4C9AFF", "M21 1h1v1h-1zM21 2h2v1h-2zM21 3h1v1h-1zM21 4h1v1h-1zM19 5h3v1h-3zM19 6h3v1h-3z"],
    ["#2B2B2B", "M5 13h3v1h-3zM4 14h5v1h-5zM5 15h3v1h-3z"],
    ["#000000", "M10 9h1v1h-1zM10 10h1v1h-1z"],
  ],
  outline: "M20 0h3v1h-3zM20 1h1v1h-1zM22 1h2v1h-2zM20 2h1v1h-1zM23 2h1v1h-1zM20 3h1v1h-1zM22 3h2v1h-2zM18 4h3v1h-3zM22 4h1v1h-1zM18 5h1v1h-1zM22 5h1v1h-1zM8 6h9v1h-9zM18 6h1v1h-1zM22 6h1v1h-1zM7 7h2v1h-2zM13 7h2v1h-2zM16 7h1v1h-1zM18 7h5v1h-5zM7 8h1v1h-1zM15 8h2v1h-2zM6 9h2v1h-2zM15 9h1v1h-1zM5 10h2v1h-2zM14 10h2v1h-2zM0 11h3v1h-3zM4 11h2v1h-2zM15 11h2v1h-2zM0 12h1v1h-1zM2 12h3v1h-3zM16 12h1v1h-1zM0 13h1v1h-1zM3 13h1v1h-1zM15 13h2v1h-2zM0 14h2v1h-2zM14 14h2v1h-2zM1 15h2v1h-2zM13 15h2v1h-2zM2 16h4v1h-4zM12 16h2v1h-2zM5 17h2v1h-2zM11 17h2v1h-2zM6 18h6v1h-6z",
};

// Animations, frames in the order they play
export const TYPING = [TYPING_1, TYPING_2, TYPING_3];
export const SINGING = [SING_1, SING_2, SING_3];
// Spreads its wings, takes off, then flaps on from the first loop frame
export const TAKEOFF = [FLY_1, FLY_2, FLY_3, FLY_4, FLY_5, FLY_6, FLY_LOOP_1, FLY_LOOP_2];
export const TAKEOFF_LOOP_FROM = 6;
