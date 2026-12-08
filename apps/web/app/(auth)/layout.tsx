"use client";

import Image from "next/image";
import { BarChart3, Globe, Shield, TrendingUp } from "lucide-react";

const FEATURES = [
  { icon: TrendingUp, text: "Market Structure & Momentum" },
  { icon: BarChart3, text: "Performance & Risk Analytics" },
  { icon: Shield, text: "Private Trading Journal" },
  { icon: Globe, text: "Multi-Asset Market Context" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center overflow-x-hidden bg-[radial-gradient(circle_at_top,_hsl(222_40%_11%),_hsl(222_47%_5%))] p-3 sm:p-5 lg:p-8">
      <div className="grid w-full max-w-5xl items-center gap-5 sm:gap-8 lg:grid-cols-2">
        <div className="hidden flex-col justify-center p-8 lg:flex">
          <div className="mb-7">
            <div className="relative h-28 w-full max-w-sm">
              <Image
                src="/tradex-logo.svg"
                alt="TRADEX Trading Intelligence"
                fill
                priority
                sizes="(min-width: 1024px) 384px, 100vw"
                className="object-contain object-left"
              />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-foreground">
            Professional trading intelligence.
            <br />
            Better-informed decisions.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            Understand market structure, evaluate risk, and review trading performance in one focused workspace.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.text}
                className="flex min-w-0 items-center gap-2.5 rounded-lg border border-border bg-card/60 p-3"
              >
                <feature.icon className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-xs leading-snug text-muted-foreground">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="mx-auto w-full min-w-0 max-w-md rounded-xl border border-border bg-card p-4 shadow-2xl sm:p-6 md:p-8 lg:max-w-none">
          <div className="mb-4 flex justify-center lg:hidden">
            <div className="relative h-20 w-20 sm:h-24 sm:w-24">
              <Image
                src="/tradex-mark.svg"
                alt="TRADEX three-bar symbol"
                fill
                priority
                sizes="96px"
                className="object-contain"
              />
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
