import { InfoIcon } from "@phosphor-icons/react";

import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export interface TimerStat {
  label: string;
  display: string;
  tooltip?: string;
}

export interface StatsRowProps {
  stats: readonly TimerStat[];
}

export function StatsRow({ stats }: StatsRowProps) {
  return (
    <Card className="mt-8 gap-0 overflow-hidden py-0">
      <dl className="grid grid-cols-2 gap-px bg-border sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-card px-4 py-3">
            <dt className="flex min-h-5 items-center text-xs font-medium tracking-wider text-muted-foreground uppercase">
              {stat.tooltip ? (
                <Tooltip>
                  <TooltipTrigger className="-my-3 inline-flex min-h-11 cursor-help items-center gap-1 rounded-sm underline decoration-dotted underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                    {stat.label}
                    <InfoIcon aria-hidden="true" className="size-3.5" />
                  </TooltipTrigger>
                  <TooltipContent side="top">{stat.tooltip}</TooltipContent>
                </Tooltip>
              ) : (
                stat.label
              )}
            </dt>
            <dd className="mt-1 font-mono text-xl font-semibold">{stat.display}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
