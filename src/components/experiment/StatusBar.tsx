import { useExperimentStore } from "../../store/useExperimentStore";
import SectionCard from "../common/SectionCard";

export default function StatusBar() {
  const trace = useExperimentStore((state) => state.trace);

  return (
    <SectionCard title="实时状态" subtitle="展示当前实验的最终结果与任务完成情况">
      <div className="status-list">
        <div className="status-item">
          <span>实验结果</span>
          <strong>
            {trace.metrics.totalInternalReflection
              ? "已出现全反射"
              : trace.metrics.refractionDeg !== undefined
                ? "形成折射路径"
                : trace.metrics.reflectionDeg !== undefined
                  ? "形成反射路径"
                  : "等待有效交互"}
          </strong>
        </div>
        <div className="status-item">
          <span>目标命中</span>
          <strong>{trace.targetHit ? "已命中" : "未命中"}</strong>
        </div>
        <div className="status-item">
          <span>当前得分</span>
          <strong>{trace.score ?? 0}</strong>
        </div>
        <div className="status-item">
          <span>可见路径数</span>
          <strong>{trace.metrics.rayCount ?? 0}</strong>
        </div>
      </div>
      <div className="btn-row" style={{ marginTop: 12 }}>
        {trace.targetHit ? <span className="badge success">目标已达成</span> : <span className="badge warning">请继续调整器材</span>}
        {trace.metrics.totalInternalReflection ? <span className="badge primary">全反射条件已满足</span> : null}
      </div>
      <div className="note-bubble" style={{ marginTop: 12 }}>
        {trace.message}
      </div>
    </SectionCard>
  );
}
