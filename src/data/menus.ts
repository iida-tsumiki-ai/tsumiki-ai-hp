/**
 * トップページ「AI経営への道のり」メニュー定義（2026-12 再編）
 *
 * 方針:
 *   - 入口は無料個別相談（45分）ひとつ。メニューは ①→②→③ の3本
 *   - 名前はすべて仮称。表示名はここだけ直せばトップに反映される
 *   - 料金・期間は、既存サイトにある数字（研修¥5万／¥10万／¥20万、伴走 月¥10〜30万、
 *     相談45分、メンバーシップ月¥3,000）以外は書かず「要検討」と表示する
 *   - Lv.1〜4 の階段とはひもづけない（Lv はヒーローの階段図だけで扱う）
 *   - graduation（卒業の目安）は下書き。代表確認待ち
 */

export const TBD = "要検討";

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
  /** 料金・期間など。値が TBD のものは「要検討」として控えめに表示する */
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
    specs: [{ label: "料金", value: TBD }],
    graduation: "自分の仕事でAIを使い、社員に「この仕事をAIでこう進めてほしい」と具体的に頼めたら卒業。",
  },
  {
    step: "②",
    name: "社内AI担当者 育成コース",
    summary: "社内で推進役になる方を、自社の業務を題材に育てます。",
    target: "推進役になる社員",
    outcome: "一定期間で、自社の業務を1つ以上AIで改善できる担当者が育つ",
    format: "集合研修＋自社の業務課題を実践＋レビュー",
    specs: [
      { label: "料金", value: TBD },
      { label: "期間", value: TBD },
    ],
    graduation: "担当者が自社の業務を1つ以上、AIで改善しきれたら卒業。",
  },
  {
    step: "③",
    name: "伴走支援",
    summary: "経営者と現場の両方に入り、業務効率化と付加価値づくりを社内で回せる状態まで伴走します。",
    target: "経営者＋現場",
    outcome: "業務効率化と付加価値づくりが社内で回り、半年で自走する",
    format: "戦略・実装・運用・自走まで段階的に支援",
    specs: [{ label: "料金", value: "月¥10〜30万" }],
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
