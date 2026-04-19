import { useState } from "react";

type LessonVideoProps = {
  title: string;
  description: string;
  src: string;
  embedSrc?: string;
  provider?: string;
  poster?: string;
  compact?: boolean;
};

export default function LessonVideo({
  title,
  description,
  src,
  embedSrc,
  provider,
  poster,
  compact = false,
}: LessonVideoProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className={`video-card${compact ? " compact" : ""}`}>
      <div className="video-cover-row">
        {poster ? <img className="video-cover-thumb" src={poster} alt={`${title}封面`} /> : null}
        <div className="video-cover-copy">
          <h3>{title}</h3>
          <p className="muted">{description}</p>
          <div className="btn-row video-action-row">
            {embedSrc ? (
              <button className="btn primary" type="button" onClick={() => setIsPlaying((value) => !value)}>
                {isPlaying ? "收起视频" : "播放视频"}
              </button>
            ) : null}
            <a className="btn secondary" href={src} target="_blank" rel="noreferrer">
              打开视频
            </a>
          </div>
          {provider ? <div className="video-provider">视频来源：{provider}</div> : null}
        </div>
      </div>

      <div className="lesson-video-shell">
        {isPlaying && embedSrc ? (
          <iframe
            className="lesson-video-frame"
            src={embedSrc}
            title={title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : poster ? (
          <button className="lesson-video-poster-button" type="button" onClick={() => embedSrc && setIsPlaying(true)}>
            <img className="lesson-video-poster" src={poster} alt={title} />
            <span className="lesson-video-overlay">
              <span className="lesson-video-overlay-badge">实验视频</span>
              <span className="lesson-video-overlay-title">{title}</span>
              <span className="lesson-video-overlay-text">点击查看相关演示内容</span>
            </span>
          </button>
        ) : (
          <div className="lesson-video-placeholder">请点击上方按钮打开视频内容。</div>
        )}
      </div>
    </div>
  );
}
