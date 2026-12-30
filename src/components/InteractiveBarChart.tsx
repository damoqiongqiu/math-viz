/**
 * ECharts 柱状图组件：监听容器尺寸、数据与主题变化自适应重绘，为实验台提供可交互的统计图演示。
 * 坐标轴、刻度与数值标签颜色随 dark / light 主题切换，保证深色舞台上文字清晰可读。
 */
import { useEffect, useRef } from "react";
import * as echarts from "echarts";
import { useTheme } from "./ThemeProvider";

export interface BarDatum {
  label: string;
  value: number;
  color: string;
}

interface InteractiveBarChartProps {
  data: BarDatum[];
  max: number;
  ariaLabel: string;
}

const CHART_PALETTES = {
  light: {
    axisLine: "#aebdc3",
    axisLabel: "#526575",
    valueLabel: "#778794",
    splitLine: "#dfe5e2",
    barLabel: "#193047"
  },
  dark: {
    axisLine: "#3a475c",
    axisLabel: "#b9c6d9",
    valueLabel: "#95a3b8",
    splitLine: "#2a3444",
    barLabel: "#e8edf6"
  }
} as const;

export function InteractiveBarChart({ data, max, ariaLabel }: InteractiveBarChartProps) {
  const { mode } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = echarts.init(containerRef.current, undefined, { renderer: "canvas" });
    chartRef.current = chart;
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palette = CHART_PALETTES[mode];

    chart.setOption({
      animation: !reducedMotion,
      animationDurationUpdate: 320,
      grid: { left: 12, right: 12, top: 34, bottom: 8, containLabel: true },
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: (params: unknown) => {
          const point = (Array.isArray(params) ? params[0] : params) as
            | { name?: string; value?: string | number }
            | undefined;
          return `${point?.name}<br/><b>${point?.value}</b> 人`;
        }
      },
      xAxis: {
        type: "category",
        data: data.map(item => item.label),
        axisTick: { show: false },
        axisLine: { lineStyle: { color: palette.axisLine } },
        axisLabel: { color: palette.axisLabel, fontSize: 13, fontWeight: 700 }
      },
      yAxis: {
        type: "value",
        min: 0,
        max,
        interval: Math.max(1, max / 5),
        axisLabel: { color: palette.valueLabel },
        splitLine: { lineStyle: { color: palette.splitLine, type: "dashed" } }
      },
      series: [
        {
          type: "bar",
          barWidth: "42%",
          data: data.map(item => ({
            value: item.value,
            itemStyle: {
              color: item.color,
              borderRadius: [9, 9, 3, 3]
            }
          })),
          label: {
            show: true,
            position: "top",
            color: palette.barLabel,
            fontWeight: 800,
            formatter: "{c} 人"
          }
        }
      ]
    });
  }, [ariaLabel, data, max, mode]);

  return <div className="bar-chart" ref={containerRef} role="img" aria-label={ariaLabel} />;
}
