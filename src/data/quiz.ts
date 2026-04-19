import type { QuizQuestion } from "../engine/models/types";

export const quizQuestions: QuizQuestion[] = [
  {
    id: "q1",
    question: "在平面镜反射实验中，入射角是指哪两个方向之间的夹角？",
    options: ["入射光线与镜面", "入射光线与法线", "反射光线与镜面", "法线与镜面"],
    answer: 1,
    explanation: "初中物理中，角度统一是相对于法线来测量的。",
  },
  {
    id: "q2",
    question: "平面镜反射中，反射角与入射角的关系是？",
    options: ["反射角更大", "反射角更小", "两者相等", "无法比较"],
    answer: 2,
    explanation: "平面镜反射满足反射定律：入射角等于反射角。",
  },
  {
    id: "q3",
    question: "光从空气进入折射率更大的玻璃时，通常会怎样偏折？",
    options: ["远离法线", "向法线偏折", "保持方向不变", "先反射后消失"],
    answer: 1,
    explanation: "折射率越大，光进入介质时通常越向法线偏折。",
  },
  {
    id: "q4",
    question: "当光从高折射率介质射向空气，且入射角足够大时，最可能出现什么现象？",
    options: ["所有光线都消失", "全反射", "折射率变成 1", "镜面反射"],
    answer: 1,
    explanation: "这就是全反射：光线不能射出界面，而是在介质内部继续传播。",
  },
  {
    id: "q5",
    question: "为什么虚拟仿真实验适合光学教学？",
    options: ["因为可以忽略规律", "因为光路可视化更直观", "因为不需要教学设计", "因为只靠动画更省事"],
    answer: 1,
    explanation: "虚拟仿真最重要的价值之一就是把抽象光路可视化。",
  },
  {
    id: "q6",
    question: "本平台中“实验引导”模块的主要作用是什么？",
    options: ["替代学生思考", "只负责展示封面图", "提供课堂引导、提示与反馈", "代替物理规律计算"],
    answer: 2,
    explanation: "实验引导模块用于支持学习过程，不代替学生自主探究。",
  },
];
