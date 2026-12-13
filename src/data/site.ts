/**
 * サイト共通の文言・リンク
 */

/** 無料個別相談（45分）の申込フォーム */
export const CONSULT_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSd1yUsmc94ZTZ_MqR3tLVXDWlCaOmLIYxt3o2BqSb-AVF83gg/viewform";

/** 看板のメインコピー（名刺と同じ言葉。変えない） */
export const HERO_MAIN_COPY = ["AI経営を目指すなら、", "ツミキAI。"] as const;

/** 看板のサブコピー（仮。ここを書き換えれば差し替わる） */
export const HERO_SUB_COPY = "小さく始めて、一つずつ積み上げる。";

/** 申込ボタンの行き先（相談ページ）。Google フォーム（CONSULT_URL）は /consult/ だけが使う */
export const CONSULT_PATH = "/consult/";

export type NavLink = { href: string; label: string };

/** ヘッダー・フッター共通のナビ（2026-12 再編：①②③＋会社情報） */
export const NAV_LINKS: NavLink[] = [
  { href: "/services/ojt/", label: "① 社長のOJT" },
  { href: "/services/engineer/", label: "② エンジニア育成" },
  { href: "/support/", label: "③ 伴走支援" },
  { href: "/about/", label: "会社情報" },
];

/** 伴走支援の料金の幅（¥6,000/時間 × 月20〜40時間。税抜） */
export const SUPPORT_PRICE_RANGE = "月¥12〜24万（税抜）";
