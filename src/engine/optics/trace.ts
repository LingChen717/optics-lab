import {
  isCurvedMirror,
  isSemicircleMedium,
  mediumToRect,
  mirrorToSegment,
  pointInMedium,
  rayCurvedMirrorIntersection,
  rayRectIntersections,
  raySegmentIntersection,
  raySemicircleIntersections,
  semicircleDiameterSegment,
} from "../geometry/intersection";
import {
  add,
  fromAngleDeg,
  normalize,
  pointToSegmentDistance,
  scale,
  sub,
} from "../math/vector";
import type {
  EdgeName,
  InteractionGroup,
  LightSource,
  MediumBlock,
  Mirror,
  RayKind,
  RayPath,
  SceneObject,
  TargetPoint,
  TraceResult,
  Vector,
} from "../models/types";
import { calculateIncidenceAngle, getMirrorNormal, reflectDirection } from "./reflection";
import {
  calculateRefractionAngle,
  refractDirection,
} from "./refraction";

const MAX_LENGTH = 1500;
const MAX_BOUNCES = 8;
const EPS = 1e-3;

type MetricsBag = {
  incidenceDeg?: number;
  reflectionDeg?: number;
  refractionDeg?: number;
  mediumIndex?: number;
  totalInternalReflection?: boolean;
  beamMode: "single" | "triple";
};

type Candidate =
  | { type: "mirror"; mirror: Mirror; point: Vector; distance: number }
  | { type: "enter-medium"; medium: MediumBlock; point: Vector; edge: EdgeName; distance: number }
  | { type: "exit-medium"; medium: MediumBlock; point: Vector; edge: EdgeName; distance: number };

function createRay(id: string, kind: RayKind, a: Vector, b: Vector, color: string, width = 3): RayPath {
  return {
    id,
    kind,
    points: [a, b],
    color,
    width,
  };
}

function createNormalRay(id: string, point: Vector, normal: Vector): RayPath {
  return {
    id,
    kind: "normal",
    points: [add(point, scale(normal, -42)), add(point, scale(normal, 42))],
    color: "#94a3b8",
    dashed: true,
    width: 2,
  };
}

function rayColor(kind: RayKind): string {
  switch (kind) {
    case "reflection":
      return "#3b82f6";
    case "refraction":
      return "#22c55e";
    case "inside-medium":
      return "#06b6d4";
    case "normal":
      return "#94a3b8";
    default:
      return "#ef4444";
  }
}

function markTargetHit(rays: RayPath[], targets: TargetPoint[]): { hit: boolean; targetId?: string } {
  for (const target of targets) {
    for (const ray of rays) {
      if (ray.kind === "normal") {
        continue;
      }
      for (let index = 0; index < ray.points.length - 1; index += 1) {
        const a = ray.points[index];
        const b = ray.points[index + 1];
        const d = pointToSegmentDistance(target.position, a, b);
        if (d <= target.radius + 4) {
          return { hit: true, targetId: target.id };
        }
      }
    }
  }
  return { hit: false };
}

function candidateForMedium(
  origin: Vector,
  direction: Vector,
  medium: MediumBlock,
  mode: "enter" | "exit",
): Candidate | null {
  const hits = isSemicircleMedium(medium)
    ? raySemicircleIntersections(origin, direction, medium)
    : rayRectIntersections(origin, direction, mediumToRect(medium));

  const nearest = hits.find((item) => item.tRay > EPS) ?? null;
  if (!nearest) {
    return null;
  }

  return {
    type: mode === "enter" ? "enter-medium" : "exit-medium",
    medium,
    point: nearest.point,
    edge: nearest.edge,
    distance: nearest.tRay,
  };
}

