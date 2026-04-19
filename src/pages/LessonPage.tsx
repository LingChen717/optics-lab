import { useEffect } from "react";
import AiTeacherPanel from "../components/panels/AiTeacherPanel";
import SectionCard from "../components/common/SectionCard";
import InstrumentPalette from "../components/experiment/InstrumentPalette";
import InteractionPanel from "../components/experiment/InteractionPanel";
import PropertyPanel from "../components/experiment/PropertyPanel";
import StageCanvas from "../components/experiment/StageCanvas";
import StatusBar from "../components/experiment/StatusBar";
import LessonVideo from "../components/media/LessonVideo";
import { lessons } from "../data/lessons";
import { mediaMap } from "../data/mediaConfig";
import { useExperimentStore } from "../store/useExperimentStore";

export default function LessonPage() {
  const currentLessonId = useExperimentStore((state) => state.currentLessonId);
  const resetCurrentLesson = useExperimentStore((state) => state.resetCurrentLesson);
  const lesson = lessons.find((item) => item.id === currentLessonId) ?? lessons[0];
  const media = lesson.mediaId ? mediaMap[lesson.mediaId] : undefined;

  useEffect(() => {
    resetCurrentLesson();
  }, [currentLessonId, resetCurrentLesson]);

  return (
    <div className="page">
      <SectionCard title={lesson.title} subtitle={lesson.subtitle} soft>
        <div className="badge primary">教学目标：{lesson.goal}</div>
        {lesson.phenomenon ? <div className="note-bubble" style={{ marginTop: 12 }}>现象导入：{lesson.phenomenon}</div> : null}
        <div className="btn-row" style={{ marginTop: 12 }}>
          {lesson.steps.map((_, index) => (
            <span key={index} className="badge warning">
              步骤 {index + 1}
            </span>
          ))}
        </div>
      </SectionCard>

      {media ? (
        <div style={{ marginTop: 18 }}>
          <LessonVideo
            title={media.title}
            description={media.description}
            src={media.video}
            embedSrc={media.embedVideo}
            provider={media.provider}
            poster={media.poster}
          />
        </div>
      ) : null}

      <div className="page-grid" style={{ marginTop: 18 }}>
        <InstrumentPalette />

        <div className="stack">
          <StageCanvas />
          <SectionCard title="学习任务" subtitle="请结合实验操作逐步完成观察与记录">
            <ol className="step-list">
              {lesson.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </SectionCard>
        </div>

        <div className="right-stack">
          <AiTeacherPanel />
          <InteractionPanel />
          <PropertyPanel />
          <StatusBar />
        </div>
      </div>
    </div>
  );
}
