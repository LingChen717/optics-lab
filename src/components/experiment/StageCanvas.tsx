import { useEffect, useMemo, useRef, useState } from "react";
import { Arc, Circle, Group, Layer, Line, Rect, Stage, Text } from "react-konva";
import { isCurvedMirror, isSemicircleMedium } from "../../engine/geometry/intersection";
import { distance, rotateDeg, scale, toFlatPoints } from "../../engine/math/vector";
import type {
  CurvedMirror,
  InteractionGroup,
  LightSource,
  MediumBlock,
  Mirror,
  PlaneMirror,
  ProtractorTool,
  RectMedium,
  SemicircleMedium,
  TargetPoint,
  Vector,
} from "../../engine/models/types";
import { useExperimentStore } from "../../store/useExperimentStore";

const DEFAULT_STAGE = { width: 960, height: 580 };
const MIN_STAGE_WIDTH = 320;
const MIN_STAGE_HEIGHT = 420;
const ASPECT_RATIO = 1.65;
const LIGHT_ARROW_LENGTH = 36;
const TOP_SAFE = 64;
const SNAP_DISTANCE = 28;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function arcPolyline(center: Vector, radius: number, startDeg: number, endDeg: number, step = 4): Vector[] {
  const points: Vector[] = [];
  const forward = startDeg <= endDeg;
  const increment = forward ? step : -step;

  for (let deg = startDeg; forward ? deg <= endDeg : deg >= endDeg; deg += increment) {
    const rad = (deg * Math.PI) / 180;
    points.push({ x: center.x + radius * Math.cos(rad), y: center.y + radius * Math.sin(rad) });
  }

  const endRad = (endDeg * Math.PI) / 180;
  points.push({ x: center.x + radius * Math.cos(endRad), y: center.y + radius * Math.sin(endRad) });
  return points;
}

function curvedMirrorPointsRelative(mirror: Mirror): Vector[] {
  if (!isCurvedMirror(mirror)) return [];
  return arcPolyline({ x: 0, y: 0 }, mirror.radius, -mirror.apertureDeg / 2, mirror.apertureDeg / 2);
}

function semicirclePointsRelative(medium: MediumBlock): Vector[] {
  if (!isSemicircleMedium(medium)) return [];
  return arcPolyline({ x: 0, y: 0 }, medium.radius, 180, 360);
}

function renderProtractorTicks(radius: number) {
  const ticks = [];
  for (let deg = 0; deg <= 180; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const outer = { x: Math.cos(Math.PI - rad) * radius, y: -Math.sin(Math.PI - rad) * radius };
    const innerLength = isMajor ? 14 : 8;
    const inner = {
      x: Math.cos(Math.PI - rad) * (radius - innerLength),
      y: -Math.sin(Math.PI - rad) * (radius - innerLength),
    };

    ticks.push(
      <Line
        key={`tick-${deg}`}
        points={[outer.x, outer.y, inner.x, inner.y]}
        stroke="#d97706"
        strokeWidth={isMajor ? 2 : 1}
      />,
    );

    if (isMajor) {
      const labelRadius = radius - 24;
      const label = {
        x: Math.cos(Math.PI - rad) * labelRadius,
        y: -Math.sin(Math.PI - rad) * labelRadius,
      };
      ticks.push(
        <Text
          key={`label-${deg}`}
          x={label.x - 8}
          y={label.y - 8}
          text={String(deg)}
          fontSize={11}
          fill="#92400e"
        />,
      );
    }
  }
  return ticks;
}

function boundCenter(position: Vector, stageWidth: number, stageHeight: number, margin: number): Vector {
  return {
    x: clamp(position.x, margin, stageWidth - margin),
    y: clamp(position.y, TOP_SAFE + margin, stageHeight - margin),
  };
}

function boundRect(position: Vector, stageWidth: number, stageHeight: number, width: number, height: number): Vector {
  return {
    x: clamp(position.x, 0, stageWidth - width),
    y: clamp(position.y, TOP_SAFE, stageHeight - height),
  };
}

