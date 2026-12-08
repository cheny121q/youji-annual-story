"use client";

import { Logo } from "@/components/nav/logo";
import { MenuIcon } from "@/components/nav/menu-icon";
import { MorphLabel } from "@/components/nav/morph-label";
import { ScrollProgress } from "@/components/nav/scroll-progress";
import { softEase, useIsDesktop, useReducedMotion } from "@/lib/motion";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

const PILL_LINKS = [
  { label: "案例", href: "#works" },
  { label: "模板", href: "#gallery" },
];

const PRIMARY_LINKS = [
  { label: "生成能力", href: "#overview" },
  { label: "完整案例", href: "#works" },
  { label: "年度模板", href: "#gallery" },
  { label: "创作工作台", href: "#create" },
  // 理念区块暂时隐藏，对应入口一并隐藏。
  // { label: "关于有迹", href: "#about" },
  { label: "常见问题", href: "#faq" },
];

const CLOSED_WIDTH_DESKTOP = 200;
const CLOSED_WIDTH_MOBILE = 128;
const OPEN_WIDTH = 296;
const CONTENT_WIDTH = OPEN_WIDTH - 16;

const ITEM_DELAY = 0.14;
const ITEM_STAGGER = 0.045;

const ITEM_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      opacity: {
        duration: 0.45,
        ease: softEase,
        delay: ITEM_DELAY + i * ITEM_STAGGER,
      },
      y: {
        type: "spring",
        stiffness: 420,
        damping: 42,
        mass: 0.9,
        restDelta: 0.01,
        delay: ITEM_DELAY + i * ITEM_STAGGER,
      },
    },
  }),
};

export function Nav(): ReactNode {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closedWidth = isDesktop ? CLOSED_WIDTH_DESKTOP : CLOSED_WIDTH_MOBILE;

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const closeMenu = (): void => setMenuOpen(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="relative flex h-20 items-center justify-between px-5 sm:px-8 lg:px-10">
        <div className="flex items-center gap-2 lg:gap-3">
          <Logo />
          <nav className="bg-background border-border hidden h-13 items-center gap-1 rounded-full border p-1.5 md:flex">
            {PILL_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="focus-ring text-muted-foreground hover:text-foreground flex h-10 items-center rounded-full px-1.5 text-sm font-medium transition-colors lg:px-5"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="absolute top-1.5 right-5 z-50 md:right-auto md:left-1/2 md:-translate-x-1/2">
          <motion.div
            initial={false}
            animate={{
              width: menuOpen ? OPEN_WIDTH : closedWidth,
              boxShadow: menuOpen
                ? "0 30px 70px -24px rgba(0,0,0,0.25)"
                : "0 30px 70px -24px rgba(0,0,0,0)",
            }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.45, ease: softEase }
            }
            className="relative rounded-[28px] p-2"
          >
            <motion.div
              initial={false}
              animate={{ opacity: menuOpen ? 1 : 0 }}
              transition={{ duration: 0.35, ease: softEase }}
              className="bg-background border-border pointer-events-none absolute inset-0 rounded-[28px] border"
            />
            <div className="relative">
              <div
                style={{
                  backgroundColor: "var(--surface)",
                  color: "var(--surface-foreground)",
                }}
                className="flex h-13 w-full items-center justify-end gap-2 rounded-full pr-1.5 pl-1.5 md:justify-between md:pr-2"
              >
                <button
                  ref={toggleRef}
                  type="button"
                  onClick={() => setMenuOpen((open) => !open)}
                  aria-expanded={menuOpen}
                  aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
                  className="focus-ring flex items-center gap-2.5 rounded-full px-3 py-1.5 text-sm font-medium transition-opacity hover:opacity-80"
                >
                  <MenuIcon open={menuOpen} />
                  <MorphLabel value={menuOpen ? "关闭" : "菜单"} />
                </button>
                {isDesktop && <ScrollProgress />}
              </div>

              <AnimatePresence initial={false}>
                {menuOpen && (
                  <motion.div
                    key="panel"
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.45, ease: softEase }
                    }
                    className="overflow-hidden"
                  >
                    <div className="flex justify-center">
                      <motion.div
                        initial={prefersReducedMotion ? false : "hidden"}
                        animate={prefersReducedMotion ? false : "visible"}
                        style={{ width: CONTENT_WIDTH }}
                        className="shrink-0 px-4 pt-7 pb-3"
                      >
                        <div className="flex flex-col gap-2">
                          <motion.span
                            custom={0}
                            variants={ITEM_VARIANTS}
                            className="text-muted-foreground mb-1 text-[11px] font-medium tracking-wider uppercase"
                          >
                            探索
                          </motion.span>
                          {PRIMARY_LINKS.map((link, i) => (
                            <motion.a
                              key={link.href}
                              href={link.href}
                              onClick={closeMenu}
                              custom={1 + i}
                              variants={ITEM_VARIANTS}
                              className="focus-ring text-foreground hover:text-foreground/55 w-fit text-[26px] leading-tight font-medium tracking-tight transition-colors"
                            >
                              {link.label}
                            </motion.a>
                          ))}
                        </div>

                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="#gallery"
            className="focus-ring text-foreground hover:text-foreground hidden h-13 items-center rounded-full px-5 text-sm font-medium transition-colors md:inline-flex"
          >
            浏览模板
          </a>
          <a
            href="#create"
            className="focus-ring bg-foreground text-background hidden h-13 items-center rounded-full px-6 text-sm font-medium transition-opacity hover:opacity-85 md:inline-flex"
          >
            了解创作
          </a>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.button
            type="button"
            aria-label="关闭菜单"
            onClick={closeMenu}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 -z-10 cursor-default"
          />
        )}
      </AnimatePresence>
    </header>
  );
}
