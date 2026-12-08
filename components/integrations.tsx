"use client";

import { SectionHeading } from "@/components/section-heading";
import { useReducedMotion } from "@/lib/motion";
import {
  Aperture,
  Clapperboard,
  Dribbble,
  Figma,
  Film,
  Framer,
  Instagram,
  Linkedin,
  Slack,
  Twitter,
  Webhook,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef, type ReactNode } from "react";

type Integration = {
  name: string;
  blurb: string;
  icon: LucideIcon;
};

const ROW_A: Integration[] = [
  { name: "交互网页", blurb: "可点击、滑动与互动的年度报告", icon: Instagram },
  { name: "年度短片", blurb: "按照故事脚本生成动态年度视频", icon: Youtube },
  { name: "故事封面", blurb: "生成适合分享的年度报告封面", icon: Twitter },
  { name: "手机浏览", blurb: "适配移动端阅读与交互", icon: Figma },
  { name: "桌面浏览", blurb: "支持桌面端预览与展示", icon: Slack },
  { name: "分享链接", blurb: "通过链接传播年度报告", icon: Dribbble },
];

const ROW_B: Integration[] = [
  { name: "年度笔记", blurb: "导入年度文字记录", icon: Aperture },
  { name: "项目记录", blurb: "导入项目进展与工作成果", icon: Film },
  { name: "相册回忆", blurb: "导入年度照片与视觉素材", icon: Clapperboard },
  { name: "成长足迹", blurb: "导入学习、运动等成长数据", icon: Framer },
  { name: "年度来信", blurb: "补充年度总结与个人感想", icon: Linkedin },
  { name: "你的补充", blurb: "补充关键数据与故事细节", icon: Webhook },
];

/** Horizontal travel of each row across the section's scroll range, in px. */
const ROW_TRAVEL = 160;

function Pill({ integration }: { integration: Integration }): ReactNode {
  const Icon = integration.icon;
  return (
    <div className="border-border bg-background flex shrink-0 items-center gap-2.5 rounded-full border py-3.5 pr-5 pl-4 whitespace-nowrap">
      <Icon
        className="text-foreground size-4"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span className="text-foreground text-sm font-medium">
        {integration.name}
      </span>
      <span className="text-muted-foreground text-xs">{integration.blurb}</span>
    </div>
  );
}

function ScrubRow({
  items,
  x,
}: {
  items: Integration[];
  x: MotionValue<number> | undefined;
}): ReactNode {
  return (
    <div className="flex justify-center">
      <motion.div {...(x ? { style: { x } } : {})} className="flex w-max gap-3">
        {items.map((integration) => (
          <Pill key={integration.name} integration={integration} />
        ))}
        <div aria-hidden="true" className="flex gap-3">
          {items.map((integration) => (
            <Pill key={`copy-${integration.name}`} integration={integration} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export function Integrations(): ReactNode {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const xA = useTransform(scrollYProgress, [0, 1], [-ROW_TRAVEL, ROW_TRAVEL]);
  const xB = useTransform(scrollYProgress, [0, 1], [ROW_TRAVEL, -ROW_TRAVEL]);

  return (
    <section
      ref={sectionRef}
      id="integrations"
      className="scroll-mt-24 pb-24 sm:pb-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <SectionHeading
          wide
          align="center"
          title="一次创作，生成多种形式的年度总结。"
          titleClassName="whitespace-nowrap text-[clamp(16px,3.8vw,52px)]"
          description="一份年度数据、一套创意内容，可复用为交互 H5、年度视频和分享封面，降低多端制作成本。以下为平台计划支持的输入与输出形式。"
        />
      </div>

      <div className="mt-14 flex flex-col gap-3">
        <ScrubRow items={ROW_A} x={reduce ? undefined : xA} />
        <ScrubRow items={ROW_B} x={reduce ? undefined : xB} />
      </div>
    </section>
  );
}