function nearestInteraction(point: Vector, interactions: InteractionGroup[]): InteractionGroup | null {
  let best: InteractionGroup | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const item of interactions) {
    const d = distance(point, item.point);
    if (d < bestDistance) {
      bestDistance = d;
      best = item;
    }
  }
  return best && bestDistance <= SNAP_DISTANCE ? best : null;
}

function protractorReadout(group?: InteractionGroup | null): string {
  if (!group) return "读数：--";
  if (group.refractionDeg !== undefined) return `读数：${group.refractionDeg.toFixed(1)}°`;
  if (group.reflectionDeg !== undefined) return `读数：${group.reflectionDeg.toFixed(1)}°`;
  if (group.incidenceDeg !== undefined) return `读数：${group.incidenceDeg.toFixed(1)}°`;
  return "读数：--";
}

export default function StageCanvas() {
  const objects = useExperimentStore((state) => state.objects);
  const trace = useExperimentStore((state) => state.trace);
  const focusedInteractionId = useExperimentStore((state) => state.focusedInteractionId);
  const updateObject = useExperimentStore((state) => state.updateObject);
  const selectObject = useExperimentStore((state) => state.selectObject);
  const setFocusedInteraction = useExperimentStore((state) => state.setFocusedInteraction);

  const updateLight = (id: string, patch: Partial<LightSource>) => updateObject<LightSource>(id, patch);
  const updateRectMedium = (id: string, patch: Partial<RectMedium>) => updateObject<RectMedium>(id, patch);
  const updateSemicircleMedium = (id: string, patch: Partial<SemicircleMedium>) => updateObject<SemicircleMedium>(id, patch);
  const updatePlaneMirror = (id: string, patch: Partial<PlaneMirror>) => updateObject<PlaneMirror>(id, patch);
  const updateCurvedMirror = (id: string, patch: Partial<CurvedMirror>) => updateObject<CurvedMirror>(id, patch);
  const updateTarget = (id: string, patch: Partial<TargetPoint>) => updateObject<TargetPoint>(id, patch);
  const updateProtractor = (id: string, patch: Partial<ProtractorTool>) => updateObject<ProtractorTool>(id, patch);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState(DEFAULT_STAGE);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const updateSize = () => {
      const nextWidth = clamp(element.clientWidth - 2, MIN_STAGE_WIDTH, 1600);
      const viewportHeight = typeof window === "undefined" ? 900 : window.innerHeight;
      const nextHeight = clamp(nextWidth / ASPECT_RATIO, MIN_STAGE_HEIGHT, viewportHeight * 0.7);
      setStageSize({ width: Math.round(nextWidth), height: Math.round(nextHeight) });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(element);
    window.addEventListener("resize", updateSize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  const lights = useMemo(() => objects.filter((item): item is LightSource => item.type === "light"), [objects]);
  const mirrors = useMemo(() => objects.filter((item): item is Mirror => item.type === "mirror"), [objects]);
  const mediums = useMemo(() => objects.filter((item): item is MediumBlock => item.type === "medium"), [objects]);
  const targets = useMemo(() => objects.filter((item): item is TargetPoint => item.type === "target"), [objects]);
  const protractors = useMemo(() => objects.filter((item): item is ProtractorTool => item.type === "protractor"), [objects]);
  const focusedInteraction = trace.interactions.find((item) => item.id === focusedInteractionId) ?? null;

  useEffect(() => {
    for (const tool of protractors) {
      if (!tool.snappedInteractionId) continue;
      const interaction = trace.interactions.find((item) => item.id === tool.snappedInteractionId);
      if (!interaction) {
        updateProtractor(tool.id, { snappedInteractionId: undefined });
        continue;
      }
      if (distance(tool.position, interaction.point) > 1) {
        updateProtractor(tool.id, { position: interaction.point });
      }
    }
  }, [protractors, trace.interactions, updateProtractor]);

  return (
    <div className="canvas-shell">
      <div className="canvas-frame" ref={containerRef}>
        <Stage width={stageSize.width} height={stageSize.height}>
          <Layer>
            <Rect width={stageSize.width} height={stageSize.height} fill="#f8fafc" />
            <Line points={[0, stageSize.height / 2, stageSize.width, stageSize.height / 2]} stroke="#d7e3f4" dash={[6, 6]} />

            {mediums.map((medium) => {
              if (isSemicircleMedium(medium)) {
                const arc = semicirclePointsRelative(medium);
                return (
                  <Group
                    key={medium.id}
                    x={medium.center.x}
                    y={medium.center.y}
                    rotation={medium.rotationDeg}
                    draggable
                    dragBoundFunc={(pos) => {
                      const bounded = boundCenter(pos, stageSize.width, stageSize.height, medium.radius + 8);
                      return { x: bounded.x, y: bounded.y };
                    }}
                    onClick={(event) => {
                      event.cancelBubble = true;
                      selectObject(medium.id);
                    }}
                    onDragMove={(event) => {
                      updateSemicircleMedium(medium.id, { center: { x: event.target.x(), y: event.target.y() } });
                    }}
                  >
                    <Line points={toFlatPoints(arc)} stroke="#0284c7" strokeWidth={3} fill="rgba(14,165,233,0.16)" closed={false} />
                    <Line points={[-medium.radius, 0, medium.radius, 0]} stroke="#0284c7" strokeWidth={3} />
                    <Text x={-94} y={-medium.radius - 40} text={medium.label} fontSize={14} fontStyle="bold" fill="#075985" />
                    <Text x={-94} y={-medium.radius - 20} text={`n=${medium.refractiveIndex.toFixed(2)}  R=${medium.radius}  α=${Math.round(medium.rotationDeg)}°`} fontSize={13} fill="#075985" />
                  </Group>
                );
              }

              return (
                <Group
                  key={medium.id}
                  x={medium.x}
                  y={medium.y}
                  draggable
                  dragBoundFunc={(pos) => {
                    const bounded = boundRect(pos, stageSize.width, stageSize.height, medium.width, medium.height);
                    return { x: bounded.x, y: bounded.y };
                  }}
                  onClick={(event) => {
                    event.cancelBubble = true;
                    selectObject(medium.id);
                  }}
                  onDragMove={(event) => {
                    updateRectMedium(medium.id, { x: event.target.x(), y: event.target.y() });
                  }}
                >
                  <Rect width={medium.width} height={medium.height} fill="rgba(14,165,233,0.18)" stroke="#0284c7" strokeWidth={2} cornerRadius={16} />
                  <Text x={14} y={10} text={medium.label} fontSize={14} fontStyle="bold" fill="#075985" />
                  <Text x={14} y={30} text={`n=${medium.refractiveIndex.toFixed(2)}  W=${medium.width}  H=${medium.height}`} fontSize={12} fill="#075985" />
                </Group>
              );
            })}

            {mirrors.map((mirror) => {
              if (isCurvedMirror(mirror)) {
                const arc = curvedMirrorPointsRelative(mirror);
                const caption = mirror.kind === "concave" ? "凹面镜" : "凸面镜";
                return (
                  <Group
                    key={mirror.id}
                    x={mirror.center.x}
                    y={mirror.center.y}
                    rotation={mirror.rotationDeg}
                    draggable
                    dragBoundFunc={(pos) => {
                      const bounded = boundCenter(pos, stageSize.width, stageSize.height, mirror.radius + 12);
                      return { x: bounded.x, y: bounded.y };
                    }}
                    onClick={(event) => {
                      event.cancelBubble = true;
                      selectObject(mirror.id);
                    }}
                    onDragMove={(event) => {
                      updateCurvedMirror(mirror.id, { center: { x: event.target.x(), y: event.target.y() } });
                    }}
                  >
                    <Line points={toFlatPoints(arc)} stroke={mirror.stroke} strokeWidth={5} lineCap="round" lineJoin="round" />
                    <Text x={-68} y={-mirror.radius - 26} text={caption} fontSize={14} fontStyle="bold" fill={mirror.stroke} />
                    <Text x={-68} y={-mirror.radius - 8} text={`R=${mirror.radius}  θ=${Math.round(mirror.apertureDeg)}°`} fontSize={12} fill={mirror.stroke} />
                  </Group>
                );
              }

              return (
                <Group
                  key={mirror.id}
                  x={mirror.center.x}
                  y={mirror.center.y}
                  rotation={mirror.rotationDeg}
                  draggable
                  dragBoundFunc={(pos) => {
                    const bounded = boundCenter(pos, stageSize.width, stageSize.height, mirror.length / 2 + 12);
                    return { x: bounded.x, y: bounded.y };
                  }}
                  onClick={(event) => {
                    event.cancelBubble = true;
                    selectObject(mirror.id);
                  }}
                  onDragMove={(event) => {
                    updatePlaneMirror(mirror.id, { center: { x: event.target.x(), y: event.target.y() } });
                  }}
                >
                  <Line points={[-mirror.length / 2, 0, mirror.length / 2, 0]} stroke={mirror.stroke} strokeWidth={6} lineCap="round" />
                  <Text x={mirror.length / 2 + 10} y={-24} text="平面镜" fontSize={14} fontStyle="bold" fill="#0f172a" />
                  <Text x={mirror.length / 2 + 10} y={-6} text={`L=${mirror.length}  α=${Math.round(mirror.rotationDeg)}°`} fontSize={12} fill="#0f172a" />
                </Group>
              );
            })}

            {trace.rays.map((ray, index) => (
              <Line
                key={`${ray.id}-${index}`}
                points={toFlatPoints(ray.points)}
                stroke={ray.color}
                strokeWidth={ray.width ?? 3}
                dash={ray.dashed ? [8, 6] : undefined}
                lineCap="round"
                lineJoin="round"
              />
            ))}

            {trace.interactions.map((group, index) => {
              const focused = group.id === focusedInteractionId;
              return (
                <Group
                  key={`point-${group.id}`}
                  onMouseEnter={() => setFocusedInteraction(group.id)}
                  onClick={() => setFocusedInteraction(group.id)}
                >
                  <Circle x={group.point.x} y={group.point.y} radius={focused ? 10 : 8} fill={focused ? "#0f172a" : "#1d4ed8"} />
                  <Text x={group.point.x - 3} y={group.point.y - 6} text={String(index + 1)} fontSize={10} fontStyle="bold" fill="#ffffff" />
                </Group>
              );
            })}

            {focusedInteraction ? (
              <Group>
                <Rect
                  x={focusedInteraction.point.x + 12}
                  y={focusedInteraction.point.y - 34}
                  width={128}
                  height={28}
                  cornerRadius={12}
                  fill="rgba(255,255,255,0.92)"
                  stroke="#cfe0f5"
                />
                <Text
                  x={focusedInteraction.point.x + 22}
                  y={focusedInteraction.point.y - 27}
                  text={`交互点 ${trace.interactions.findIndex((item) => item.id === focusedInteraction.id) + 1}`}
                  fontSize={12}
                  fontStyle="bold"
                  fill="#0f172a"
                />
              </Group>
            ) : null}

            {targets.map((target) => (
              <Group
                key={target.id}
                x={target.position.x}
                y={target.position.y}
                draggable
                dragBoundFunc={(pos) => {
                  const bounded = boundCenter(pos, stageSize.width, stageSize.height, target.radius + 8);
                  return { x: bounded.x, y: bounded.y };
                }}
                onClick={(event) => {
                  event.cancelBubble = true;
                  selectObject(target.id);
                }}
                onDragMove={(event) => {
                  updateTarget(target.id, { position: { x: event.target.x(), y: event.target.y() } });
                }}
              >
                <Circle radius={target.radius} fill={target.fill} opacity={0.2} stroke={target.fill} strokeWidth={3} />
                <Circle radius={5} fill={target.fill} />
                <Text x={target.radius + 8} y={-10} text={`目标点 r=${target.radius}`} fontSize={12} fill="#065f46" />
              </Group>
            ))}

            {protractors.map((tool) => {
              const snapped = trace.interactions.find((item) => item.id === tool.snappedInteractionId) ?? null;
              return (
                <Group
                  key={tool.id}
                  x={tool.position.x}
                  y={tool.position.y}
                  rotation={tool.rotationDeg}
                  draggable
                  dragBoundFunc={(pos) => {
                    const bounded = boundCenter(pos, stageSize.width, stageSize.height, tool.radius + 8);
                    return { x: bounded.x, y: bounded.y };
                  }}
                  onClick={(event) => {
                    event.cancelBubble = true;
                    selectObject(tool.id);
                    if (tool.snappedInteractionId) setFocusedInteraction(tool.snappedInteractionId);
                  }}
                  onDragMove={(event) => {
                    updateProtractor(tool.id, {
                      position: { x: event.target.x(), y: event.target.y() },
                      snappedInteractionId: undefined,
                    });
                  }}
                  onDragEnd={(event) => {
                    const moved = { x: event.target.x(), y: event.target.y() };
                    const nearest = nearestInteraction(moved, trace.interactions);
                    if (nearest) {
                      updateProtractor(tool.id, { position: nearest.point, snappedInteractionId: nearest.id });
                      setFocusedInteraction(nearest.id);
                    } else {
                      updateProtractor(tool.id, { position: moved, snappedInteractionId: undefined });
                    }
                  }}
                >
                  <Arc innerRadius={tool.radius - 1} outerRadius={tool.radius + 1} angle={180} rotation={180} stroke="#f59e0b" strokeWidth={2} />
                  <Line points={[-tool.radius, 0, tool.radius, 0]} stroke="#f59e0b" strokeWidth={2} />
                  {renderProtractorTicks(tool.radius)}
                  <Text x={-30} y={12} text="量角器" fontSize={12} fill="#b45309" />
                  <Text x={-40} y={tool.radius * 0.25} text={protractorReadout(snapped)} fontSize={12} fontStyle="bold" fill="#92400e" />
                </Group>
              );
            })}

            {lights.map((light) => {
              const arrowVector = scale(rotateDeg({ x: 1, y: 0 }, light.angleDeg), LIGHT_ARROW_LENGTH);
              const arrowHeadLeft = scale(rotateDeg({ x: -1, y: 0 }, light.angleDeg - 25), 12);
              const arrowHeadRight = scale(rotateDeg({ x: -1, y: 0 }, light.angleDeg + 25), 12);

              return (
                <Group key={light.id}>
                  <Line points={toFlatPoints([light.position, { x: light.position.x + arrowVector.x, y: light.position.y + arrowVector.y }])} stroke="#1d4ed8" strokeWidth={3} lineCap="round" />
                  <Line
                    points={toFlatPoints([
                      { x: light.position.x + arrowVector.x, y: light.position.y + arrowVector.y },
                      { x: light.position.x + arrowVector.x + arrowHeadLeft.x, y: light.position.y + arrowVector.y + arrowHeadLeft.y },
                    ])}
                    stroke="#1d4ed8"
                    strokeWidth={3}
                    lineCap="round"
                  />
                  <Line
                    points={toFlatPoints([
                      { x: light.position.x + arrowVector.x, y: light.position.y + arrowVector.y },
                      { x: light.position.x + arrowVector.x + arrowHeadRight.x, y: light.position.y + arrowVector.y + arrowHeadRight.y },
                    ])}
                    stroke="#1d4ed8"
                    strokeWidth={3}
                    lineCap="round"
                  />
                  <Circle
                    x={light.position.x}
                    y={light.position.y}
                    radius={14}
                    fill={light.color}
                    shadowBlur={10}
                    shadowOpacity={0.2}
                    draggable
                    dragBoundFunc={(pos) => {
                      const bounded = boundCenter(pos, stageSize.width, stageSize.height, 18);
                      return { x: bounded.x, y: bounded.y };
                    }}
                    onClick={(event) => {
                      event.cancelBubble = true;
                      selectObject(light.id);
                    }}
                    onDragMove={(event) => {
                      updateLight(light.id, { position: { x: event.target.x(), y: event.target.y() } });
                    }}
                  />
                  <Text x={light.position.x + 18} y={light.position.y - 12} text={light.beamMode === "triple" ? "三光束激光" : "激光笔"} fontSize={13} fontStyle="bold" fill="#991b1b" />
                  <Text x={light.position.x + 18} y={light.position.y + 6} text={`方向=${Math.round(light.angleDeg)}°`} fontSize={12} fill="#991b1b" />
                </Group>
              );
            })}

            <Rect x={14} y={12} width={280} height={42} cornerRadius={14} fill="rgba(255,255,255,0.88)" stroke="#d6e2f2" />
            <Text x={28} y={24} text="光学实验操作区" fontSize={18} fontStyle="bold" fill="#0f172a" />
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