function boundaryNormal(medium: MediumBlock, edge: EdgeName, point: Vector, incident: Vector): Vector {
  if (isSemicircleMedium(medium)) {
    if (edge === "diameter") {
      const diameter = semicircleDiameterSegment(medium);
      const tangent = normalize(sub(diameter.end, diameter.start));
      let normal = { x: -tangent.y, y: tangent.x };
      if (normal.x * incident.x + normal.y * incident.y > 0) {
        normal = scale(normal, -1);
      }
      return normalize(normal);
    }

    let normal = normalize(sub(point, medium.center));
    if (normal.x * incident.x + normal.y * incident.y > 0) {
      normal = scale(normal, -1);
    }
    return normal;
  }

  switch (edge) {
    case "left":
      return incident.x > 0 ? { x: -1, y: 0 } : { x: 1, y: 0 };
    case "right":
      return incident.x > 0 ? { x: -1, y: 0 } : { x: 1, y: 0 };
    case "top":
      return incident.y > 0 ? { x: 0, y: -1 } : { x: 0, y: 1 };
    case "bottom":
      return incident.y > 0 ? { x: 0, y: -1 } : { x: 0, y: 1 };
    default:
      return { x: 0, y: -1 };
  }
}

function findNearestCandidate(
  origin: Vector,
  direction: Vector,
  mirrors: Mirror[],
  mediums: MediumBlock[],
  currentMedium: MediumBlock | null,
): Candidate | null {
  let best: Candidate | null = null;

  for (const mirror of mirrors) {
    const hit = isCurvedMirror(mirror)
      ? rayCurvedMirrorIntersection(origin, direction, mirror)
      : raySegmentIntersection(origin, direction, mirrorToSegment(mirror));
    if (!hit) continue;
    const candidate: Candidate = {
      type: "mirror",
      mirror,
      point: hit.point,
      distance: hit.tRay,
    };
    if (!best || candidate.distance < best.distance) {
      best = candidate;
    }
  }

  if (currentMedium) {
    const candidate = candidateForMedium(origin, direction, currentMedium, "exit");
    if (candidate && (!best || candidate.distance < best.distance)) {
      best = candidate;
    }
  } else {
    for (const medium of mediums) {
      if (pointInMedium(origin, medium)) {
        continue;
      }
      const candidate = candidateForMedium(origin, direction, medium, "enter");
      if (candidate && (!best || candidate.distance < best.distance)) {
        best = candidate;
      }
    }
  }

  return best;
}

function pushInteraction(interactions: InteractionGroup[], entry: InteractionGroup) {
  interactions.push({
    ...entry,
    incidenceDeg: entry.incidenceDeg !== undefined ? Number(entry.incidenceDeg.toFixed(1)) : undefined,
    reflectionDeg: entry.reflectionDeg !== undefined ? Number(entry.reflectionDeg.toFixed(1)) : undefined,
    refractionDeg: entry.refractionDeg !== undefined ? Number(entry.refractionDeg.toFixed(1)) : undefined,
    mediumIndex: entry.mediumIndex !== undefined ? Number(entry.mediumIndex.toFixed(2)) : undefined,
  });
}

