export type ChampionshipSport = "f1" | "motogp";

export interface VehicleModelConfig {
  path: string;
  scale: number;
  position: [number, number, number];
  rotation: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  lightingIntensity: number;
  materialAdjustments?: {
    metalness?: number;
    roughness?: number;
    clearcoat?: number;
  };
  rotateOnPointer?: boolean;
}

export interface Championship {
  id: string;
  sport: ChampionshipSport;
  season: number;
  constructor: string;
  constructorMark: string;
  status: string;
  title: string;
  headline: string;
  description: string;
  accent: string;
  accentSoft: string;
  model: VehicleModelConfig;
}

export const championships: Championship[] = [
  {
    id: "f1-2026",
    sport: "f1",
    season: 2026,
    constructor: "Mercedes-AMG Petronas Formula One Team",
    constructorMark: "AMG",
    status: "2026 CONSTRUCTORS' WORLD CHAMPION",
    title: "FORMULA 1",
    headline: "THE STANDARD OF PERFORMANCE.",
    description:
      "A relentless pursuit of precision, translated into speed. Mercedes-AMG Petronas sets the benchmark where engineering discipline meets the edge of possibility.",
    accent: "#48d7c6",
    accentSoft: "#b9e8e2",
    model: {
      path: "/models/f1/mercedes-champion.glb",
      scale: 1,
      position: [0, -0.75, 0],
      rotation: [0, -0.42, 0],
      cameraPosition: [0, 1.65, 7.8],
      cameraTarget: [0, 0.45, 0],
      lightingIntensity: 1,
      materialAdjustments: { metalness: 0.18, roughness: 0.3, clearcoat: 0.36 },
      rotateOnPointer: true,
    },
  },
  {
    id: "motogp-2026",
    sport: "motogp",
    season: 2026,
    constructor: "Aprilia Racing",
    constructorMark: "APR",
    status: "2026 MOTOGP CONSTRUCTORS' WORLD CHAMPION",
    title: "MOTOGP",
    headline: "BUILT TO CONQUER THE LIMIT.",
    description:
      "Born from the intensity of the grid. Aprilia Racing turns fearless thinking into a machine engineered to attack every corner and own every straight.",
    accent: "#ee4d48",
    accentSoft: "#f3b4ad",
    model: {
      path: "/models/motogp/aprilia-champion.glb",
      scale: 1,
      position: [0, -0.7, 0],
      rotation: [0, -0.48, 0],
      cameraPosition: [0, 1.55, 6.8],
      cameraTarget: [0, 0.35, 0],
      lightingIntensity: 1,
      materialAdjustments: { metalness: 0.16, roughness: 0.32, clearcoat: 0.4 },
      rotateOnPointer: true,
    },
  },
];

export function getChampionship(sport: ChampionshipSport, season: number): Championship | undefined {
  return championships.find((championship) => championship.sport === sport && championship.season === season);
}

export function getLatestChampionship(sport: ChampionshipSport): Championship | undefined {
  return championships
    .filter((championship) => championship.sport === sport)
    .reduce<Championship | undefined>(
      (latest, championship) => !latest || championship.season > latest.season ? championship : latest,
      undefined,
    );
}
