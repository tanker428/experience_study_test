# 恐竜博物館 基礎クイズ

福井県立恐竜博物館の学習メモをもとにした、恐竜の分類・時代・大量絶滅を復習するインタラクティブなクイズ（試作）。vrkg 学習コンテンツ向けの「博物館学習」プロトタイプ。

**公開URL**: https://tanker428.github.io/experience_study_test/

## 内容

4つのモード × 全9問：

- **穴埋め** — 文章を思い出す
- **構造を組み立てる** — 系統樹へ配置する
- **恐竜を選ぶ** — 分類を見分ける
- **時代をつなぐ** — 時間軸と大陸図へ配置

## 技術構成

完全にクライアント側で完結する静的SPA。

- Vite + React 19 + TypeScript
- Tailwind CSS v4
- GitHub Actions → GitHub Pages（`main` push で自動デプロイ）

## 開発

```bash
npm install
npm run dev      # 開発サーバー
npm run build    # 本番ビルド（dist/）
npm run preview  # ビルド結果をプレビュー
```

`vite.config.ts` の `base` は GitHub Pages のプロジェクトページ（`/experience_study_test/`）に合わせて設定している。

## 由来

OpenAI Sites スターター（Next.js + Cloudflare Workers）で試作したものを、GitHub Pages で配信するため素の Vite + React 静的SPA に移植した。元プロトタイプの Cloudflare / D1 / Worker 依存はすべて排除している。
