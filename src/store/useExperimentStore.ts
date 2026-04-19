import { create } from "zustand";
import { lessons } from "../data/lessons";
import { traceScene } from "../engine/optics/trace";
import type { LessonDefinition, SceneObject, TraceResult } from "../engine/models/types";
import { createId } from "../utils/id";

function cloneScene(scene: SceneObject[]): SceneObject[] {
  if (typeof structuredClone === "function") {
    return structuredClone(scene);
  }
  return JSON.parse(JSON.stringify(scene)) as SceneObject[];
}

function initialLesson(): LessonDefinition {
  return lessons[0];
}

type AddKind =
  | "mirror"
  | "concave"
  | "convex"
  | "medium"
  | "water"
  | "semicircle"
  | "target"
  | "protractor";

type ExperimentState = {
  currentLessonId: string;
  objects: SceneObject[];
  selectedObjectId: string | null;
  trace: TraceResult;
  focusedInteractionId: string | null;
  setLesson: (lessonId: string) => void;
  resetCurrentLesson: () => void;
  setObjects: (objects: SceneObject[]) => void;
  selectObject: (id: string | null) => void;
  setFocusedInteraction: (id: string | null) => void;
  updateObject: <T extends SceneObject>(id: string, patch: Partial<T>) => void;
  addObject: (kind: AddKind) => void;
  removeSelectedObject: () => void;
};

function computeTrace(objects: SceneObject[]): TraceResult {
  return traceScene(objects);
}

function normalizeFocusedInteraction(trace: TraceResult, focusedInteractionId: string | null): string | null {
  if (!focusedInteractionId) return null;
  return trace.interactions.some((item) => item.id === focusedInteractionId) ? focusedInteractionId : null;
}

function mergeSceneObject<T extends SceneObject>(object: T, patch: Partial<T>): T {
  return { ...object, ...patch };
}

export const useExperimentStore = create<ExperimentState>((set, get) => ({
  currentLessonId: initialLesson().id,
  objects: cloneScene(initialLesson().scene),
  selectedObjectId: null,
  trace: computeTrace(cloneScene(initialLesson().scene)),
  focusedInteractionId: null,
  setLesson: (lessonId) => {
    const lesson = lessons.find((item) => item.id === lessonId) ?? initialLesson();
    const objects = cloneScene(lesson.scene);
    const trace = computeTrace(objects);
    set({
      currentLessonId: lesson.id,
      objects,
      selectedObjectId: null,
      trace,
      focusedInteractionId: trace.interactions[0]?.id ?? null,
    });
  },
  resetCurrentLesson: () => {
    const lesson = lessons.find((item) => item.id === get().currentLessonId) ?? initialLesson();
    const objects = cloneScene(lesson.scene);
    const trace = computeTrace(objects);
    set({
      objects,
      selectedObjectId: null,
      trace,
      focusedInteractionId: trace.interactions[0]?.id ?? null,
    });
  },
  setObjects: (objects) => {
    const trace = computeTrace(objects);
    set({
      objects,
      selectedObjectId: null,
      trace,
      focusedInteractionId: trace.interactions[0]?.id ?? null,
    });
  },
  selectObject: (id) => set({ selectedObjectId: id }),
  setFocusedInteraction: (id) => set({ focusedInteractionId: id }),
  updateObject: (id, patch) => {
    const objects = get().objects.map((item) => {
      if (item.id !== id) {
        return item;
      }
      return mergeSceneObject(item, patch as Partial<typeof item>);
    });
    const trace = computeTrace(objects);
    set({
      objects,
      trace,
      focusedInteractionId: normalizeFocusedInteraction(trace, get().focusedInteractionId) ?? trace.interactions[0]?.id ?? null,
    });
  },
  addObject: (kind) => {
    const object: SceneObject =
      kind === "mirror"
        ? {
            id: createId("mirror"),
            type: "mirror",
            kind: "plane",
            center: { x: 520, y: 220 },
            length: 180,
            rotationDeg: -35,
            stroke: "#0f172a",
          }
        : kind === "concave"
          ? {
              id: createId("mirror"),
              type: "mirror",
              kind: "concave",
              center: { x: 560, y: 240 },
              radius: 120,
              apertureDeg: 80,
              rotationDeg: 180,
              stroke: "#7c3aed",
            }
          : kind === "convex"
            ? {
                id: createId("mirror"),
                type: "mirror",
                kind: "convex",
                center: { x: 560, y: 260 },
                radius: 120,
                apertureDeg: 80,
                rotationDeg: 180,
                stroke: "#0ea5e9",
              }
            : kind === "medium"
              ? {
                  id: createId("medium"),
                  type: "medium",
                  kind: "rect",
                  x: 380,
                  y: 180,
                  width: 160,
                  height: 180,
                  refractiveIndex: 1.5,
                  label: "玻璃砖",
                }
              : kind === "water"
                ? {
                    id: createId("medium"),
                    type: "medium",
                    kind: "rect",
                    x: 360,
                    y: 210,
                    width: 200,
                    height: 150,
                    refractiveIndex: 1.33,
                    label: "水槽",
                  }
                : kind === "semicircle"
                  ? {
                      id: createId("medium"),
                      type: "medium",
                      kind: "semicircle",
                      center: { x: 470, y: 310 },
                      radius: 110,
                      rotationDeg: 0,
                      refractiveIndex: 1.5,
                      label: "半圆玻璃块",
                    }
                  : kind === "protractor"
                    ? {
                        id: createId("protractor"),
                        type: "protractor",
                        position: { x: 560, y: 220 },
                        radius: 70,
                        rotationDeg: 0,
                      }
                    : {
                        id: createId("target"),
                        type: "target",
                        position: { x: 730, y: 190 },
                        radius: 18,
                        fill: "#10b981",
                      };
    const objects = [...get().objects, object];
    const trace = computeTrace(objects);
    set({
      objects,
      selectedObjectId: object.id,
      trace,
      focusedInteractionId: trace.interactions[0]?.id ?? null,
    });
  },
  removeSelectedObject: () => {
    const selectedObjectId = get().selectedObjectId;
    if (!selectedObjectId) {
      return;
    }
    const objects = get().objects.filter((item) => item.id !== selectedObjectId || item.type === "light");
    const trace = computeTrace(objects);
    set({
      objects,
      selectedObjectId: null,
      trace,
      focusedInteractionId: normalizeFocusedInteraction(trace, get().focusedInteractionId) ?? trace.interactions[0]?.id ?? null,
    });
  },
}));
