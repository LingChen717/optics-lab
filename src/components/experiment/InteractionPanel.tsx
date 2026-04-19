import type { InteractionGroup, ProtractorTool } from "../../engine/models/types";
import { useExperimentStore } from "../../store/useExperimentStore";
import SectionCard from "../common/SectionCard";

function formatAngle(label: string, value?: number) {
  return value === undefined ? `${label}：--` : `${label}：${value.toFixed(1)}°`;
}

function formatMedium(value?: number) {
  return value === undefined ? "折射率：--" : `折射率：${value.toFixed(2)}`;
}

function objectLabel(group: InteractionGroup) {
  return group.objectType === "mirror" ? "镜面交互点" : "介质交互点";
}

function measurementLabel(group: InteractionGroup) {
  if (group.refractionDeg !== undefined) return formatAngle("量角器读数", group.refractionDeg);
  if (group.reflectionDeg !== undefined) return formatAngle("量角器读数", group.reflectionDeg);
  if (group.incidenceDeg !== undefined) return formatAngle("量角器读数", group.incidenceDeg);
  return "量角器读数：--";
}

export default function InteractionPanel() {
  const interactions = useExperimentStore((state) => state.trace.interactions);
  const focusedInteractionId = useExperimentStore((state) => state.focusedInteractionId);
  const setFocusedInteraction = useExperimentStore((state) => state.setFocusedInteraction);
  const objects = useExperimentStore((state) => state.objects);
  const protractor = objects.find((item): item is ProtractorTool => item.type === "protractor") ?? null;

  return (
    <SectionCard title="交互参数" subtitle="按交互点分组显示各处的角度、折射率与量角器测读结果">
      {interactions.length === 0 ? (
        <div className="muted">完成有效的反射或折射后，此处将显示对应交互点的实验数据。</div>
      ) : (
        <div className="interaction-list">
          {interactions.map((group, index) => {
            const focused = group.id === focusedInteractionId;
            const measured = protractor?.snappedInteractionId === group.id;
            return (
              <article
                key={group.id}
                className={`interaction-card${focused ? " is-focused" : ""}${measured ? " is-measured" : ""}`}
                onMouseEnter={() => setFocusedInteraction(group.id)}
                onClick={() => setFocusedInteraction(group.id)}
              >
                <div className="interaction-head">
                  <span className="interaction-index">{index + 1}</span>
                  <div>
                    <div className="interaction-title">{group.title}</div>
                    <div className="interaction-subtitle">{objectLabel(group)}</div>
                  </div>
                  {measured ? <span className="badge primary">量角器已对准</span> : null}
                </div>

                <div className="interaction-grid">
                  <div className="interaction-item">{formatAngle("入射角", group.incidenceDeg)}</div>
                  {group.reflectionDeg !== undefined ? <div className="interaction-item">{formatAngle("反射角", group.reflectionDeg)}</div> : null}
                  {group.refractionDeg !== undefined ? <div className="interaction-item">{formatAngle("折射角", group.refractionDeg)}</div> : null}
                  {group.objectType === "medium" || group.mediumIndex !== undefined ? <div className="interaction-item">{formatMedium(group.mediumIndex)}</div> : null}
                  {measured ? <div className="interaction-item emphasis">{measurementLabel(group)}</div> : null}
                  {group.totalInternalReflection ? <div className="interaction-item emphasis">实验现象：全反射</div> : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}
