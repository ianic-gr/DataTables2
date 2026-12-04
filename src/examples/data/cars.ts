/**
 * examples/data/cars.ts
 *
 * Deterministic sample data for the docs examples. The same seed always gives the
 * same rows, so saved table state (filters, sorting...) stays meaningful on reload.
 */

export type CarStatus = "available" | "reserved" | "sold";

export interface Car {
  id: number;
  name: string;
  brand: string;
  model: string;
  year: number;
  engine: string;
  horsepower: number;
  price: number;
  /** ISO date string */
  listedAt: string;
  status: CarStatus;
  dealer: {
    city: string;
    country: string;
  };
  tags: string[];
}

const models: Array<[brand: string, model: string, engine: string, baseHp: number]> = [
  ["Chevrolet", "Camaro", "V8", 455],
  ["Ford", "Mustang", "V8", 450],
  ["Dodge", "Challenger", "V8", 485],
  ["Porsche", "911", "Flat-6", 379],
  ["BMW", "M3", "Inline-6", 473],
  ["Audi", "RS5", "V6", 444],
  ["Tesla", "Model S", "Electric", 670],
  ["Toyota", "Supra", "Inline-6", 382],
  ["Mazda", "MX-5", "Inline-4", 181],
  ["Nissan", "GT-R", "V6", 565],
];

const dealers = [
  { city: "Athens", country: "Greece" },
  { city: "Thessaloniki", country: "Greece" },
  { city: "Berlin", country: "Germany" },
  { city: "Munich", country: "Germany" },
  { city: "Lisbon", country: "Portugal" },
  { city: "London", country: "United Kingdom" },
];

const statuses: CarStatus[] = ["available", "available", "reserved", "sold"];
const allTags = ["convertible", "manual", "track-pack", "hybrid", "imported", "warranty"];

/** Small seeded PRNG (mulberry32). */
function createRandom(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d_2b_79_f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

export function generateCars(count: number, seed = 42): Car[] {
  const random = createRandom(seed);
  const pick = <T>(list: T[]): T => list[Math.floor(random() * list.length)]!;
  const start = Date.UTC(2025, 0, 1);
  const day = 24 * 60 * 60 * 1000;

  return Array.from({ length: count }, (_, i) => {
    const [brand, model, engine, baseHp] = pick(models);
    const year = 2015 + Math.floor(random() * 11);

    return {
      id: i + 1,
      name: `${brand} ${model}`,
      brand,
      model,
      year,
      engine,
      horsepower: Math.round(baseHp * (0.85 + random() * 0.3)),
      price: Math.round((25_000 + random() * 120_000) / 100) * 100,
      listedAt: new Date(start + Math.floor(random() * 500) * day + Math.floor(random() * day)).toISOString(),
      status: pick(statuses),
      dealer: { ...pick(dealers) },
      tags: allTags.filter(() => random() < 0.25),
    };
  });
}

/** 25 cars: small enough to read, big enough to page. */
export const cars = generateCars(25);

export const brandItems = [...new Set(models.map(([brand]) => brand))].sort();
export const statusItems: CarStatus[] = ["available", "reserved", "sold"];
export const tagItems = allTags;
