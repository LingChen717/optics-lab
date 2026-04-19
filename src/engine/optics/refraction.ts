import { angleBetween, dot, normalize, scale } from "../math/vector";
import type { EdgeName, Vector } from "../models/types";

function edgeNormal(edge: EdgeName): Vector {
  switch (edge) {
    case "left":
      return { x: -1, y: 0 };
    case "right":
      return { x: 1, y: 0 };
    case "top":
      return { x: 0, y: -1 };
    case "bottom":
      return { x: 0, y: 1 };
    case "diameter":
      return { x: 0, y: -1 };
    case "arc":
      return { x: 0, y: -1 };
  }
}

export function orientedNormal(edge: EdgeName, incident: Vector): Vector {
  let normal = edgeNormal(edge);
  if (dot(incident, normal) > 0) {
    normal = scale(normal, -1);
  }
  return normal;
}

export function refractDirection(
  incident: Vector,
  normal: Vector,
  n1: number,
  n2: number,
): { direction: Vector | null; tir: boolean } {
  const i = normalize(incident);
  const n = normalize(normal);
  const eta = n1 / n2;
  const cosi = -dot(n, i);
  const k = 1 - eta * eta * (1 - cosi * cosi);

  if (k < 0) {
    return { direction: null, tir: true };
  }

  const direction = normalize({
    x: eta * i.x + (eta * cosi - Math.sqrt(k)) * n.x,
    y: eta * i.y + (eta * cosi - Math.sqrt(k)) * n.y,
  });

  return { direction, tir: false };
}

export function calculateIncidenceAngle(incident: Vector, normal: Vector): number {
  return angleBetween(scale(normalize(incident), -1), normalize(normal));
}

export function calculateRefractionAngle(refracted: Vector, normal: Vector): number {
  return angleBetween(normalize(refracted), scale(normalize(normal), -1));
}
