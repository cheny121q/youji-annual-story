"use client";

import { SectionHeading } from "@/components/section-heading";
import { Logo } from "@/components/nav/logo";
import { FileText, Upload, X } from "lucide-react";
import { useRef, type KeyboardEvent, type MouseEvent } from "react";
import styles from "./creation-workbench.module.css";

export function CreationWorkbench() {
  const dialog = useRef<HTMLDialogElement>(null);

  const showNotice = () => {
    if (!dialog.current?.open) dialog.current?.showModal();
  };
  const closeNotice = () => dialog.current?.close();
  const interceptClick = (event: MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    showNotice();
  };
  const interceptKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Tab" || event.key === "Escape" || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Enter" || event.key === " " || event.target instanceof HTMLTextAreaElement) {
      event.preventDefault();
      event.stopPropagation();
      showNotice();
    }
  };

  return (
    <section id="create" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 pb-24 sm:px-8 sm:pb-32 lg:px-10">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <SectionHeading title={<>为你的 App，<br />生成专属年度总结。</>} description="导入 App 年度数据，选择主题与视觉风格，通过 AI 生成年度报告内容与设计。" />
          <div className="text-muted-foreground mt-8 flex items-start gap-3 text-sm leading-relaxed">
            <FileText className="mt-1 size-4 shrink-0" aria-hidden="true" />
            <p>线上自动生成服务暂未开放。<br />如需了解创作流程或开展业务合作，请联系如流 <span className="text-foreground whitespace-nowrap">@huchenyu</span>。</p>
          </div>
        </div>

        <div
          data-creation-panel
          className="border-border rounded-[28px] border p-6 sm:p-8"
          onClickCapture={interceptClick}
          onKeyDownCapture={interceptKey}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => { event.preventDefault(); showNotice(); }}
        >
          <div className="border-border mb-7 flex flex-wrap gap-x-5 gap-y-3 border-b pb-5">
            {["导入数据", "选择主题与风格", "预览报告"].map((label, i) => (
              <button type="button" key={label} aria-haspopup="dialog" className={`focus-ring flex items-center gap-2 text-sm ${i === 0 ? "text-foreground" : "text-muted-foreground"}`} aria-current={i === 0 ? "step" : undefined}>
                <span className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] ${i === 0 ? "bg-foreground text-background" : "bg-muted"}`}>{i + 1}</span>
                {label}
              </button>
            ))}
          </div>

          <button type="button" aria-haspopup="dialog" className="border-border bg-muted focus-ring flex w-full cursor-pointer flex-col items-center gap-3 rounded-2xl border border-dashed p-7 text-center">
            <Upload className="text-muted-foreground size-6" strokeWidth={1.5} aria-hidden="true" />
            <span className="text-sm">导入年度数据</span>
            <span className="text-muted-foreground text-xs">TXT / MD / JSON / CSV · 最大 1 MB</span>
          </button>
          <label htmlFor="annual-records" className="mt-6 mb-3 block text-sm">也可以直接输入创作需求</label>
          <textarea id="annual-records" readOnly aria-haspopup="dialog" placeholder="请输入 App 名称、年度数据、报告主题或希望呈现的内容。" className="border-border focus-ring bg-background min-h-36 w-full resize-y rounded-2xl border p-4 text-sm leading-relaxed" />
          <p className="text-muted-foreground mt-2 text-xs">当前可整理创作需求，线上自动生成服务暂未开放。</p>
          <div className="border-border mt-7 flex items-center justify-between gap-5 border-t pt-5">
            <p className="text-muted-foreground text-xs leading-relaxed">准备好年度数据，即可开始创作方案规划。</p>
            <button type="button" aria-haspopup="dialog" className="focus-ring bg-foreground text-background h-10 shrink-0 rounded-full px-5 text-sm">下一步</button>
          </div>
        </div>
      </div>

      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="creation-notice-title"
        aria-describedby="creation-notice-description"
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeNotice();
        }}
      >
        <button type="button" onClick={closeNotice} aria-label="关闭提示" className="focus-ring text-muted-foreground hover:text-foreground absolute top-5 right-5 flex size-9 items-center justify-center rounded-full transition-colors">
          <X className="size-5" strokeWidth={1.5} />
        </button>
        <Logo plain />
        <h2 id="creation-notice-title" className="mt-5 text-2xl leading-tight font-medium tracking-tight sm:text-[28px]">线上自动生成服务暂未开放</h2>
        <p id="creation-notice-description" className="text-muted-foreground mt-5 text-sm leading-7">平台暂未接入线上生成 API 与本地模型服务，目前可体验案例与浏览模板。<br />如需定制年度总结或体验制作流程，请联系如流 <span className="text-foreground font-medium whitespace-nowrap">@huchenyu</span>。</p>
        <div className="border-border mt-8 flex justify-end border-t pt-6">
          <button type="button" autoFocus onClick={closeNotice} className="focus-ring bg-foreground text-background inline-flex h-11 items-center justify-center rounded-full px-7 text-sm font-medium">知道了</button>
        </div>
      </dialog>
    </section>
  );
}
