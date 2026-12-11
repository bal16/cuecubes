import { Card, CardContent } from "@/components/ui/card";

export interface TimerStat {
  label: string;
  display: string;
}

export interface StatsRowProps {
  stats: readonly TimerStat[];
}

export function StatsRow({ stats }: StatsRowProps) {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <li key={stat.label}>
          <Card>
            <CardContent>
              <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                {stat.label}
              </p>
              <p className="mt-1 font-mono text-xl font-semibold">{stat.display}</p>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
