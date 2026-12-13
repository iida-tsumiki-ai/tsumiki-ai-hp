# サイト全体の再構成 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ツミキAI HP 全体を「入口は無料個別相談 → ①②③」の構成に揃え、note への導線をなくす。

**Architecture:** Astro 6 の静的サイト。ナビと相談先は `src/data/site.ts`、メニュー定義は `src/data/menus.ts` に集め、各ページはそれを読む。テストの仕組みがないので、ビルド結果（`dist/`）を調べる検査スクリプト `scripts/check-site.mjs` を最初に作り、各タスクはその検査を通すことを完了条件にする。

**Tech Stack:** Astro 6 / TypeScript / Node 22（検査スクリプトは Node 標準の `fs` と `path` だけを使い、パッケージを足さない）/ Google Apps Script（フォーム）

**Spec:** `docs/superpowers/specs/2026-12-13-site-redesign-design.md`

## Global Constraints

- 作業ブランチ `feature/top-ai-keiei-menu`。push・デプロイ・GitHub Pages 設定・本番フォームへの反映はしない
- 文言・コミットメッセージは日本語。コミットの末尾に `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
- 「AI経営」を使い、「AI駆動経営」は使わない。メインコピー「AI経営を目指すなら、ツミキAI。」は変えない
- 書いてよい数字：相談45分／②は合計10時間（2時間×5回）／伴走支援 ¥6,000/時間、月20時間 ¥120,000・30時間 ¥180,000・40時間 ¥240,000、初期費用 ¥50,000、すべて税抜、幅は「月¥12〜24万（税抜）」。それ以外の料金・期間は「要検討」（`menus.ts` の `TBD`）と控えめな色で表示する
- 伴走支援の「最低契約1ヶ月・いつでも解約可能」「半年〜1年かけて」は残す
- 「社外CTO」は見出し（h1〜h3）に出さず、③の説明文に一言だけ
- ①②③は Lv と結びつけない（Lv の階段図はトップのヒーローだけ）
- 研修❶❷❸のデータ（`products.ts`）は消さない。表示もしない
- 顧客名を出さない
- ファイルは LF で書く（CRLF 警告は無視してよい）
- 各タスクの最後に `npm run build` が通ること

## Review Focus

1. スマホ幅（375px）で新しいページが横にはみ出す → 横スクロールが出ないこと（Task 10 でブラウザ確認）
2. 検索や古いブックマークから `/courses/…` や `/training/` に来た人 → 404 ではなく新しいページへ転送されること（Task 8 の検査 `redirects`）
3. 申込ボタンを押した人 → どのページからでも `/consult/` に着き、そこから Google フォームが別タブで開くこと（Task 1 の検査 `consult-links`）
4. 事前シートの結果画面 → Lv1〜Lv4 のどの結果でも、存在するページ（①②③）と `/consult/` だけにリンクすること（Task 7 の検査 `diagnose-links`）
5. ナビの現在地 → ヘッダー・フッターのリンクがすべて実在するページを指すこと（Task 1 の検査 `internal-links`）

---

### Task 1: 検査スクリプト

**Files:**
- Create: `scripts/check-site.mjs`
- Modify: `package.json`（scripts に `"check": "node scripts/check-site.mjs"`）

**Interfaces:**
- Produces: `npm run build && npm run check`。失敗した検査名と理由を1行ずつ出し、1件でも失敗なら終了コード 1、全部通れば `OK: <件数> checks` と出して 0

- [ ] **Step 1: `scripts/check-site.mjs` に次の検査を書く**（`dist/` 以下の `.html` を全部読む。`check(name, fn)` で名前つきで集計する）

| 検査名 | 内容 |
|---|---|
| `no-note` | 全 HTML に `note.com`・`メンバーシップ` が含まれない |
| `no-old-terms` | 全 HTML に `AI駆動`・`月¥10〜30万`・`¥100,000`・`¥300,000`・`Lv1講座` が含まれない |
| `pages-exist` | `index.html`、`services/ojt/`、`services/engineer/`、`consult/`、`support/`、`diagnose/`、`about/`、`privacy/` の各 `index.html` がある |
| `pages-gone` | `slide-preview/`・`thumbnail-preview/`・`og-default-preview` のディレクトリ／ファイルがない |
| `redirects` | `training/index.html` に `http-equiv="refresh"` と `/services/engineer/`。`courses/index.html`・`courses/{roadmap,lv1,lv2,lv3,lv4}/index.html` に `http-equiv="refresh"` と `url=/"` |
| `nav` | 転送ページ以外の全 HTML に `href="/services/ojt/"`・`href="/services/engineer/"`・`href="/support/"`・`href="/about/"`・`href="/consult/"` がある |
| `consult-links` | Google フォームの URL（`docs.google.com/forms`）は `consult/index.html` にだけ現れ、そこでは `target="_blank"` 付き |
| `internal-links` | 全 HTML の `href="/…"`（`#` と拡張子つきの静的ファイルを除く）が `dist/` に実在する |
| `no-cto-heading` | `<h1>`〜`<h3>` の中身に `社外CTO` がない |
| `support-price` | `support/index.html` に `¥120,000`・`¥180,000`・`¥240,000`・`20時間`・`30時間`・`40時間`・`¥50,000`・`税抜`・`最低契約1ヶ月` がある |
| `top-price` | `index.html` に `月¥12〜24万` がある |
| `engineer-page` | `services/engineer/index.html` に `合計10時間`・`2時間×5回`・`GitHub`・`Cloudflare`・`Claude Code の応用` がある |
| `ojt-page` | `services/ojt/index.html` に `社長の分身ファイル`・`経営ダッシュボード`・`スマホ`・`代表` がある |
| `diagnose-links` | `diagnose/index.html` に `/services/ojt/`・`/services/engineer/`・`/support/`・`/consult/` があり、`/training/`・`/courses/` がない |
| `form-script` | `scripts/create-contact-form.gs` に `note.com`・`AI駆動` がない |

