/**
 * 新应用的可视化实验台页面：用 Ant Design 控件联动 ECharts 柱状图与 ICE3 引擎的可旋转立方体，演示“看得见的数学”交互；
 * 技术栈标签与柱状图配色随 dark / light 主题切换，保证深色舞台上色彩与文字对比度。
 */
import { useState } from "react";
import type { CSSProperties } from "react";
import { Button, Slider, Tag } from "antd";
import {
  PauseCircleOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  ThunderboltOutlined
} from "@ant-design/icons";
import { InteractiveBarChart } from "./InteractiveBarChart";
import { SpatialCube } from "./SpatialCube";
import { useTheme } from "./ThemeProvider";

const activityPalettes = {
  light: [
    { key: "rope", label: "跳绳", color: "#3157d5" },
    { key: "football", label: "足球", color: "#ff7452" },
    { key: "basketball", label: "篮球", color: "#22a884" }
  ],
  dark: [
    { key: "rope", label: "跳绳", color: "#7c9bff" },
    { key: "football", label: "足球", color: "#ff8a6b" },
    { key: "basketball", label: "篮球", color: "#35c79a" }
  ]
} as const;

const stackPalettes = {
  light: [
    { label: "React 19", color: "#193047" },
    { label: "Ant Design 6", color: "#3157d5" },
    { label: "ECharts 6", color: "#16866b" },
    { label: "ICE3", color: "#bd3c74" },
    { label: "webpack 5", color: "#bf7a09" }
  ],
  dark: [
    { label: "React 19", color: "#3c5484" },
    { label: "Ant Design 6", color: "#4463d8" },
    { label: "ECharts 6", color: "#156e5a" },
    { label: "ICE3", color: "#a83d70" },
    { label: "webpack 5", color: "#98660d" }
  ]
} as const;

type ActivityRow = (typeof activityPalettes)["light"][number];
type ActivityKey = ActivityRow["key"];
type ActivityValues = Record<ActivityKey, number>;

export function LabPage() {
  const { mode } = useTheme();
  const activityRows = activityPalettes[mode];
  const stackTags = stackPalettes[mode];
  const [values, setValues] = useState<ActivityValues>({
    rope: 8,
    football: 13,
    basketball: 6
  });
  const [autoRotate, setAutoRotate] = useState(true);
  const [cubeVersion, setCubeVersion] = useState(0);

  const chartData = activityRows.map(row => ({
    label: row.label,
    value: values[row.key],
    color: row.color
  }));

  return (
    <div className="lab-page">
      <header className="lab-hero">
        <div>
          <p className="lab-kicker">
            <span aria-hidden="true">
              <ThunderboltOutlined />
            </span>{" "}
            新前端能力验证场
          </p>
          <h1>可视化实验台</h1>
          <p>
            这里不是静态截图。下面两块内容分别由 ECharts 和 ICE3 三维引擎实时绘制，用来展示 React 19 工程里的统计图表与三维模型交互。
          </p>
        </div>
        <div className="stack-strip" aria-label="当前前端技术栈">
          {stackTags.map(tag => (
            <Tag
              key={tag.label}
              color={tag.color}
              className="stack-tag"
              style={{ "--stack-tag-bg": tag.color } as CSSProperties}
            >
              {tag.label}
            </Tag>
          ))}
        </div>
      </header>

      <section className="experiment-panel chart-experiment" aria-labelledby="chart-lab-title">
        <div className="experiment-copy">
          <span className="experiment-label">ECharts · 二维统计</span>
          <h2 id="chart-lab-title">拖动人数，条形怎样变化？</h2>
          <p>纵轴每一格代表 4 人。改变喜欢一项运动的人数，观察条形高度、数字标签和刻度之间的关系。</p>

          <div className="slider-stack">
            {activityRows.map(row => (
              <label className="activity-slider" key={row.key}>
                <span>
                  <i style={{ background: row.color }} aria-hidden="true" />
                  {row.label}
                  <b>{values[row.key]} 人</b>
                </span>
                <Slider
                  min={0}
                  max={20}
                  value={values[row.key]}
                  aria-label={`${row.label}人数`}
                  onChange={value => setValues(current => ({ ...current, [row.key]: value }))}
                />
              </label>
            ))}
          </div>
        </div>
        <div className="experiment-stage chart-stage">
          <div className="stage-caption">
            <span>四年级体育活动人数</span>
            <strong>{values.rope + values.football + values.basketball} 人参与</strong>
          </div>
          <InteractiveBarChart data={chartData} max={20} ariaLabel="跳绳、足球和篮球人数的动态条形统计图" />
          <p className="stage-note">图表会随滑块立即重绘；窄屏或旋转设备时会自动调整尺寸。</p>
        </div>
      </section>

      <section className="experiment-panel cube-experiment" aria-labelledby="cube-lab-title">
        <div className="experiment-copy">
          <span className="experiment-label">ICE3 · 三维空间</span>
          <h2 id="cube-lab-title">转一转，找出正方体的面。</h2>
          <p>
            六个面用了六种颜色，十二条棱用对比色细线标出。按住模型拖动即可改变观察角度，再想一想：哪些面在转动中始终相对？
          </p>
          <div className="cube-facts" aria-label="正方体特征">
            <div>
              <strong>6</strong>
              <span>个面</span>
            </div>
            <div>
              <strong>12</strong>
              <span>条棱</span>
            </div>
            <div>
              <strong>8</strong>
              <span>个顶点</span>
            </div>
          </div>
          <div className="cube-actions">
            <Button
              type="primary"
              icon={autoRotate ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
              onClick={() => setAutoRotate(value => !value)}
            >
              {autoRotate ? "暂停自动旋转" : "继续自动旋转"}
            </Button>
            <Button icon={<ReloadOutlined />} onClick={() => setCubeVersion(value => value + 1)}>
              回到初始角度
            </Button>
          </div>
        </div>
        <div className="experiment-stage cube-stage-wrap">
          <div className="stage-caption">
            <span>彩色正方体</span>
            <strong>按住拖动 · 观察方向</strong>
          </div>
          <SpatialCube key={cubeVersion} autoRotate={autoRotate} />
          <p className="stage-note">画面只用于观察立体关系，不依赖图片或外部模型文件。</p>
        </div>
      </section>

      <section className="status-note" aria-labelledby="status-title">
        <div>
          <span>工程现状</span>
          <h2 id="status-title">310 页已完成 React 化，已支持人教版、苏教版，多版本架构可持续扩展。</h2>
        </div>
        <p>
          94 个人教版页面、128 个苏教版页面、77 个拔高区页面（含大厅）和 11 个游戏页面全部由 React 组件呈现：25 个手写实验页用模型 + Hook
          搭建，285 个页面由结构化内容树与共享渲染运行时承载。苏教版全部 128 页（114 个内容树页 + 14 个手写页）独立编写，拥有自己的内容、行为、样式与特性库，不引用人教版页面资源。首页与课程页共用同一套多版本目录、主题与校验断言，后续接入其他教材版本时按版本目录与样式隔离约定扩展。
        </p>
      </section>
    </div>
  );
}
