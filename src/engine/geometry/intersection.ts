import { add, cross, distance, EPSILON, normalize, rotateDeg, scale, sub } from "../math/vector";
import type {
  CurvedMirror,
  EdgeName,
  MediumBlock,
  Mirror,
  PlaneMirror,
  RayIntersection,
  RectBounds,
  RectIntersection,
  Segment,
  SemicircleMedium,
  Vector,
} from "../models/types";

export function isCurvedMirror(mirror: Mirror): mirror is CurvedMirror {
  return mirror.kind === "concave" || mirror.kind === "convex";
}

export function isPlaneMirror(mirror: Mirror): mirror is PlaneMirror {
  return !isCurvedMirror(mirror);
}

export function isSemicircleMedium(medium: MediumBlock): medium is SemicircleMedium {
  return medium.kind === "semicircle";
}

export function mediumToRect(medium: MediumBlock): RectBounds {
  if (isSemicircleMedium(medium)) {
    return {
      x: medium.center.x - medium.radius,
      y: medium.center.y - medium.radius,
      width: medium.radius * 2,
      height: medium.radius,
    };
  }
  return {
    x: medium.x,
    y: medium.y,
    width: medium.width,
    height: medium.height,
  };
}

export function mirrorToSegment(mirror: Mirror): Segment {
  const length = isCurvedMirror(mirror) ? mirror.radius * 2 : mirror.length;
  const half = length / 2;
  const rad = (mirror.rotationDeg * Math.PI) / 180;
  const dx = Math.cos(rad) * half;
  const dy = Math.sin(rad) * half;
  return {
    start: { x: mirror.center.x - dx, y: mirror.center.y - dy },
    end: { x: mirror.center.x + dx, y: mirror.center.y + dy },
  };
}

export function pointInRect(point: Vector, rect: RectBounds): boolean {
  return (
    point.x >= rect.x - EPSILON &&
    point.x <= rect.x + rect.width + EPSILON &&
    point.y >= rect.y - EPSILON &&
    point.y <= rect.y + rect.height + EPSILON
  );
}

export function pointInSemicircle(point: Vector, medium: SemicircleMedium): boolean {
  const local = rotateDeg(sub(point, medium.center), -medium.rotationDeg);
  return local.x * local.x + local.y * local.y <= medium.radius * medium.radius + EPSILON && local.y <= EPSILON;
}

export function pointInMedium(point: Vector, medium: MediumBlock): boolean {
  return isSemicircleMedium(medium) ? pointInSemicircle(point, medium) : pointInRect(point, mediumToRect(medium));
}

export function raySegmentIntersection(
  origin: Vector,
  direction: Vector,
  segment: Segment,
): RayIntersection | null {
  const p = origin;
  const r = normalize(direction);
  const q = segment.start;
  const s = sub(segment.end, segment.start);
  const rxs = cross(r, s);
  const qmp = sub(q, p);

  if (Math.abs(rxs) < EPSILON) {
    return null;
  }

  const t = cross(qmp, s) / rxs;
  const u = cross(qmp, r) / rxs;

  if (t < EPSILON || u < -EPSILON || u > 1 + EPSILON) {
    return null;
  }

  return {
    point: add(p, scale(r, t)),
    tRay: t,
    tSeg: u,
  };
}

function rectEdges(rect: RectBounds): Array<{ edge: EdgeName; segment: Segment }> {
  const { x, y, width, height } = rect;
  return [
    {
      edge: "left",
      segment: { start: { x, y }, end: { x, y: y + height } },
    },
    {
      edge: "right",
      segment: {
        start: { x: x + width, y },
        end: { x: x + width, y: y + height },
      },
    },
    {
      edge: "top",
      segment: { start: { x, y }, end: { x: x + width, y } },
    },
    {
      edge: "bottom",
      segment: {
        start: { x, y: y + height },
        end: { x: x + width, y: y + height },
      },
    },
  ];
}

