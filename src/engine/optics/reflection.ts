import { isCurvedMirror, mirrorToSegment } from "../geometry/intersection";
import { angleBetween, dot, normalize, perpendicular, scale, sub } from "../math/vector";
import type { Mirror, Segment, Vector } from "../models/types";

export function getSegmentNormal(segment: Segment, incident: Vector): Vector {
  const tangent = normalize(sub(segment.end, segment.start));
  let normal = normalize(perpendicular(tangent));
  if (dot(incident, normal) > 0) {
    normal = scale(normal, -1);
  }
  return normal;
}

export function getMirrorNormal(mirror: Mirror, hitPoint: Vector, incident: Vector): Vector {
  if (isCurvedMirror(mirror)) {
    let normal = normalize(sub(hitPoint, mirror.center));
    if (mirror.kind === "concave") {
      normal = scale(normal, -1);
    }
    if (dot(incident, normal) > 0) {
      normal = scale(normal, -1);
    }
    return normal;
  }

  return getSegmentNormal(mirrorToSegment(mirror), incident);
}

export function reflectDirection(incident: Vector, normal: Vector): Vector {
  const i = normalize(incident);
  const n = normalize(normal);
  const k = 2 * dot(i, n);
  return normalize(sub(i, scale(n, k)));
}

export function calculateIncidenceAngle(incident: Vector, normal: Vector): number {
  return angleBetween(scale(normalize(incident), -1), normalize(normal));
}
