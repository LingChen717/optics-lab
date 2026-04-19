import { quizQuestions } from "../../data/quiz";
import { calculateQuizScore, useQuizStore } from "../../store/useQuizStore";
import SectionCard from "../common/SectionCard";

export default function QuizPanel() {
  const answers = useQuizStore((state) => state.answers);
  const setAnswer = useQuizStore((state) => state.setAnswer);
  const reset = useQuizStore((state) => state.reset);

  const score = calculateQuizScore(answers);
  const completed = Object.keys(answers).length === quizQuestions.length;

  return (
    <div className="stack">
      {quizQuestions.map((question, index) => {
        const selected = answers[question.id];
        const isRight = selected === question.answer;
        return (
          <SectionCard
            key={question.id}
            title={`第 ${index + 1} 题`}
            subtitle={question.question}
          >
            <div className="stack">
              {question.options.map((option, optionIndex) => (
                <button
                  key={option}
                  className={`quiz-option${selected === optionIndex ? " selected" : ""}`}
                  onClick={() => setAnswer(question.id, optionIndex)}
                >
                  {String.fromCharCode(65 + optionIndex)}. {option}
                </button>
              ))}
              {selected !== undefined ? (
                <div className="note-bubble">
                  <strong>{isRight ? "回答正确。" : "还可以再想一想。"}</strong>
                  <div>{question.explanation}</div>
                </div>
              ) : null}
            </div>
          </SectionCard>
        );
      })}

      <SectionCard title="测试结果" subtitle="用于课堂总结与学习反馈">
        <div className="summary-grid">
          <div className="kpi-item">
            <div className="kpi-value">{score}</div>
            <div className="muted">当前得分</div>
          </div>
          <div className="kpi-item">
            <div className="kpi-value">{Object.keys(answers).length}/{quizQuestions.length}</div>
            <div className="muted">已完成题目</div>
          </div>
          <div className="kpi-item">
            <div className="kpi-value">{completed ? "完成" : "进行中"}</div>
            <div className="muted">测试状态</div>
          </div>
        </div>
        <div className="note-bubble" style={{ marginTop: 16 }}>
          {score >= 80
            ? "你已经较好掌握了反射与折射的核心规律，可以进一步挑战更复杂的导光任务。"
            : score >= 60
              ? "你已经掌握了基础知识，但还可以重点复习法线、入射角和折射率变化的影响。"
              : "建议重新回到课程实验页，重点观察法线、角度和介质变化带来的路径差异。"}
        </div>
        <div className="btn-row">
          <button className="btn secondary" onClick={reset}>
            重新作答
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
