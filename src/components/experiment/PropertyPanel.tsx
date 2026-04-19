import type { ChangeEvent, ReactNode } from "react";
import type { CurvedMirror, LightSource, PlaneMirror, ProtractorTool, RectMedium, SceneObject, SemicircleMedium, TargetPoint } from "../../engine/models/types";
import { useExperimentStore } from "../../store/useExperimentStore";
import SectionCard from "../common/SectionCard";

function formatNumber(value: number, digits = 0) {
  return digits > 0 ? value.toFixed(digits) : String(Math.round(value));
}

type Preset = {
  label: string;
  patch: Record<string, number | string>;
};

function PresetButtons({ presets, onApply }: { presets: Preset[]; onApply: (patch: Record<string, number | string>) => void }) {
  return (
    <div className="preset-list">
      {presets.map((preset) => (
        <button key={preset.label} type="button" className="preset-chip" onClick={() => onApply(preset.patch)}>
          {preset.label}
        </button>
      ))}
    </div>
  );
}

function currentObjectLabel(selected: SceneObject) {
  if (selected.type === "mirror") {
    if (selected.kind === "concave") return "凹面镜";
    if (selected.kind === "convex") return "凸面镜";
    return "平面镜";
  }
  if (selected.type === "medium") {
    return selected.kind === "semicircle" ? "半圆玻璃块" : selected.label;
  }
  if (selected.type === "light") return "激光笔";
  if (selected.type === "target") return "目标点";
  return "量角器";
}

function PanelLayout({ selectedLabel, children, onRemove, removable = true }: { selectedLabel: string; children: ReactNode; onRemove: () => void; removable?: boolean }) {
  return (
    <SectionCard title="参数设置" subtitle="依据常用实验取值提供标准参数与可调范围">
      <div className="property-grid">
        <div className="badge primary">当前对象：{selectedLabel}</div>
        {children}
        {removable ? (
          <button className="btn danger" onClick={onRemove}>
            删除当前对象
          </button>
        ) : null}
      </div>
    </SectionCard>
  );
}