- [ ] **Step 2: 失敗することを確かめる**
Run: `npm run build && npm run check`
Expected: `no-note`・`pages-exist` などが FAIL、終了コード 1

- [ ] **Step 3: Commit** `test: サイト構成の検査スクリプトを追加`

---

### Task 2: 共通部品（ナビ・相談先・トップ・メニュー定義）

**Files:**
- Modify: `src/data/site.ts`、`src/components/SiteHeader.astro`、`src/components/SiteFooter.astro`、`src/data/menus.ts`、`src/components/RoadMenu.astro`、`src/components/Hero.astro`、`src/components/ConsultationEntry.astro`、`src/components/FinalCTA.astro`、`src/components/FAQ.astro`、`src/pages/index.astro`
- Delete: `src/components/SelfLearning.astro`、`src/components/NoteFeed.astro`

**Interfaces:**
- Produces（`src/data/site.ts`）:
  - `export const CONSULT_PATH = "/consult/";`（申込ボタンの行き先。`CONSULT_URL` は Task 3 の `/consult/` だけが使う）
  - `export type NavLink = { href: string; label: string };`
  - `export const NAV_LINKS: NavLink[] = [{ href: "/services/ojt/", label: "① 社長のOJT" }, { href: "/services/engineer/", label: "② エンジニア育成" }, { href: "/support/", label: "③ 伴走支援" }, { href: "/about/", label: "会社情報" }];`
  - `export const SUPPORT_PRICE_RANGE = "月¥12〜24万（税抜）";`

