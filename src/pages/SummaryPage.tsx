import SectionCard from "../components/common/SectionCard";
import QuizPanel from "../components/quiz/QuizPanel";

export default function SummaryPage() {
  return (
    <div className="page">
      <SectionCard title="测试总结" subtitle="课堂练习与学习评价" soft>
        <div className="summary-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
          <div className="kpi-item">
            <div className="kpi-value">课堂小测</div>
            <div className="muted">检验学生是否掌握核心规律</div>
          </div>
          <div className="kpi-item">
            <div className="kpi-value">错因反馈</div>
            <div className="muted">帮助学生快速定位薄弱点</div>
          </div>
          <div className="kpi-item">
            <div className="kpi-value">学习闭环</div>
            <div className="muted">形成从实验到评价的完整链路</div>
          </div>
        </div>
      </SectionCard>

      <div style={{ marginTop: 20 }}>
        <QuizPanel />
      </div>
    </div>
  );
}
