import { Logo } from "@/components/nav/logo";
import type { ReactNode } from "react";

type FooterLink = {
  label: string;
  href: string;
};

const COLUMNS: { title:string; links:FooterLink[] }[] = [{"title": "探索", "links": [{"label": "完整案例", "href": "#works"}, {"label": "生成能力", "href": "#overview"}]}, {"title": "创作", "links": [{"label": "创作工作台", "href": "#create"}, {"label": "整理年度数据", "href": "#create"}]}, {"title": "了解", "links": [{"label": "常见问题", "href": "#faq"}]}, {"title": "输出形式", "links": [{"label": "交互 H5", "href": "#integrations"}, {"label": "年度视频", "href": "#integrations"}, {"label": "分享封面", "href": "#integrations"}]}];

export function Footer(): ReactNode {
  return (
    <footer className="border-border border-t">
      <div className="mx-auto max-w-[1440px] px-5 pt-16 pb-8 sm:px-8 sm:pt-20 lg:px-10">
        <div className="flex flex-col gap-14 lg:flex-row lg:justify-between">
          <div className="max-w-xs">
            <Logo />
            <p className="text-muted-foreground mt-6 text-sm leading-relaxed">
              有迹是面向 App 的 AI 年度总结生成平台，提供从年度数据、创意设计到交互 H5 与视频的全流程制作能力。
            </p>
            <a
              href="#create"
              className="focus-ring bg-foreground text-background mt-8 inline-flex h-11 items-center rounded-full px-6 text-sm font-medium transition-opacity hover:opacity-85"
            >
              了解创作
            </a>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:gap-x-16">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <h3 className="text-foreground text-sm font-medium tracking-tight">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        className="focus-ring text-muted-foreground hover:text-foreground text-sm transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col-reverse items-start justify-between gap-4 pt-6 sm:flex-row sm:items-center">
          <p className="text-muted-foreground text-xs">
            © {new Date().getFullYear()} 有迹 YOUJI.
          </p>
          <p className="text-muted-foreground text-xs">
            年度总结模板与案例展示 · 线上自动生成服务暂未开放
          </p>
        </div>

      </div>
    </footer>
  );
}
