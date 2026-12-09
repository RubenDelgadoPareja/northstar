"use client";

import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";

import type { Overview } from "@/domain/entities";

import { cssVar, useDocumentTheme } from "./chart-utils";

ChartJS.register(ArcElement, Tooltip, Legend);

const STATUS_COLORS: Record<string, string> = {
  active: "--ns-chart-1",
  trial: "--ns-chart-3",
  churned: "--ns-chart-2",
};

export function StatusDonut({ breakdown }: { breakdown: Overview["statusBreakdown"] }) {
  const theme = useDocumentTheme();
  const textColor = cssVar("--ns-text-muted");

  return (
    <section
      aria-label="Customers by status"
      className="rounded-lg border border-border bg-surface p-5"
    >
      <h2 className="text-sm font-semibold text-text-muted">Customers by status</h2>
      <Doughnut
        key={theme}
        role="img"
        aria-label="Doughnut chart of customer counts by status"
        height={220}
        data={{
          labels: breakdown.map((item) => item.status),
          datasets: [
            {
              data: breakdown.map((item) => item.count),
              backgroundColor: breakdown.map(
                (item) => cssVar(STATUS_COLORS[item.status] ?? "--ns-chart-1") || "#6366f1",
              ),
              borderWidth: 0,
            },
          ],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          cutout: "68%",
          plugins: {
            legend: { position: "bottom", labels: { color: textColor } },
          },
        }}
      />
    </section>
  );
}
