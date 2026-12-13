/**
 * トップページ「AI経営への道のり」メニュー定義（2026-12 再編）
 *
 * 方針:
 *   - 入口は無料個別相談（45分）ひとつ。メニューは ①→②→③ の3本
 *   - 名前はすべて仮称。表示名はここだけ直せばトップに反映される
 *   - 料金・期間は、決まった数字（相談45分、②合計10時間＝2時間×5回、
 *     伴走 ¥6,000/時間・月20〜40時間＝月¥12〜24万〔税抜〕）以外は書かず「別途調整」と表示する（2026-12-13 代表決定）。①② の料金は「別途お見積もり」
 *   - Lv.1〜4 の階段とはひもづけない（Lv はヒーローの階段図だけで扱う）
 *   - 中身の正本は docs/superpowers/specs/2026-12-13-site-redesign-design.md
 */

import { SUPPORT_PRICE_RANGE } from "./site";

export const TBD = "別途調整";
/** ①② の料金（2026-12-13 代表決定：個別見積もり） */
export const ESTIMATE = "別途お見積もり";

export type MenuSpec = { label: string; value: string };

export type Menu = {
  step: "①" | "②" | "③";
  /** 仮称 */
  name: string;
  /** 一行の説明 */
  summary: string;
  target: string;
  outcome: string;
  format: string;
  /** 料金・期間など。値が TBD のものは「別途調整」として控えめに表示する */
  specs: MenuSpec[];
  /** 何ができたら卒業か（一言） */
  graduation: string;
  /** 補足の一文（任意） */
  note?: string;
  /** 詳細ページ（ないものは省略） */
  href?: string;
  hrefLabel?: string;
};

export const menus: Menu[] = [
  {
    step: "①",
    name: "社長のためのAI活用OJT",
    summary: "まずは社長ご本人が、自社の実際の仕事でAIを使ってみるところから。",
    target: "経営者本人",
    outcome: "社長が自社の実際の仕事でAIを使い、社員に具体的に頼めるようになる",
    format: "社長の実務を題材にした個別セッション",
    specs: [{ label: "料金", value: ESTIMATE }],
    graduation: "3つの仕組みが動いていて、社員に「この仕事をAIでこう進めてほしい」と具体的に頼めたら卒業。",
    href: "/services/ojt/",
    hrefLabel: "OJTの詳細を見る",
  },
  {
    step: "②",
    name: "社内AIエンジニア 育成コース",
    summary: "現場の困りごとを聞き取り、解決する道具を自分で作れる社員を育てます。",
    target: "新しいツールを自分から試す社員",
    outcome: "Claude Code を自在に使い、Vibe Coding で社内アプリを作れる人が育つ",
    format: "2時間×5回の実践コース（自社の業務を題材に）",
    specs: [
      { label: "時間", value: "合計10時間（2時間×5回）" },
      { label: "料金", value: ESTIMATE },
    ],
    graduation: "現場の困りごとから作った社内アプリが、社内で実際に使われていたら卒業。",
    href: "/services/engineer/",
    hrefLabel: "育成コースの詳細を見る",
  },
  {
    step: "③",
    name: "伴走支援",
    summary: "経営者と現場の両方に入り、業務効率化と付加価値づくりを社内で回せる状態まで伴走します。",
    target: "経営者＋現場",
    outcome: "業務効率化と付加価値づくりが社内で回り、半年で自走する",
    format: "戦略・実装・運用・自走まで段階的に支援",
    specs: [{ label: "料金", value: SUPPORT_PRICE_RANGE }],
    graduation: "ツミキAIがいなくても、業務効率化と付加価値づくりが社内で回り続けたら卒業。",
    note: "社外CTOとして関わります。",
    href: "/support/",
    hrefLabel: "伴走支援の詳細を見る",
  },
];

/**
 * 研修❶❷❸（products.ts の training）を ② の中に表示するか。
 * ② に組み込むか単発で残すかは代表が決めるまで保留。消さずに非表示で残す。
 */
export const SHOW_TRAININGS_IN_MENU_2 = false;
