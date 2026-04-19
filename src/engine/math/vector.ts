import type { Vector } from "../models/types";

export const EPSILON = 1e-6;

export function add(a: Vector, b: Vector): Vector {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function sub(a: Vector, b: Vector): Vector {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function scale(v: Vector, k: number): Vector {
  return { x: v.x * k, y: v.y * k };
}

export function dot(a: Vector, b: Vector): number {
  return a.x * b.x + a.y * b.y;
}

export function cross(a: Vector, b: Vector): number {
  return a.x * b.y - a.y * b.x;
}

export function length(v: Vector): number {
  return Math.hypot(v.x, v.y);
}

export function distance(a: Vector, b: Vector): number {
  return length(sub(a, b));
}

export function normalize(v: Vector): Vector {
  const len = length(v);
  if (len < EPSILON) {
    return { x: 0, y: 0 };
  }
  return { x: v.x / len, y: v.y / len };
}

export function rotateDeg(v: Vector, deg: number): Vector {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: v.x * cos - v.y * sin,
    y: v.x * sin + v.y * cos,
  };
}

export function fromAngleDeg(deg: number): Vector {
  const rad = (deg * Math.PI) / 180;
  return { x: Math.cos(rad), y: Math.sin(rad) };
}

export function perpendicular(v: Vector): Vector {
  return { x: -v.y, y: v.x };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function toFlatPoints(points: Vector[]): number[] {
  return points.flatMap((point) => [point.x, point.y]);
}

export function pointToSegmentDistance(point: Vector, a: Vector, b: Vector): number {
  const ab = sub(b, a);
  const ap = sub(point, a);
  const denom = dot(ab, ab);
  if (denom < EPSILON) {
    return distance(point, a);
  }
  const t = clamp(dot(ap, ab) / denom, 0, 1);
  const projection = add(a, scale(ab, t));
  return distance(point, projection);
}

export function angleBetween(a: Vector, b: Vector): number {
  const na = normalize(a);
  const nb = normalize(b);
  const cosValue = clamp(dot(na, nb), -1, 1);
  return (Math.acos(cosValue) * 180) / Math.PI;
}
