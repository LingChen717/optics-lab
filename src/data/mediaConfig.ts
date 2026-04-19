export type MediaItem = {
  id: string;
  title: string;
  description: string;
  video: string;
  embedVideo?: string;
  poster: string;
  provider: string;
};

export const mediaMap: Record<string, MediaItem> = {
  introMirage: {
    id: "introMirage",
    title: "海市蜃楼与折射现象",
    description: "用于首页导入，从生活现象切入折射与空气分层导致的光路变化。",
    video: "https://v.qq.com/x/cover/mzc0037lstxbdw9/f35316tv8b5.html",
    embedVideo: "https://v.qq.com/txp/iframe/player.html?vid=f35316tv8b5",
    poster: "/media/posters/mirage-poster.png",
    provider: "腾讯视频",
  },
  straightDemo: {
    id: "straightDemo",
    title: "光的直线传播",
    description: "对应课程一，观察光在同种均匀介质中的直线传播。",
    video: "https://v.qq.com/x/cover/mzc00100hd5rqgc/p0346m4oeim.html",
    embedVideo: "https://v.qq.com/txp/iframe/player.html?vid=p0346m4oeim",
    poster: "/media/posters/straight-poster.png",
    provider: "腾讯视频",
  },
  reflectionDemo: {
    id: "reflectionDemo",
    title: "探究光的反射定律",
    description: "对应课程二，重点观察法线、入射角与反射角之间的关系。",
    video: "https://v.qq.com/x/cover/mzc00100hd5rqgc/k03497gi3gc.html",
    embedVideo: "https://v.qq.com/txp/iframe/player.html?vid=k03497gi3gc",
    poster: "/media/posters/reflection-poster.png",
    provider: "腾讯视频",
  },
  reflectionTaskDemo: {
    id: "reflectionTaskDemo",
    title: "光的反射作图",
    description: "对应镜面导光任务，帮助学生把反射规律与路径设计联系起来。",
    video: "https://v.qq.com/x/cover/mzc00100hd5rqgc/a03519vhs0a.html",
    embedVideo: "https://v.qq.com/txp/iframe/player.html?vid=a03519vhs0a",
    poster: "/media/posters/reflection-poster.png",
    provider: "腾讯视频",
  },
  periscopeDemo: {
    id: "periscopeDemo",
    title: "潜望镜反射的秘密",
    description: "对应双镜潜望镜任务，突出两次反射改变传播方向的过程。",
    video: "https://v.qq.com/x/cover/mzc0032qqzrrn5n/k31719lxbe7.html",
    embedVideo: "https://v.qq.com/txp/iframe/player.html?vid=k31719lxbe7",
    poster: "/media/posters/periscope-poster.png",
    provider: "腾讯视频",
  },
  refractionDemo: {
    id: "refractionDemo",
    title: "光的折射",
    description: "对应课程三，比较空气、水和玻璃中的偏折差异。",
    video: "https://v.qq.com/x/cover/mzc00100hd5rqgc/q03555wyzlk.html",
    embedVideo: "https://v.qq.com/txp/iframe/player.html?vid=q03555wyzlk",
    poster: "/media/posters/refraction-poster.png",
    provider: "腾讯视频",
  },
  refractionTaskDemo: {
    id: "refractionTaskDemo",
    title: "光的折射规律的应用",
    description: "对应折射命中任务，强调利用介质与角度变化控制出射方向。",
    video: "https://v.qq.com/x/cover/mzc00100hd5rqgc/j0356lfh8xy.html",
    embedVideo: "https://v.qq.com/txp/iframe/player.html?vid=j0356lfh8xy",
    poster: "/media/posters/refraction-poster.png",
    provider: "腾讯视频",
  },
  curvedMirrorDemo: {
    id: "curvedMirrorDemo",
    title: "平面镜与球面镜",
    description: "对应曲面镜拓展，帮助学生区分平面镜、凹面镜和凸面镜的特点。",
    video: "https://v.qq.com/x/cover/mzc00100hd5rqgc/g0355t333ed.html",
    embedVideo: "https://v.qq.com/txp/iframe/player.html?vid=g0355t333ed",
    poster: "/media/posters/curved-poster.png",
    provider: "腾讯视频",
  },
  tirConceptDemo: {
    id: "tirConceptDemo",
    title: "光的折射与全反射",
    description: "对应全反射拓展课程，先建立折射到全反射的概念过渡。",
    video: "https://v.qq.com/x/cover/mzc00100hd5rqgc/i0394pk2lo2.html",
    embedVideo: "https://v.qq.com/txp/iframe/player.html?vid=i0394pk2lo2",
    poster: "/media/posters/tir-poster.png",
    provider: "腾讯视频",
  },
  tirTaskDemo: {
    id: "tirTaskDemo",
    title: "光的全反射实验步骤",
    description: "对应临界角任务，直接服务于观察出射光消失和内部反射。",
    video: "https://v.qq.com/x/page/f0338dw1awt.html",
    embedVideo: "https://v.qq.com/txp/iframe/player.html?vid=f0338dw1awt",
    poster: "/media/posters/tir-poster.png",
    provider: "腾讯视频",
  },
};