- [ ] **Step 1:** `site.ts` に上の定数を足す
- [ ] **Step 2:** ヘッダーは `NAV_LINKS` を使い、ボタン「無料個別相談（45分）」を `CONSULT_PATH` に（`target="_blank"` を外す）。スマホのメニューも同じ。ファイル冒頭の古いナビ方針コメントを今の方針に書き換える
- [ ] **Step 3:** フッターを `NAV_LINKS`＋「無料個別相談（45分）」(`/consult/`)・「事前シート（AI経営診断）」(`/diagnose/`)・プライバシー・X・メールの構成にする。note・ロードマップ講座・`/courses/`・`/training/` のリンクを外す
- [ ] **Step 4:** `menus.ts`：冒頭コメントの「書いてよい数字」を Global Constraints の内容に直す。①に `href: "/services/ojt/"`、卒業の目安を「3つの仕組みが動いていて、社員に「この仕事をAIでこう進めてほしい」と具体的に頼めたら卒業。」。②を `name: "社内AIエンジニア 育成コース"`、対象「新しいツールを自分から試す社員」、成果「Claude Code を自在に使い、Vibe Coding で社内アプリを作れる人が育つ」、specs に「時間：合計10時間（2時間×5回）」「料金：要検討」、卒業「現場の困りごとから作った社内アプリが、社内で実際に使われていたら卒業。」、`href: "/services/engineer/"`。③の料金を `SUPPORT_PRICE_RANGE`
- [ ] **Step 5:** Hero・ConsultationEntry・FinalCTA・RoadMenu の申込ボタンを `CONSULT_PATH` に（別タブ指定を外す）
- [ ] **Step 6:** FAQ：「何から始めれば？」の note の一文を削る。「費用感」を「伴走支援は月¥12〜24万（税抜）です。社長のためのAI活用OJT・社内AIエンジニア 育成コースの料金は現在検討中です。」で始め、メンバーシップの文を削る。FAQ 末尾の注記（`.faq-note`）にある古いリンクも確認して直す
- [ ] **Step 7:** `index.astro` から SelfLearning・NoteFeed を外し、2ファイルを削除
- [ ] **Step 8:** `npm run build && npm run check` → `no-note`（トップ分）・`top-price`・`nav`（新ページ分は Task 3〜5 まで FAIL のままでよい）を確認
- [ ] **Step 9: Commit** `feat: ナビと申込先を新構成に揃え、トップから note の欄を外す`

---

### Task 3: 無料個別相談ページ（/consult/）

**Files:**
- Create: `src/pages/consult/index.astro`
- Modify: `src/components/ConsultationEntry.astro`（3ステップの中身を `src/data/site.ts` の `CONSULT_STEPS` から読む形にして共有）

**Interfaces:**
- Consumes: `CONSULT_URL`、`NAV_LINKS`、`menus`
- Produces（`site.ts`）: `export const CONSULT_STEPS: { num: string; title: string; body: string }[]`（今の ConsultationEntry の 01〜03 の文言をそのまま移す）

- [ ] **Step 1:** ページを作る。構成：見出し「無料個別相談（45分）」→ 説明「今どこにいて、AI経営まであと何段かを一緒に確かめる場です。」→ `CONSULT_STEPS` → 「相談でよく決まる次の一手」として `menus` の①②③を短く（名前・一行説明・各ページへのリンク）→ 申込ボタン（`CONSULT_URL`、`target="_blank" rel="noopener noreferrer"`）。事前シートは「ご記入は任意です」と書く。レイアウトは既存ページと同じ BaseLayout／ヘッダー／フッターを使う
- [ ] **Step 2:** `npm run build && npm run check` → `consult-links` と `pages-exist` の consult 分が PASS
- [ ] **Step 3: Commit** `feat: 無料個別相談ページを新設`

---

### Task 4: ① 社長のためのAI活用OJT（/services/ojt/）

**Files:**
- Create: `src/pages/services/ojt/index.astro`

**Interfaces:**
- Consumes: `menus`（`step === "①"` の要素）、`CONSULT_PATH`、`TBD`

- [ ] **Step 1: スマホ連携の製品名を確かめる。** Claude Duet と Remote Control の提供条件（プラン・地域・OS）を、Anthropic の公式ページ（anthropic.com・support.claude.com・code.claude.com）で調べる。日本の Pro 以上で使えると確認できたら製品名を書く。確認できなければ製品名を出さず、「スマホに知らせが届き、スマホからパソコンの AI に指示を出せる」と書く。どちらにしたかをコミットメッセージに残す
- [ ] **Step 2:** ページを作る。構成：
  1. 見出しと一行説明（`menus` の①）、対象「経営者本人。パソコンに向かう時間が少ない方」
  2. 「作り上げる3つ」：社長の分身ファイル／自社の経営ダッシュボード／スマホで回る仕組み（設計書 5.2 の文言をもとに）
  3. 「代表はこう使っています」：Chatwork の新着の仕分け、請求書の読み取りと振込データ作り、作業枠とタスクの管理、SNS 動画の自動加工（顧客名なし）
  4. 卒業の目安（`menus` の①）
  5. 料金・回数・期間：`TBD` 表示
  6. ②③への導線と、申込ボタン（`CONSULT_PATH`）
