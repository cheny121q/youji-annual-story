"use client";

import { SectionHeading } from "@/components/section-heading";
import { softEase, useReducedMotion } from "@/lib/motion";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";

type QA = {
  question: string;
  answer: string;
};

const FAQS: QA[] = [
  {
    "question": "有迹是什么？可以生成什么？",
    "answer": "有迹是面向 App 及业务团队的 AI 年度总结生成平台。平台旨在将年度数据转化为个性化文案与视觉设计，并进一步生成交互 H5、年度视频和分享封面。目前可浏览模板与体验案例，线上自动生成服务尚未开放。"
  },
  {
    "question": "需要提供哪些数据？",
    "answer": "根据不同业务场景，可提供 App 导出的年度数据、数据接口、文字记录、项目成果与照片素材。当前工作台支持本地整理创作需求，暂未连接任何软件账户或接入真实数据接口。"
  },
  {
    "question": "生成的文案和设计风格可以调整吗？",
    "answer": "平台的创作流程支持根据业务需求确认年度主题、内容结构、关键文案与视觉风格，满足不同 App 的个性化设计需求。"
  },
  {
    "question": "交互 H5 和年度视频有什么区别？",
    "answer": "交互 H5 支持点击、滑动等互动操作，适合用户自主探索年度内容。年度视频则按照固定故事脚本展示内容，适合播放与传播。两种形式共用文案和视觉素材，可减少重复制作。"
  },
  {
    "question": "提交的年度数据会被上传吗？",
    "answer": "当前工作台中的输入内容与保存的草稿仅保存在当前浏览器，不会上传。接入真实生成服务前，将明确说明数据的使用方式与去向。"
  },
  {
    "question": "现在可以体验什么？",
    "answer": "目前可浏览年度总结模板，并体验如流、百度搜索、千千静听、百度地图四个完整交互案例。线上自动生成服务尚未开放。如需定制年度总结或了解制作流程，请联系如流 @huchenyu。"
  }
];

function FaqItem({
  item,
  index,
  isOpen,
  onToggle,
}: {
  item: QA;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}): ReactNode {
  const prefersReducedMotion = useReducedMotion();
  const panelId = `faq-panel-${index}`;
  const buttonId = `faq-button-${index}`;

  return (
    <div className="border-border border-t last:border-b">
      <h3>
        <button
          id={buttonId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="focus-ring flex w-full items-center justify-between gap-6 py-6 text-left"
        >
          <span className="text-foreground text-base font-medium tracking-tight sm:text-lg">
            {item.question}
          </span>
          <motion.span
            animate={{ rotate: isOpen ? 45 : 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.3, ease: softEase }
            }
            className="text-muted-foreground shrink-0"
          >
            <Plus className="size-5" strokeWidth={1.75} aria-hidden="true" />
          </motion.span>
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.4, ease: softEase }
            }
            className="overflow-hidden"
          >
            <p className="text-muted-foreground max-w-2xl pb-7 text-sm leading-relaxed">
              {item.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Faq(): ReactNode {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="mx-auto max-w-[1440px] scroll-mt-24 px-5 pb-24 sm:px-8 sm:pb-32 lg:px-10"
    >
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <SectionHeading
          title={<>关于年度总结生成，<br />你可能想了解这些。</>}
          description="了解平台的生成能力、数据接入、设计调整与交付形式。"
        />

        <div>
          {FAQS.map((item, i) => (
            <FaqItem
              key={item.question}
              item={item}
              index={i}
              isOpen={openIndex === i}
              onToggle={() => setOpenIndex((cur) => (cur === i ? null : i))}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
