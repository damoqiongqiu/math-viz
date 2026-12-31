// @ts-nocheck
/** 试卷自动阅卷：纯函数，按题号逐题比对答案（复用综合练习的填空/选择判定），汇总各题型得分与总分。 */
import type { ExamPaper, ExamSection } from "./exams.ts";
import { practiceAnswerMatches } from "./answer.ts";

export interface ExamSectionScore {
  readonly id: string;
  readonly title: string;
  readonly correct: number;
  readonly total: number;
  readonly score: number;
  readonly points: number;
}

export interface ExamGrade {
  readonly total: number;
  readonly fullScore: number;
  readonly correctCount: number;
  readonly totalCount: number;
  readonly answeredCount: number;
  readonly sections: readonly ExamSectionScore[];
  readonly results: Readonly<Record<string, boolean>>;
}

export function gradeExam(paper: ExamPaper, answers: Readonly<Record<string, string>>): ExamGrade {
  const results: Record<string, boolean> = {};
  const sections: ExamSectionScore[] = [];
  let total = 0;
  let fullScore = 0;
  let correctCount = 0;
  let totalCount = 0;
  let answeredCount = 0;
  for (const section of paper.sections as readonly ExamSection[]) {
    let correct = 0;
    let answered = 0;
    for (const q of section.questions) {
      const raw = (answers[q.id] ?? "").trim();
      if (raw !== "") answered += 1;
      const ok = raw !== "" && practiceAnswerMatches(q, raw);
      results[q.id] = ok;
      if (ok) correct += 1;
    }
    const score = correct * section.pointsPerQuestion;
    const points = section.questions.length * section.pointsPerQuestion;
    sections.push({ id: section.id, title: section.title, correct, total: section.questions.length, score, points });
    total += score;
    fullScore += points;
    correctCount += correct;
    totalCount += section.questions.length;
    answeredCount += answered;
  }
  return { total, fullScore, correctCount, totalCount, answeredCount, sections, results };
}