function traceRecursive(
  origin: Vector,
  direction: Vector,
  mirrors: Mirror[],
  mediums: MediumBlock[],
  currentMedium: MediumBlock | null,
  incomingKind: RayKind,
  depth: number,
  rays: RayPath[],
  metrics: MetricsBag,
  interactions: InteractionGroup[],
  counter: { value: number },
  beamIndex: number,
): void {
  if (depth <= 0) {
    rays.push(
      createRay(
        `ray-${counter.value++}`,
        currentMedium ? "inside-medium" : incomingKind,
        origin,
        add(origin, scale(direction, MAX_LENGTH)),
        rayColor(currentMedium ? "inside-medium" : incomingKind),
      ),
    );
    return;
  }

  const candidate = findNearestCandidate(origin, direction, mirrors, mediums, currentMedium);

  if (!candidate) {
    rays.push(
      createRay(
        `ray-${counter.value++}`,
        currentMedium ? "inside-medium" : incomingKind,
        origin,
        add(origin, scale(direction, MAX_LENGTH)),
        rayColor(currentMedium ? "inside-medium" : incomingKind),
      ),
    );
    return;
  }

  if (candidate.type === "mirror") {
    rays.push(
      createRay(
        `ray-${counter.value++}`,
        currentMedium ? "inside-medium" : incomingKind,
        origin,
        candidate.point,
        rayColor(currentMedium ? "inside-medium" : incomingKind),
      ),
    );

    const normal = getMirrorNormal(candidate.mirror, candidate.point, direction);
    rays.push(createNormalRay(`ray-${counter.value++}`, candidate.point, normal));

    const incidence = calculateIncidenceAngle(direction, normal);
    if (metrics.incidenceDeg === undefined) {
      metrics.incidenceDeg = incidence;
      metrics.reflectionDeg = incidence;
    }

    pushInteraction(interactions, {
      id: `interaction-${counter.value++}`,
      title: `第${interactions.length + 1}组 · 镜面交互`,
      point: candidate.point,
      objectId: candidate.mirror.id,
      objectType: "mirror",
      incidenceDeg: incidence,
      reflectionDeg: incidence,
    });

    const reflected = reflectDirection(direction, normal);
    traceRecursive(
      add(candidate.point, scale(reflected, EPS)),
      reflected,
      mirrors,
      mediums,
      currentMedium,
      "reflection",
      depth - 1,
      rays,
      metrics,
      interactions,
      counter,
      beamIndex,
    );
    return;
  }

  const n1 = currentMedium ? currentMedium.refractiveIndex : 1;
  const n2 = candidate.type === "enter-medium" ? candidate.medium.refractiveIndex : 1;

  rays.push(
    createRay(
      `ray-${counter.value++}`,
      currentMedium ? "inside-medium" : incomingKind,
      origin,
      candidate.point,
      rayColor(currentMedium ? "inside-medium" : incomingKind),
    ),
  );

  const normal = boundaryNormal(candidate.medium, candidate.edge, candidate.point, direction);
  rays.push(createNormalRay(`ray-${counter.value++}`, candidate.point, normal));

  const incidence = calculateIncidenceAngle(direction, normal);
  const refraction = refractDirection(direction, normal, n1, n2);

  if (metrics.incidenceDeg === undefined) {
    metrics.incidenceDeg = incidence;
    metrics.mediumIndex = candidate.medium.refractiveIndex;
  }

  if (refraction.tir || !refraction.direction) {
    metrics.totalInternalReflection = true;
    metrics.reflectionDeg = incidence;
    metrics.mediumIndex = currentMedium?.refractiveIndex ?? candidate.medium.refractiveIndex;

    pushInteraction(interactions, {
      id: `interaction-${counter.value++}`,
      title: `第${interactions.length + 1}组 · 介质交互`,
      point: candidate.point,
      objectId: candidate.medium.id,
      objectType: "medium",
      incidenceDeg: incidence,
      reflectionDeg: incidence,
      mediumIndex: currentMedium?.refractiveIndex ?? candidate.medium.refractiveIndex,
      totalInternalReflection: true,
    });

    const reflected = reflectDirection(direction, normal);
    traceRecursive(
      add(candidate.point, scale(reflected, EPS)),
      reflected,
      mirrors,
      mediums,
      currentMedium,
      "reflection",
      depth - 1,
      rays,
      metrics,
      interactions,
      counter,
      beamIndex,
    );
    return;
  }

  const refractionAngle = calculateRefractionAngle(refraction.direction, normal);
  metrics.refractionDeg = refractionAngle;
  metrics.mediumIndex = candidate.medium.refractiveIndex;

  pushInteraction(interactions, {
    id: `interaction-${counter.value++}`,
    title: `第${interactions.length + 1}组 · 介质交互`,
    point: candidate.point,
    objectId: candidate.medium.id,
    objectType: "medium",
    incidenceDeg: incidence,
    refractionDeg: refractionAngle,
    mediumIndex: candidate.medium.refractiveIndex,
  });

  const nextMedium = candidate.type === "enter-medium" ? candidate.medium : null;
  const nextKind: RayKind = nextMedium ? "inside-medium" : "refraction";

  traceRecursive(
    add(candidate.point, scale(refraction.direction, EPS)),
    refraction.direction,
    mirrors,
    mediums,
    nextMedium,
    nextKind,
    depth - 1,
    rays,
    metrics,
    interactions,
    counter,
    beamIndex,
  );
}