- [ ] **Step 3:** `npm run build && npm run check` → `ojt-page` PASS
- [ ] **Step 4: Commit** `feat: ①社長のためのAI活用OJTのページを新設`

---

### Task 5: ② 社内AIエンジニア 育成コース（/services/engineer/）

**Files:**
- Create: `src/pages/services/engineer/index.astro`

**Interfaces:**
- Consumes: `menus`（`step === "②"`）、`CONSULT_PATH`、`TBD`

- [ ] **Step 1:** ページを作る。構成：
  1. 見出しと一行説明。ねらい「Claude Code を自在に使え、Vibe Coding で社内アプリを作れる人を育てる」。「FDE」は使わず「現場に入り込んで、困りごとを解決する道具を自分で作るエンジニア」と言い換える
  2. 「どんな人を選ぶか」：新しいツールを自分から試す社員（中心。IT 部門でなくてよい）／業務を上から下まで説明できる中堅社員（題材を出す役）
  3. 「合計10時間（2時間×5回）」の表：設計書 5.3 の5回の内容と宿題をそのまま。回の間は1〜2週間
  4. 事前準備：GitHub と Cloudflare のアカウント
  5. 卒業の目安（設計書 5.3）
  6. 料金：`TBD`
  7. ①③への導線と申込ボタン
- [ ] **Step 2:** `npm run build && npm run check` → `engineer-page` PASS
- [ ] **Step 3: Commit** `feat: ②社内AIエンジニア育成コースのページを新設`

---

### Task 6: ③ 伴走支援（/support/）の書き直し

**Files:**
- Modify: `src/pages/support/index.astro`

- [ ] **Step 1:** プランの定義（85〜121 行目付近）を、月額 `¥120,000`／`¥180,000`／`¥240,000`、稼働時間 `20時間 / 月`／`30時間 / 月`／`40時間 / 月` に。プラン名・初期費用 ¥50,000 はそのまま。料金の近くに「価格はすべて税抜」「¥6,000／時間」を足す
- [ ] **Step 2:** `description`・KPI の「月¥10〜30万」を `SUPPORT_PRICE_RANGE` に
- [ ] **Step 3:** 「Lv別の進め方」の節（`lv-flow` とそのデータ、`.lv-*` の CSS）を削除。旧カテゴリ（A/B/C）・note 講座への言及を削除
- [ ] **Step 4:** 見出し「社外CTOとして経営に伴走」を、社外CTOを含まない見出しに変え、社外CTOは説明文の一言に残す。ページ冒頭の説明文の社外CTOと合わせて、ページ内の言及は1か所にする
- [ ] **Step 5:** ①②とのつながりを一段落足す：「①で社長が作った仕組みと、②で育った社員の両方に伴走します」
- [ ] **Step 6:** 「このプランで相談する」などフォーム直リンクを `CONSULT_PATH` に
- [ ] **Step 7:** `npm run build && npm run check` → `support-price`・`no-cto-heading` PASS
- [ ] **Step 8: Commit** `feat: 伴走支援ページを新料金と新構成に書き直す`

---

### Task 7: 事前シート（/diagnose/）の結果画面

**Files:**
- Modify: `src/pages/diagnose/index.astro`

**Interfaces:**
- Produces（ページ内スクリプト）: `const RECOMMEND = { Lv1: 'ojt', Lv2: 'ojt', Lv3: 'engineer', Lv4: 'support' }` と、`ojt`／`engineer`／`support` それぞれの `{ step, name, summary, href }`（`menus.ts` の文言と揃える）。Lv3 のカードには「伴走支援（③）と組み合わせることもできます」の一文と `/support/` へのリンク

