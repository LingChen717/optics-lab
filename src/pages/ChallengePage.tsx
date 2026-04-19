import { useEffect, useMemo, useState } from "react";
import LessonVideo from "../components/media/LessonVideo";
import SectionCard from "../components/common/SectionCard";
import PropertyPanel from "../components/experiment/PropertyPanel";
import InteractionPanel from "../components/experiment/InteractionPanel";
import StageCanvas from "../components/experiment/StageCanvas";
import StatusBar from "../components/experiment/StatusBar";
import { challenges } from "../data/challenges";
import { mediaMap } from "../data/mediaConfig";
import { useExperimentStore } from "../store/useExperimentStore";

export default function ChallengePage() {
  const [currentId, setCurrentId] = useState(challenges[0].id);
  const setObjects = useExperimentStore((state) => state.setObjects);
  const trace = useExperimentStore((state) => state.trace);
  const challenge = useMemo(
    () => challenges.find((item) => item.id === currentId) ?? challenges[0],
    [currentId],
  );
  const media = challenge.mediaId ? mediaMap[challenge.mediaId] : undefined;

  useEffect(() => {
    setObjects(JSON.parse(JSON.stringify(challenge.scene)));
  }, [challenge.scene, setObjects]);

  const success = challenge.id === "challenge-tir" ? Boolean(trace.metrics.totalInternalReflection) : trace.targetHit;

  return (
    <div className="page">
      <SectionCard title="探究挑战" subtitle="通过目标任务巩固核心规律" soft>
        <div className="lesson-tabs">
          {challenges.map((item) => (
            <button
              key={item.id}
              className={`lesson-tab${item.id === currentId ? " active" : ""}`}
              onClick={() => setCurrentId(item.id)}
            >
              {item.title}
            </button>
          ))}
        </div>
        <div className="challenge-highlight" style={{ marginTop: 12 }}>
          <strong>{challenge.title}</strong>
          <div className="muted" style={{ marginTop: 6 }}>{challenge.description}</div>
          <div className="btn-row">
            {success ? <span className="badge success">任务已完成</span> : <span className="badge warning">任务进行中</span>}
            <span className="badge primary">当前得分：{trace.score ?? 0}</span>
          </div>
          {success ? <div className="celebration-card">{challenge.successText}</div> : null}
          {challenge.scoreHint ? <div className="note-bubble" style={{ marginTop: 10 }}>{challenge.scoreHint}</div> : null}
        </div>
      </SectionCard>

      {media ? (
        <div style={{ marginTop: 18 }}>
          <LessonVideo
            title={media.title}
            description={`${media.description}`}
            src={media.video}
            embedSrc={media.embedVideo}
            provider={media.provider}
            poster={media.poster}
            compact
          />
        </div>
      ) : null}

      <div className="page-grid challenge-grid" style={{ marginTop: 18 }}>
        <div className="stack">
          <StageCanvas />
          <SectionCard title="任务要求" subtitle="建议先自主思考，再参考提示信息">
            <ol className="step-list">
              <li>判断应优先调整光源方向、镜面方向、曲率参数还是折射率。</li>
              <li>结合状态栏与法线提示，确认你使用的是反射、折射还是全反射。</li>
              <li>完成后用一句话总结本次任务所应用的物理规律。</li>
            </ol>
          </SectionCard>
        </div>

        <div className="right-stack single-column">
          <SectionCard title="任务提示" subtitle="采用启发式引导，不直接给出答案">
            <div className="stack">
              <div className="note-bubble">
                {challenge.id === "challenge-reflection"
                  ? "建议优先调整平面镜方向，并根据法线两侧的角度变化判断反射路径。"
                  : challenge.id === "challenge-periscope"
                    ? "双镜任务的关键是先完成抬升，再完成二次反射引导。"
                    : challenge.id === "challenge-refraction"
                      ? "建议先固定介质位置，再比较不同折射率下出射光线的变化。"
                      : "请逐步调整发光方向，重点观察绿色出射光何时消失。"}
              </div>
              <div className="badge primary">
                {challenge.id === "challenge-tir" ? "完成条件：出现全反射" : "完成条件：命中目标点"}
              </div>
            </div>
          </SectionCard>
          <InteractionPanel />
          <StatusBar />
          <PropertyPanel />
        </div>
      </div>
    </div>
  );
}
