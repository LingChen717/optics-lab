import { lessons } from "../../data/lessons";
import { useExperimentStore } from "../../store/useExperimentStore";
import SectionCard from "../common/SectionCard";

export default function InstrumentPalette() {
  const currentLessonId = useExperimentStore((state) => state.currentLessonId);
  const setLesson = useExperimentStore((state) => state.setLesson);
  const addObject = useExperimentStore((state) => state.addObject);
  const resetCurrentLesson = useExperimentStore((state) => state.resetCurrentLesson);

  return (
    <div className="sidebar-stack">
      <SectionCard title="课程主题" subtitle="切换当前实验内容">
        <div className="lesson-tabs">
          {lessons.map((lesson) => (
            <button
              key={lesson.id}
              className={`lesson-tab${lesson.id === currentLessonId ? " active" : ""}`}
              onClick={() => setLesson(lesson.id)}
            >
              {lesson.title}
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="器材库" subtitle="在实验区中添加并调整器材">
        <div className="stack">
          <button className="toolbar-button" onClick={() => addObject("mirror")}>
            <span>
              <strong>平面镜</strong>
              <small>用于反射实验和双镜导光任务</small>
            </span>
            <span>＋</span>
          </button>
          <button className="toolbar-button" onClick={() => addObject("concave")}>
            <span>
              <strong>凹面镜</strong>
              <small>观察平行光的会聚趋势</small>
            </span>
            <span>＋</span>
          </button>
          <button className="toolbar-button" onClick={() => addObject("convex")}>
            <span>
              <strong>凸面镜</strong>
              <small>观察平行光的发散趋势</small>
            </span>
            <span>＋</span>
          </button>
          <button className="toolbar-button" onClick={() => addObject("medium")}>
            <span>
              <strong>玻璃砖</strong>
              <small>默认折射率 1.50</small>
            </span>
            <span>＋</span>
          </button>
          <button className="toolbar-button" onClick={() => addObject("water")}>
            <span>
              <strong>水槽</strong>
              <small>默认折射率 1.33</small>
            </span>
            <span>＋</span>
          </button>
          <button className="toolbar-button" onClick={() => addObject("semicircle")}>
            <span>
              <strong>半圆玻璃块</strong>
              <small>用于临界角与全反射实验</small>
            </span>
            <span>＋</span>
          </button>
          <button className="toolbar-button" onClick={() => addObject("protractor")}>
            <span>
              <strong>量角器</strong>
              <small>辅助观察法线两侧夹角</small>
            </span>
            <span>＋</span>
          </button>
          <button className="toolbar-button" onClick={() => addObject("target")}>
            <span>
              <strong>目标点</strong>
              <small>用于探究任务的命中判定</small>
            </span>
            <span>＋</span>
          </button>
        </div>
        <div className="btn-row">
          <button className="btn secondary" onClick={resetCurrentLesson}>
            恢复本课初始场景
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
