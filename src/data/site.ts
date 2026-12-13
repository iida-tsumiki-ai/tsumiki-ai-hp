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

export type ConsultStep = { num: string; title: string; body: string; link?: { href: string; label: string } };

/** 無料個別相談の流れ（トップの ConsultationEntry と /consult/ で共有） */
export const CONSULT_STEPS: ConsultStep[] = [
  {
    num: "01",
    title: "事前シート",
    body: "相談の前に、10問・3分の「AI経営診断」を事前シートとしてご用意しています。ご記入は任意です。記入いただいた場合は、当日その結果を見ながら話を進めます。",
    link: { href: "/diagnose/", label: "事前シート（AI経営診断）を見る" },
  },
  {
    num: "02",
    title: "45分の相談",
    body: "いまどの段にいるのか、AI経営まであと何段あるのかを一緒に確かめます。困りごとの言語化から始めて大丈夫です。",
  },
  {
    num: "03",
    title: "次の一手を持ち帰る",
    body: "次の段に進むために、何から手をつけるかを整理してお渡しします。必要であれば、①〜③のどこから始めるのが合うかもお伝えします。",
  },
];