- [ ] **Step 1:** 見出し・説明で「無料個別相談の事前シート」と位置づける
- [ ] **Step 2:** 結果の `prescription`（learn/deploy/execute）・`CATEGORIES`・1036 行目付近の Lv1〜Lv4 の推奨定義・研修サブカード（TR1・TR2）を削除し、`RECOMMEND` によるおすすめ1枚に置き換える。主ボタンは「この結果を持って無料個別相談へ」（`/consult/`）、補助リンクはおすすめのページ
- [ ] **Step 3:** 結果画面の HTML（139〜151 行目付近の `prescription-main`／`prescription-sub`）と使わなくなった CSS を整理
- [ ] **Step 4:** `npm run build && npm run check` → `diagnose-links` PASS。ブラウザで Lv1〜Lv4 になる回答を1回ずつ選び、カードとリンク先を確かめる
- [ ] **Step 5: Commit** `feat: 事前シートの結果を①②③のおすすめと相談ボタンに作り直す`

---

### Task 8: 公開をやめるページと使わない部品の整理

**Files:**
- Create: `src/components/Redirect.astro`（props `{ to: string }`。`<meta http-equiv="refresh" content="0; url={to}">`、`<link rel="canonical" href={to}>`、`<meta name="robots" content="noindex">`、本文に「移動しました」と `to` へのリンク）
- Modify（中身を Redirect に置き換え）: `src/pages/training/index.astro`（to `/services/engineer/`）、`src/pages/courses/index.astro` と `src/pages/courses/{roadmap,lv1,lv2,lv3,lv4}/index.astro`（to `/`）
- Delete: `src/pages/slide-preview/`、`src/pages/thumbnail-preview/`、`src/pages/og-default-preview.astro`、`src/components/ApproachCategories.astro`、`src/components/ProductMatrix.astro`、`src/components/CourseLandingPage.astro`、`src/components/SlideCard.astro`、`src/components/ThumbnailCard.astro`、`src/data/noteUrls.ts`、`src/data/slides-*.ts`、`src/data/thumbnails.ts`（各ファイルは、消す前に `grep` でほかから使われていないことを確かめる。使われていれば残して報告する）
- Modify: `src/pages/about/index.astro`・`src/pages/privacy/index.astro`・`src/components/ComingSoon.astro`（note・旧メニューへの言及とフォーム直リンクがあれば直す）
- Modify: `astro.config.*`（sitemap から転送ページを除く `filter`）

- [ ] **Step 1:** 上のとおり整理する
- [ ] **Step 2:** `npm run build && npm run check` → `redirects`・`pages-gone`・`no-note`・`no-old-terms`・`internal-links` PASS。`dist/sitemap-0.xml` に `courses`・`training` がないこと
- [ ] **Step 3: Commit** `chore: note講座・旧研修・社内向けプレビューのページを外し、転送ページに置き換える`

---

### Task 9: 申込フォームのスクリプト

**Files:**
- Modify: `scripts/create-contact-form.gs`

- [ ] **Step 1:** 自動返信から `ROADMAP_URL` とロードマップ講座の案内を削除。「AI駆動経営」を「AI経営」に。「AI駆動経営診断は受診しましたか?」を「事前シート（AI経営診断）はご記入済みですか?」に。「関心のある関わり方」の選択肢を「① 社長のためのAI活用OJT」「② 社内AIエンジニア 育成コース」「③ 伴走支援」「まだわからない」に。フォームの説明の「講座 / 研修 / 伴走支援」を同じメニュー名に。「現在のDXLv」の設問はそのまま残す
- [ ] **Step 2:** `npm run check` → `form-script` PASS（本番フォームには反映しない）
- [ ] **Step 3: Commit** `feat: 申込フォームのスクリプトを新構成に合わせる（本番未反映）`

---

### Task 10: 仕上げの確認

- [ ] **Step 1:** `npm run build && npm run check` → `OK: 15 checks`
- [ ] **Step 2:** `npm run dev` を起動し、組み込みブラウザで 1024px とスマホ（375px）を確かめる：トップ、/consult/、/services/ojt/、/services/engineer/、/support/、/diagnose/（結果まで）、/training/（転送）、/courses/lv1/（転送）。各ページで `document.documentElement.scrollWidth <= window.innerWidth` であること
- [ ] **Step 3:** 表示幅をデスクトップに戻す。dev サーバーは起動したままにする
- [ ] **Step 4:** 変更の一覧と、まだ決まっていないこと（設計書 8章）をユーザーに日本語で報告する。push はしない