function initialMediumFor(light: LightSource, mediums: MediumBlock[]): MediumBlock | null {
  return mediums.find((medium) => pointInMedium(light.position, medium)) ?? null;
}

function createBeamDirections(light: LightSource): Vector[] {
  if (light.beamMode !== "triple") {
    return [fromAngleDeg(light.angleDeg)];
  }

  const spread = light.beamSpreadDeg ?? 10;
  return [
    fromAngleDeg(light.angleDeg - spread),
    fromAngleDeg(light.angleDeg),
    fromAngleDeg(light.angleDeg + spread),
  ];
}

function buildMessage(metrics: MetricsBag, targetHit: boolean): string {
  if (metrics.totalInternalReflection) {
    return "当前场景已出现全反射，光线在介质边界处发生完全反射。";
  }
  if (targetHit) {
    return "光线已命中目标点，实验结果满足当前任务要求。";
  }
  if (metrics.refractionDeg !== undefined) {
    return "当前场景已形成折射路径，可继续比较不同介质和入射角条件下的变化。";
  }
  if (metrics.reflectionDeg !== undefined) {
    return "当前场景已形成反射路径，可继续观察法线两侧角度关系。";
  }
  return "请调整器材位置或参数，使光线与镜面或介质边界相交。";
}

export function traceScene(objects: SceneObject[]): TraceResult {
  const lights = objects.filter((item): item is LightSource => item.type === "light");
  const mirrors = objects.filter((item): item is Mirror => item.type === "mirror");
  const mediums = objects.filter((item): item is MediumBlock => item.type === "medium");
  const targets = objects.filter((item): item is TargetPoint => item.type === "target");

  const light = lights[0];
  if (!light) {
    return {
      rays: [],
      metrics: { beamMode: "single", rayCount: 0 },
      interactions: [],
      message: "当前场景没有光源，请先添加激光笔。",
      targetHit: false,
      score: 0,
    };
  }

  const metrics: MetricsBag = {
    beamMode: light.beamMode ?? "single",
  };
  const rays: RayPath[] = [];
  const interactions: InteractionGroup[] = [];
  const counter = { value: 1 };
  const beamDirections = createBeamDirections(light);
  const currentMedium = initialMediumFor(light, mediums);

  beamDirections.forEach((direction, index) => {
    traceRecursive(
      add(light.position, scale(direction, EPS * (index + 1))),
      direction,
      mirrors,
      mediums,
      currentMedium,
      "incident",
      MAX_BOUNCES,
      rays,
      metrics,
      interactions,
      counter,
      index,
    );
  });

  const targetState = markTargetHit(rays, targets);
  const targetHit = targetState.hit;
  const score = targetHit ? 100 : metrics.totalInternalReflection ? 90 : Math.min(80, rays.length * 8);

  return {
    rays,
    metrics: {
      incidenceDeg: metrics.incidenceDeg,
      reflectionDeg: metrics.reflectionDeg,
      refractionDeg: metrics.refractionDeg,
      mediumIndex: metrics.mediumIndex,
      totalInternalReflection: metrics.totalInternalReflection,
      beamMode: metrics.beamMode,
      rayCount: rays.filter((item) => item.kind !== "normal").length,
    },
    interactions,
    message: buildMessage(metrics, targetHit),
    hitPoint: interactions[0]?.point,
    targetHit,
    targetId: targetState.targetId,
    score,
  };
}
