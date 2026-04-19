export type Id = string;

export type Vector = {
  x: number;
  y: number;
};

export type Segment = {
  start: Vector;
  end: Vector;
};

export type BeamMode = "single" | "triple";
export type RayKind = "incident" | "reflection" | "refraction" | "inside-medium" | "normal";
export type EdgeName = "left" | "right" | "top" | "bottom" | "arc" | "diameter";

export type RectBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type RayIntersection = {
  point: Vector;
  tRay: number;
  tSeg: number;
};

export type RectIntersection = RayIntersection & {
  edge: EdgeName;
};

export type LightObject = {
  id: Id;
  type: "light";
  position: Vector;
  angleDeg: number;
  color: string;
  beamMode: BeamMode;
  beamSpreadDeg: number;
};

export type PlaneMirror = {
  id: Id;
  type: "mirror";
  kind: "plane";
  center: Vector;
  length: number;
  rotationDeg: number;
  stroke: string;
};

export type CurvedMirror = {
  id: Id;
  type: "mirror";
  kind: "concave" | "convex";
  center: Vector;
  radius: number;
  apertureDeg: number;
  rotationDeg: number;
  stroke: string;
};

export type MirrorObject = PlaneMirror | CurvedMirror;

export type RectMedium = {
  id: Id;
  type: "medium";
  kind: "rect";
  x: number;
  y: number;
  width: number;
  height: number;
  refractiveIndex: number;
  label: string;
};

export type SemicircleMedium = {
  id: Id;
  type: "medium";
  kind: "semicircle";
  center: Vector;
  radius: number;
  rotationDeg: number;
  refractiveIndex: number;
  label: string;
};

export type MediumObject = RectMedium | SemicircleMedium;

export type TargetObject = {
  id: Id;
  type: "target";
  position: Vector;
  radius: number;
  fill: string;
};

export type ProtractorObject = {
  id: Id;
  type: "protractor";
  position: Vector;
  radius: number;
  rotationDeg: number;
  snappedInteractionId?: string;
};

export type SceneObject = LightObject | MirrorObject | MediumObject | TargetObject | ProtractorObject;

export type RayPath = {
  id: Id;
  kind: RayKind;
  points: Vector[];
  color: string;
  dashed?: boolean;
  width?: number;
};

export type InteractionGroup = {
  id: Id;
  title: string;
  point: Vector;
  objectId: Id;
  objectType: "mirror" | "medium";
  incidenceDeg?: number;
  reflectionDeg?: number;
  refractionDeg?: number;
  mediumIndex?: number;
  totalInternalReflection?: boolean;
};

export type AngleMetrics = {
  incidenceDeg?: number;
  reflectionDeg?: number;
  refractionDeg?: number;
  mediumIndex?: number;
  totalInternalReflection?: boolean;
  beamMode: BeamMode;
  rayCount: number;
};

export type TraceResult = {
  rays: RayPath[];
  metrics: AngleMetrics;
  interactions: InteractionGroup[];
  message: string;
  hitPoint?: Vector;
  targetHit: boolean;
  targetId?: Id;
  score?: number;
};

export type LessonDefinition = {
  id: string;
  title: string;
  subtitle: string;
  goal: string;
  scene: SceneObject[];
  steps: string[];
  introText: string;
  guideText: string;
  phenomenon?: string;
  mediaId?: string;
};

export type ChallengeDefinition = {
  id: string;
  title: string;
  description: string;
  successText: string;
  scene: SceneObject[];
  scoreHint?: string;
  mediaId?: string;
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

// Backward-compatible aliases for the rest of the codebase.
export type LightSource = LightObject;
export type Mirror = MirrorObject;
export type MediumBlock = MediumObject;
export type TargetPoint = TargetObject;
export type ProtractorTool = ProtractorObject;

// Legacy aliases kept temporarily to avoid cross-file churn.
export type RaySegment = {
  from: Vector;
  to: Vector;
  color: string;
  dashed?: boolean;
};
export type InteractionType = "reflection" | "refraction" | "internal-reflection";
export type InteractionInfo = {
  point: Vector;
  normalAngleDeg: number;
  incidentAngleDeg?: number;
  reflectionAngleDeg?: number;
  refractionAngleDeg?: number;
  sourceMediumIndex: number;
  targetMediumIndex: number;
  type: InteractionType;
};
