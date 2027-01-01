/**
 * 试点课程数据工厂：7 个版本的课程数据模块共用同一套 S / L 构造逻辑，
 * 统一生成 key、edition、kicker（`年级册次 · 单元`）与 footerMeta（`版本 · 年级册次 · 单元`），
 * 避免各版本各写一份工厂导致字段规则漂移。
 */
import type { PilotEdition, PilotLesson, PilotSection } from "./pilot-lessons.ts";

export type PilotGrade = PilotLesson["grade"];
export type PilotVolume = PilotLesson["volume"];

export interface PilotChallenge {
  readonly g: string;
  readonly p?: Record<string, unknown>;
  readonly level?: number;
}

export function S(title: string, body: string, lab: any): PilotSection {
  return { title, body, lab };
}

function buildLesson(
  edition: PilotEdition,
  label: string,
  id: string,
  title: string,
  grade: PilotGrade,
  volume: PilotVolume,
  unit: string,
  action: string,
  desc: string,
  memory: string,
  lead: string,
  stamp: string,
  sections: PilotSection[],
  challenge: PilotChallenge
): PilotLesson {
  return {
    key: `${edition}/${id}`,
    id,
    edition,
    title,
    grade,
    volume,
    unit,
    action,
    desc,
    kicker: `${grade}${volume} · ${unit}`,
    lead,
    stamp,
    sections,
    memory,
    footerMeta: `${label} · ${grade}${volume} · ${unit}`,
    challenge
  };
}

/**
 * 统一签名（北师大版 / 青岛版 / 青岛版（五四制）/ 西南大学版 / 冀教版）：
 * L(id, title, grade, volume, unit, action, desc, memory, lead, stamp, sections, challenge)
 */
export function createPilotLessonFactory(edition: PilotEdition, label: string) {
  return function L(
    id: string,
    title: string,
    grade: PilotGrade,
    volume: PilotVolume,
    unit: string,
    action: string,
    desc: string,
    memory: string,
    lead: string,
    stamp: string,
    sections: PilotSection[],
    challenge: PilotChallenge
  ): PilotLesson {
    return buildLesson(edition, label, id, title, grade, volume, unit, action, desc, memory, lead, stamp, sections, challenge);
  };
}

/**
 * 早期数据签名（北京版 / 沪教版）：L(..., desc, kicker, lead, stamp, sections, memory, challenge)。
 * kicker 现统一按 `年级册次 · 单元` 生成（两版现有 153 页逐一校验均与显式 kicker 一致），
 * 保留该入参仅用于兼容既有数据调用。
 */
export function createPilotLessonFactoryWithKicker(edition: PilotEdition, label: string) {
  return function L(
    id: string,
    title: string,
    grade: PilotGrade,
    volume: PilotVolume,
    unit: string,
    action: string,
    desc: string,
    _kicker: string,
    lead: string,
    stamp: string,
    sections: PilotSection[],
    memory: string,
    challenge: PilotChallenge
  ): PilotLesson {
    return buildLesson(edition, label, id, title, grade, volume, unit, action, desc, memory, lead, stamp, sections, challenge);
  };
}