export default function PropertyPanel() {
  const objects = useExperimentStore((state) => state.objects);
  const selectedObjectId = useExperimentStore((state) => state.selectedObjectId);
  const updateObject = useExperimentStore((state) => state.updateObject);
  const removeSelectedObject = useExperimentStore((state) => state.removeSelectedObject);

  const selected = objects.find((item) => item.id === selectedObjectId) ?? null;

  if (!selected) {
    return (
      <SectionCard title="参数设置" subtitle="依据常用实验取值提供标准参数与可调范围">
        <div className="muted">请先在实验区中选择一个对象。</div>
      </SectionCard>
    );
  }

  if (selected.type === "light") {
    const updateLight = (patch: Partial<LightSource>) => updateObject<LightSource>(selected.id, patch);
    const onNumber = (field: "angleDeg" | "beamSpreadDeg") => (event: ChangeEvent<HTMLInputElement>) => {
      updateLight({ [field]: Number(event.target.value) } as Pick<LightSource, typeof field>);
    };

    return (
      <PanelLayout selectedLabel={currentObjectLabel(selected)} onRemove={removeSelectedObject} removable={false}>
        <label className="control-item">
          <span>光源方向角：{formatNumber(selected.angleDeg)}°</span>
          <input className="range-input" type="range" min={-180} max={180} step={1} value={selected.angleDeg} onChange={onNumber("angleDeg")} />
        </label>
        <PresetButtons
          presets={[
            { label: "0°", patch: { angleDeg: 0 } },
            { label: "15°", patch: { angleDeg: 15 } },
            { label: "30°", patch: { angleDeg: 30 } },
            { label: "45°", patch: { angleDeg: 45 } },
            { label: "60°", patch: { angleDeg: 60 } },
            { label: "-30°", patch: { angleDeg: -30 } },
            { label: "-45°", patch: { angleDeg: -45 } },
          ]}
          onApply={(patch) => updateLight(patch as Partial<LightSource>)}
        />
        <label className="control-item">
          <span>光束模式</span>
          <select className="input" value={selected.beamMode} onChange={(event) => updateLight({ beamMode: event.target.value as LightSource["beamMode"] })}>
            <option value="single">单光束</option>
            <option value="triple">三光束</option>
          </select>
        </label>
        <label className="control-item">
          <span>三光束展开角：{formatNumber(selected.beamSpreadDeg)}°</span>
          <input className="range-input" type="range" min={4} max={24} step={1} value={selected.beamSpreadDeg} onChange={onNumber("beamSpreadDeg")} />
        </label>
        <PresetButtons
          presets={[
            { label: "窄束 6°", patch: { beamSpreadDeg: 6 } },
            { label: "标准 10°", patch: { beamSpreadDeg: 10 } },
            { label: "宽束 15°", patch: { beamSpreadDeg: 15 } },
          ]}
          onApply={(patch) => updateLight(patch as Partial<LightSource>)}
        />
      </PanelLayout>
    );
  }

  if (selected.type === "mirror") {
    if (selected.kind === "plane") {
      const updateMirror = (patch: Partial<PlaneMirror>) => updateObject<PlaneMirror>(selected.id, patch);
      return (
        <PanelLayout selectedLabel={currentObjectLabel(selected)} onRemove={removeSelectedObject}>
          <label className="control-item">
            <span>镜面方向角：{formatNumber(selected.rotationDeg)}°</span>
            <input className="range-input" type="range" min={-180} max={180} step={1} value={selected.rotationDeg} onChange={(event) => updateMirror({ rotationDeg: Number(event.target.value) })} />
          </label>
          <PresetButtons
            presets={[
              { label: "-60°", patch: { rotationDeg: -60 } },
              { label: "-45°", patch: { rotationDeg: -45 } },
              { label: "-30°", patch: { rotationDeg: -30 } },
              { label: "0°", patch: { rotationDeg: 0 } },
              { label: "30°", patch: { rotationDeg: 30 } },
              { label: "45°", patch: { rotationDeg: 45 } },
            ]}
            onApply={(patch) => updateMirror(patch as Partial<PlaneMirror>)}
          />
          <label className="control-item">
            <span>平面镜长度：{formatNumber(selected.length)} px</span>
            <input className="range-input" type="range" min={80} max={320} step={1} value={selected.length} onChange={(event) => updateMirror({ length: Number(event.target.value) })} />
          </label>
          <PresetButtons
            presets={[
              { label: "短镜 120", patch: { length: 120 } },
              { label: "标准 180", patch: { length: 180 } },
              { label: "长镜 240", patch: { length: 240 } },
            ]}
            onApply={(patch) => updateMirror(patch as Partial<PlaneMirror>)}
          />
        </PanelLayout>
      );
    }

    const updateMirror = (patch: Partial<CurvedMirror>) => updateObject<CurvedMirror>(selected.id, patch);
    return (
      <PanelLayout selectedLabel={currentObjectLabel(selected)} onRemove={removeSelectedObject}>
        <label className="control-item">
          <span>镜面方向角：{formatNumber(selected.rotationDeg)}°</span>
          <input className="range-input" type="range" min={-180} max={180} step={1} value={selected.rotationDeg} onChange={(event) => updateMirror({ rotationDeg: Number(event.target.value) })} />
        </label>
        <PresetButtons
          presets={[
            { label: "-60°", patch: { rotationDeg: -60 } },
            { label: "-45°", patch: { rotationDeg: -45 } },
            { label: "-30°", patch: { rotationDeg: -30 } },
            { label: "0°", patch: { rotationDeg: 0 } },
            { label: "30°", patch: { rotationDeg: 30 } },
            { label: "45°", patch: { rotationDeg: 45 } },
          ]}
          onApply={(patch) => updateMirror(patch as Partial<CurvedMirror>)}
        />
        <label className="control-item">
          <span>曲率半径：{formatNumber(selected.radius)} px</span>
          <input className="range-input" type="range" min={60} max={220} step={1} value={selected.radius} onChange={(event) => updateMirror({ radius: Number(event.target.value) })} />
        </label>
        <PresetButtons
          presets={[
            { label: "小曲率 90", patch: { radius: 90 } },
            { label: "标准 120", patch: { radius: 120 } },
            { label: "大曲率 150", patch: { radius: 150 } },
          ]}
          onApply={(patch) => updateMirror(patch as Partial<CurvedMirror>)}
        />
        <label className="control-item">
          <span>开口角：{formatNumber(selected.apertureDeg)}°</span>
          <input className="range-input" type="range" min={30} max={150} step={1} value={selected.apertureDeg} onChange={(event) => updateMirror({ apertureDeg: Number(event.target.value) })} />
        </label>
        <PresetButtons
          presets={[
            { label: "窄开口 60°", patch: { apertureDeg: 60 } },
            { label: "标准 90°", patch: { apertureDeg: 90 } },
            { label: "宽开口 120°", patch: { apertureDeg: 120 } },
          ]}
          onApply={(patch) => updateMirror(patch as Partial<CurvedMirror>)}
        />
      </PanelLayout>
    );
  }

  if (selected.type === "medium") {
    if (selected.kind === "semicircle") {
      const updateMedium = (patch: Partial<SemicircleMedium>) => updateObject<SemicircleMedium>(selected.id, patch);
      return (
        <PanelLayout selectedLabel={currentObjectLabel(selected)} onRemove={removeSelectedObject}>
          <label className="control-item">
            <span>折射率 n：{formatNumber(selected.refractiveIndex, 2)}</span>
            <input className="range-input" type="range" min={1.1} max={1.9} step={0.01} value={selected.refractiveIndex} onChange={(event) => updateMedium({ refractiveIndex: Number(event.target.value) })} />
          </label>
          <PresetButtons
            presets={[
              { label: "亚克力 1.49", patch: { refractiveIndex: 1.49, label: "半圆亚克力块" } },
              { label: "普通玻璃 1.50", patch: { refractiveIndex: 1.5, label: "半圆玻璃块" } },
              { label: "高折射率玻璃 1.70", patch: { refractiveIndex: 1.7, label: "高折射率半圆玻璃块" } },
            ]}
            onApply={(patch) => updateMedium(patch as Partial<SemicircleMedium>)}
          />
          <label className="control-item">
            <span>半圆半径：{formatNumber(selected.radius)} px</span>
            <input className="range-input" type="range" min={60} max={160} step={1} value={selected.radius} onChange={(event) => updateMedium({ radius: Number(event.target.value) })} />
          </label>
          <PresetButtons
            presets={[
              { label: "小号 80", patch: { radius: 80 } },
              { label: "标准 110", patch: { radius: 110 } },
              { label: "大号 140", patch: { radius: 140 } },
            ]}
            onApply={(patch) => updateMedium(patch as Partial<SemicircleMedium>)}
          />
          <label className="control-item">
            <span>半圆方向角：{formatNumber(selected.rotationDeg)}°</span>
            <input className="range-input" type="range" min={-180} max={180} step={1} value={selected.rotationDeg} onChange={(event) => updateMedium({ rotationDeg: Number(event.target.value) })} />
          </label>
        </PanelLayout>
      );
    }

    const updateMedium = (patch: Partial<RectMedium>) => updateObject<RectMedium>(selected.id, patch);
    return (
      <PanelLayout selectedLabel={currentObjectLabel(selected)} onRemove={removeSelectedObject}>
        <label className="control-item">
          <span>折射率 n：{formatNumber(selected.refractiveIndex, 2)}</span>
          <input className="range-input" type="range" min={1.1} max={1.9} step={0.01} value={selected.refractiveIndex} onChange={(event) => updateMedium({ refractiveIndex: Number(event.target.value) })} />
        </label>
        <PresetButtons
          presets={[
            { label: "水 1.33", patch: { refractiveIndex: 1.33, label: "水槽" } },
            { label: "玻璃 1.50", patch: { refractiveIndex: 1.5, label: "玻璃砖" } },
            { label: "高折射率玻璃 1.70", patch: { refractiveIndex: 1.7, label: "高折射率玻璃" } },
          ]}
          onApply={(patch) => updateMedium(patch as Partial<RectMedium>)}
        />
        <label className="control-item">
          <span>器材类型</span>
          <select
            className="input"
            value={selected.label}
            onChange={(event) => {
              const label = event.target.value;
              const refractiveIndex = label === "水槽" ? 1.33 : label === "高折射率玻璃" ? 1.7 : 1.5;
              updateMedium({ label, refractiveIndex });
            }}
          >
            <option value="玻璃砖">玻璃砖（n=1.50）</option>
            <option value="水槽">水槽（n=1.33）</option>
            <option value="高折射率玻璃">高折射率玻璃（n=1.70）</option>
          </select>
        </label>
      </PanelLayout>
    );
  }

  if (selected.type === "target") {
    const updateTarget = (patch: Partial<TargetPoint>) => updateObject<TargetPoint>(selected.id, patch);
    return (
      <PanelLayout selectedLabel={currentObjectLabel(selected)} onRemove={removeSelectedObject}>
        <label className="control-item">
          <span>目标半径：{formatNumber(selected.radius)} px</span>
          <input className="range-input" type="range" min={10} max={40} step={1} value={selected.radius} onChange={(event) => updateTarget({ radius: Number(event.target.value) })} />
        </label>
        <PresetButtons
          presets={[
            { label: "小 14", patch: { radius: 14 } },
            { label: "标准 18", patch: { radius: 18 } },
            { label: "大 24", patch: { radius: 24 } },
          ]}
          onApply={(patch) => updateTarget(patch as Partial<TargetPoint>)}
        />
      </PanelLayout>
    );
  }

  const updateProtractor = (patch: Partial<ProtractorTool>) => updateObject<ProtractorTool>(selected.id, patch);
  return (
    <PanelLayout selectedLabel={currentObjectLabel(selected)} onRemove={removeSelectedObject}>
      <label className="control-item">
        <span>量角器半径：{formatNumber(selected.radius)} px</span>
        <input className="range-input" type="range" min={40} max={120} step={1} value={selected.radius} onChange={(event) => updateProtractor({ radius: Number(event.target.value) })} />
      </label>
      <PresetButtons
        presets={[
          { label: "小号 60", patch: { radius: 60 } },
          { label: "标准 80", patch: { radius: 80 } },
          { label: "大号 100", patch: { radius: 100 } },
        ]}
        onApply={(patch) => updateProtractor(patch as Partial<ProtractorTool>)}
      />
      <label className="control-item">
        <span>量角器方向角：{formatNumber(selected.rotationDeg)}°</span>
        <input className="range-input" type="range" min={-180} max={180} step={1} value={selected.rotationDeg} onChange={(event) => updateProtractor({ rotationDeg: Number(event.target.value) })} />
      </label>
    </PanelLayout>
  );
}
