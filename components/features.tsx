"use client";

import type { ComponentType, ReactNode } from "react";
import { AnimationActivity } from "@/components/animation-activity";
import { motion, type Variants } from "motion/react";
import { softEase, useReducedMotion } from "@/lib/motion";
import Bento12 from "./technical-bento/bento-12";
import Bento16 from "./technical-bento/bento-16";
import Bento17 from "./technical-bento/bento-17";
import Bento20 from "./technical-bento/bento-20";
import Bento25 from "./technical-bento/bento-25";
import Bento31 from "./technical-bento/bento-31";
import styles from "./technical-flow.module.css";

type Step = {
  title: string;
  copy: string;
  Visual: ComponentType;
};

const steps: Step[] = [
  {
    title: "App 数据接入",
    copy: "提供年度数据或数据接口，为不同 App 的年度报告生成提供统一输入。",
    Visual: Bento25,
  },
  {
    title: "文案创意生成",
    copy: "AI 自动提炼年度数据亮点，快速规划内容结构并生成专属文案。",
    Visual: Bento17,
  },
  {
    title: "视觉设计生成",
    copy: "结合业务主题与所选设计风格，批量生成统一的高品质视觉画面。",
    Visual: Bento31,
  },
  {
    title: "HTML 页面搭建",
    copy: "复用页面模板，自动完成图文排版与 HTML 页面搭建。",
    Visual: Bento12,
  },
  {
    title: "分镜与动画生成",
    copy: "AI 规划分镜与转场，调用本地视频模型生成动画，减少重复制作。",
    Visual: Bento20,
  },
  {
    title: "H5 与视频交付",
    copy: "复用同一套文案与视觉素材，输出动态交互 H5 与年度视频。",
    Visual: Bento16,
  },
];

const FLOW_REVEAL: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.16 } },
};

const STEP_REVEAL: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: softEase } },
};

export function Features(): ReactNode {
  const reduce = useReducedMotion();
  return (
    <section id="overview" aria-labelledby="technical-process-heading" className={styles.section}>
      <div className={styles.layout}>
        <div className={styles.intro}>
          <p className={styles.kicker}>有迹 · AI 年度总结生成流程</p>
          <h2 id="technical-process-heading"><>提供 App 年度数据，<br />其余制作交给 AI。</></h2>
          <p>通过标准化数据接入与 AI Agent 协同，串联文案、视觉、页面和视频制作，减少重复工作，实现高品质年度总结的规模化生产。</p>
        </div>

        <motion.ol
          className={styles.steps}
          aria-label="年度故事生成技术流程"
          initial={reduce ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
          variants={reduce ? undefined : FLOW_REVEAL}
        >
          {steps.map(({ title, copy, Visual }, index) => (
            <motion.li key={title} className={styles.step} variants={reduce ? undefined : STEP_REVEAL}>
              <div className={styles.stepHeader}>
                <h3>{title}</h3>
                <span className={styles.number} aria-hidden="true">{index + 1}</span>
              </div>
              <p>{copy}</p>
              <AnimationActivity className={styles.visualFrame}>
                <Visual />
              </AnimationActivity>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
