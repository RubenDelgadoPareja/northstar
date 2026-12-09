"use client";

import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";

import type { SeriesPoint } from "@/domain/entities";

import { formatCurrency } from "@/presentation/lib/format";

import { cssVar, useDocumentTheme } from "./chart-utils";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
);

export function RevenueChart({ series }: { series: SeriesPoint[] }) {
  const theme = useDocumentTheme();
  const lineColor = cssVar("--ns-chart-1");
  const gridColor = cssVar("--ns-border");
  const textColor = cssVar("--ns-text-muted");

  return (
    <section
      aria-label="Monthly revenue"
      className="rounded-lg border border-border bg-surface p-5"
    >
      <h2 className="text-sm font-semibold text-text-muted">Revenue (last 12 months)</h2>
      <Line
        key={theme}
        role="img"
        aria-label="Line chart of monthly revenue for the last 12 months"
        height={220}
        data={{
          labels: series.map((point) => point.month),
          datasets: [
            {
              label: "Revenue",
              data: series.map((point) => point.revenue),
              borderColor: lineColor,
              backgroundColor: `${lineColor}22`,
              fill: true,
              tension: 0.3,
              pointRadius: 0,
              borderWidth: 2,
            },
          ],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (item) => ` ${formatCurrency(Number(item.raw))}`,
              },
            },
          },
          scales: {
            x: { grid: { color: gridColor }, ticks: { color: textColor } },
            y: {
              grid: { color: gridColor },
              ticks: { color: textColor, callback: (value) => formatCurrency(Number(value)) },
            },
          },
        }}
      />
    </section>
  );
}
