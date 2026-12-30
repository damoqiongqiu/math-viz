/**
 * ECharts 柱状图组件：监听容器尺寸与数据变化自适应重绘，为实验台提供可交互的统计图演示。
 */
import { useEffect, useRef } from "react";
import * as echarts from "echarts";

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

export function InteractiveBarChart({ data, max, ariaLabel }: InteractiveBarChartProps) {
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
        axisLine: { lineStyle: { color: "#aebdc3" } },
        axisLabel: { color: "#526575", fontSize: 13, fontWeight: 700 }
      },
      yAxis: {
        type: "value",
        min: 0,
        max,
        interval: Math.max(1, max / 5),
        axisLabel: { color: "#778794" },
        splitLine: { lineStyle: { color: "#dfe5e2", type: "dashed" } }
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
            color: "#193047",
            fontWeight: 800,
            formatter: "{c} 人"
          }
        }
      ]
    });
  }, [ariaLabel, data, max]);

  return <div className="bar-chart" ref={containerRef} role="img" aria-label={ariaLabel} />;
}
