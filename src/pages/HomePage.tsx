import { Link } from "react-router-dom";
import SectionCard from "../components/common/SectionCard";
import LessonVideo from "../components/media/LessonVideo";
import { mediaMap } from "../data/mediaConfig";

const introMedia = mediaMap.introMirage;

const features = [
  {
    title: "可视化实验",
    text: "以交互式画布呈现光路、法线、角度与折射路径，便于课堂演示与自主观察。",
  },
  {
    title: "AI 助教",
    text: "提供课堂导语、现象提示与语音播报，辅助学生围绕核心规律开展操作与观察。",
  },
  {
    title: "探究任务",
    text: "提供目标命中、双镜导光、折射对比与全反射等任务，强化知识迁移与应用。",
  },
  {
    title: "学习评价",
    text: "支持导入、实验、挑战与总结评价，形成完整的学习闭环。",
  },
];

const phenomena = [
  { title: "海市蜃楼", text: "不同空气层的折射率差异会改变光路，造成远处景物位置看似发生变化。" },
  { title: "水中筷子", text: "光从水中射向空气后发生折射，因此看到的物体位置与真实位置存在偏差。" },
];

export default function HomePage() {
  return (
    <div className="page">
      <div className="hero">
        <SectionCard soft>
          <h1>光影捕手：初中物理光学虚拟仿真实验平台</h1>
          <p className="muted">
            面向初中物理“光现象”单元，围绕直线传播、反射、折射、曲面镜与全反射等内容，提供可交互、可观察、可评价的虚拟实验环境。
          </p>
          <div className="btn-row">
            <Link className="btn primary" to="/lesson">
              进入课程实验
            </Link>
            <Link className="btn secondary" to="/challenge">
              进入探究挑战
            </Link>
            <Link className="btn ghost" to="/summary">
              查看学习评价
            </Link>
          </div>
          <div className="kpi-grid">
            <div className="kpi-item">
              <div className="kpi-value">5</div>
              <div className="muted">课程主题</div>
            </div>
            <div className="kpi-item">
              <div className="kpi-value">4</div>
              <div className="muted">探究任务</div>
            </div>
            <div className="kpi-item">
              <div className="kpi-value">8+</div>
              <div className="muted">可操作器材</div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="课程导入" subtitle="由生活现象进入光学实验" soft>
          <LessonVideo
            title={introMedia.title}
            description={introMedia.description}
            src={introMedia.video}
            embedSrc={introMedia.embedVideo}
            provider={introMedia.provider}
            poster={introMedia.poster}
            compact
          />
          <div className="phenomenon-grid" style={{ marginTop: 16 }}>
            {phenomena.map((item) => (
              <div key={item.title} className="phenomenon-card">
                <div className="badge warning">{item.title}</div>
                <p className="muted">{item.text}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="feature-grid">
        {features.map((feature) => (
          <SectionCard key={feature.title} title={feature.title} soft>
            <div className="muted">{feature.text}</div>
          </SectionCard>
        ))}
      </div>
    </div>
  );
}
