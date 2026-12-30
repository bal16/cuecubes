import { InfoIcon } from "@phosphor-icons/react";

import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export interface TimerStat {
  label: string;
  display: string;
  tooltip?: string;
}

export interface StatsRowProps {
  stats: readonly TimerStat[];
}

const LABEL_CLASS_NAME = "text-xs font-medium tracking-wider text-muted-foreground uppercase";

export function StatsRow({ stats }: StatsRowProps) {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <li key={stat.label}>
          <Card>
            <CardContent>
              {stat.tooltip ? (
                <Tooltip>
                  <TooltipTrigger className="-my-3 inline-flex min-h-11 cursor-help items-center gap-1 rounded-sm text-xs font-medium tracking-wider text-muted-foreground uppercase underline decoration-dotted underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                    {stat.label}
                    <InfoIcon aria-hidden="true" className="size-3.5" />
                  </TooltipTrigger>
                  <TooltipContent side="top">{stat.tooltip}</TooltipContent>
                </Tooltip>
              ) : (
                <p className={LABEL_CLASS_NAME}>{stat.label}</p>
              )}
              <p className="mt-1 font-mono text-xl font-semibold">{stat.display}</p>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