export function rayRectIntersections(
  origin: Vector,
  direction: Vector,
  rect: RectBounds,
  excludeEdge?: EdgeName,
): RectIntersection[] {
  const results: RectIntersection[] = [];

  for (const item of rectEdges(rect)) {
    if (excludeEdge && item.edge === excludeEdge) {
      continue;
    }
    const hit = raySegmentIntersection(origin, direction, item.segment);
    if (!hit) {
      continue;
    }
    const duplicated = results.some(
      (result) => distance(result.point, hit.point) < 1e-3,
    );
    if (!duplicated) {
      results.push({ ...hit, edge: item.edge });
    }
  }

  return results.sort((a, b) => a.tRay - b.tRay);
}

export type ArcIntersection = {
  point: Vector;
  tRay: number;
  angleDeg: number;
};

function normalizeAngleDeg(deg: number): number {
  let value = deg % 360;
  if (value < 0) value += 360;
  return value;
}

function angleWithinWindow(angle: number, center: number, aperture: number): boolean {
  const a = normalizeAngleDeg(angle);
  const c = normalizeAngleDeg(center);
  let diff = Math.abs(a - c);
  if (diff > 180) diff = 360 - diff;
  return diff <= aperture / 2 + 1e-3;
}

export function rayCircleIntersection(
  origin: Vector,
  direction: Vector,
  center: Vector,
  radius: number,
): ArcIntersection[] {
  const d = normalize(direction);
  const f = sub(origin, center);
  const a = d.x * d.x + d.y * d.y;
  const b = 2 * (f.x * d.x + f.y * d.y);
  const c = f.x * f.x + f.y * f.y - radius * radius;
  const delta = b * b - 4 * a * c;

  if (delta < 0) {
    return [];
  }

  const sqrt = Math.sqrt(Math.max(0, delta));
  const roots = [(-b - sqrt) / (2 * a), (-b + sqrt) / (2 * a)]
    .filter((value) => value > EPSILON)
    .sort((lhs, rhs) => lhs - rhs);

  return roots.map((tRay) => {
    const point = add(origin, scale(d, tRay));
    const angleDeg = normalizeAngleDeg((Math.atan2(point.y - center.y, point.x - center.x) * 180) / Math.PI);
    return { point, tRay, angleDeg };
  });
}

export function rayCurvedMirrorIntersection(
  origin: Vector,
  direction: Vector,
  mirror: CurvedMirror,
): ArcIntersection | null {
  const hits = rayCircleIntersection(origin, direction, mirror.center, mirror.radius);
  return (
    hits.find((hit) => angleWithinWindow(hit.angleDeg, mirror.rotationDeg, mirror.apertureDeg)) ?? null
  );
}

export function semicircleDiameterSegment(medium: SemicircleMedium): Segment {
  const start = add(medium.center, rotateDeg({ x: -medium.radius, y: 0 }, medium.rotationDeg));
  const end = add(medium.center, rotateDeg({ x: medium.radius, y: 0 }, medium.rotationDeg));
  return { start, end };
}

export function raySemicircleIntersections(
  origin: Vector,
  direction: Vector,
  medium: SemicircleMedium,
  excludeEdge?: EdgeName,
): RectIntersection[] {
  const results: RectIntersection[] = [];

  if (excludeEdge !== "diameter") {
    const diameterHit = raySegmentIntersection(origin, direction, semicircleDiameterSegment(medium));
    if (diameterHit) {
      results.push({ ...diameterHit, edge: "diameter" });
    }
  }

  if (excludeEdge !== "arc") {
    const arcHits = rayCircleIntersection(origin, direction, medium.center, medium.radius).filter((hit) => {
      const local = rotateDeg(sub(hit.point, medium.center), -medium.rotationDeg);
      return local.y <= EPSILON;
    });
    for (const hit of arcHits) {
      const duplicated = results.some((result) => distance(result.point, hit.point) < 1e-3);
      if (!duplicated) {
        results.push({ ...hit, tSeg: 0, edge: "arc" });
      }
    }
  }

  return results.sort((a, b) => a.tRay - b.tRay);
}
