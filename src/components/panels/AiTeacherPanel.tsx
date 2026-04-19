import { useMemo } from "react";
import { lessons } from "../../data/lessons";
import { useExperimentStore } from "../../store/useExperimentStore";
import SectionCard from "../common/SectionCard";

function supportsSpeechSynthesis() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function pickChineseVoice(): SpeechSynthesisVoice | undefined {
  if (!supportsSpeechSynthesis()) return undefined;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((voice) => voice.lang.toLowerCase().includes("zh-cn")) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("zh")) ??
    voices[0]
  );
}

function normalizeSpeechText(content: string) {
  return content
    .replace(/[：:]/g, "，")
    .replace(/[（）()]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function speak(content: string) {
  if (!supportsSpeechSynthesis()) return;

  const utterance = new SpeechSynthesisUtterance(normalizeSpeechText(content));
  const voice = pickChineseVoice();

  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = "zh-CN";
  }

  utterance.rate = 0.95;
  utterance.pitch = 1;
  utterance.volume = 1;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

function stopSpeaking() {
  if (!supportsSpeechSynthesis()) return;
  window.speechSynthesis.cancel();
}

export default function AiTeacherPanel() {
  const currentLessonId = useExperimentStore((state) => state.currentLessonId);
  const trace = useExperimentStore((state) => state.trace);

  const lesson = useMemo(
    () => lessons.find((item) => item.id === currentLessonId) ?? lessons[0],
    [currentLessonId],
  );

  const diagnosis = useMemo(() => {
    if (trace.metrics.totalInternalReflection) {
      return "当前场景已出现全反射。请结合光路变化与状态栏数据，总结全反射出现的条件。";
    }

    if (trace.targetHit) {
      return "当前任务已完成。请结合角度、折射率或路径变化，归纳本次实验体现的物理规律。";
    }

    if (trace.metrics.beamMode === "triple" && currentLessonId === "straight") {
      return "多光束模式已开启。请比较三条光线的方向，说明同种均匀介质中光的传播特点。";
    }

    if (currentLessonId === "reflection" && trace.metrics.reflectionDeg !== undefined) {
      return "请把量角器移至交点附近，并以法线为基准比较入射角与反射角。";
    }

    if (currentLessonId === "refraction" && trace.metrics.refractionDeg !== undefined) {
      return "请切换不同介质或调整折射率，比较光线向法线偏折的程度变化。";
    }

    if (currentLessonId === "curved-mirror") {
      return "建议配合多光束模式观察路径变化，比较凹面镜的会聚趋势与凸面镜的发散趋势。";
    }

    if (currentLessonId === "tir") {
      return "请逐步调整光源角度，重点观察绿色出射光消失与内部反射增强的时刻。";
    }

    return lesson.guideText;
  }, [
    currentLessonId,
    lesson.guideText,
    trace.metrics.beamMode,
    trace.metrics.reflectionDeg,
    trace.metrics.refractionDeg,
    trace.metrics.totalInternalReflection,
    trace.targetHit,
  ]);

  const speechSupported = supportsSpeechSynthesis();

  return (
    <SectionCard title="AI 助教" subtitle="课程导语、过程提示与语音播报">
      <div className="stack">
        <div className="badge primary">课堂导语</div>
        <div className="note-bubble">{lesson.introText}</div>

        {lesson.phenomenon ? (
          <>
            <div className="badge warning">生活现象</div>
            <div className="note-bubble">{lesson.phenomenon}</div>
          </>
        ) : null}

        <div className="badge warning">过程提示</div>
        <div className="note-bubble">{diagnosis}</div>

        <div className="btn-row">
          <button
            className="btn secondary"
            type="button"
            onClick={() => speak(lesson.introText)}
            disabled={!speechSupported}
          >
            播放导语
          </button>
          <button
            className="btn ghost"
            type="button"
            onClick={() => speak(diagnosis)}
            disabled={!speechSupported}
          >
            播放提示
          </button>
          <button className="btn ghost" type="button" onClick={stopSpeaking} disabled={!speechSupported}>
            停止播报
          </button>
        </div>
      </div>
    </SectionCard>
  );
}
