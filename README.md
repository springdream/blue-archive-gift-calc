# ブルアカ 贈り物仕分け計算機 (Blue Archive Gift Planner)

『ブルーアーカイブ -Blue Archive-』で複数生徒の絆上げをする際に、**「選択した生徒が好む贈り物（キープ／渡す用）」**と**「選択した生徒の誰も好まない贈り物（消費してOK）」**を一目で仕分けられる非公式・非営利の静的Webツールです。

## 主な機能
- **複数生徒の選択＆検索**: 日本語名・ひらがな・カタカナ・英語名でのインクリメンタル検索、学園フィルタ、グループプリセット保存（`localStorage`）に対応。
- **2分割自動仕分け（攻略Wiki順）**:
  - **消費してOK**: 選択した生徒の誰にとっても通常効果（★2: `+20` / ★3: `+120`）の贈り物。テイラーメイドの素材や通常消費に回せます。
  - **キープ・優先して渡す**: 選択した生徒の誰かが「超大好物 / 大好物 / 好物」にしている贈り物。競合時は獲得絆Ptが最も高い生徒を自動ハイライトします。
  - 表示順は [ブルアカ攻略Wiki（贈り物基準 `#c4808b3c`）](https://bluearchive.wikiru.jp/?%E8%B4%88%E3%82%8A%E7%89%A9#c4808b3c) に準拠しています。
- **アイコン一覧 PNG 画像出力**: 「選んだ生徒」「使って良い贈り物」「愛用品に使う贈り物（対象外）」「必要な贈り物」の4セクションをアイコンのみで1枚のPNG画像に書き出し（ダウンロード＆クリップボードコピー対応）。
- **愛用品（Unique Gear）素材の誤消費防止**: T2強化に各4個使う贈り物をバッジ表示＆別枠に分離可能。
- **所持数・絆Pt計算モード**: 所持数を入力すると、消費OKの合計・選択ボックス変換目安・最適生徒への予測獲得絆Ptを自動集計します。

## GitHub Pages での公開手順
1. GitHub 上で空の Public リポジトリを作成します（例: `blue-archive-gift-calc`）。
2. このフォルダから `main` ブランチを push します。
   ```powershell
   git remote add origin https://github.com/<あなたのユーザー名>/<リポジトリ名>.git
   git push -u origin main
   ```
3. リポジトリの **Settings → Pages → Build and deployment** で、Source を **Deploy from a branch**、Branch を **`main`** / **`/ (root)`** に設定して保存します。
4. 1〜2分ほどで `https://<あなたのユーザー名>.github.io/<リポジトリ名>/` が公開されます。

## データの更新方法
- **自動更新（GitHub Actions）**: `.github/workflows/update-data.yml` により、毎週月曜日に最新データ（新生徒・新贈り物）を自動チェックして更新します。GitHub の **Actions** タブから「Run workflow」でいつでも手動更新できます。
- **ローカル手動更新**:
  ```powershell
  python scripts/download_raw.py
  python scripts/build_data.py
  ```

## 権利表記・免責事項
- 本サイトは『ブルーアーカイブ -Blue Archive-』の**非公式・非営利ファンツール**であり、NEXON Games / Yostar とは一切関係ありません。
- 掲載しているゲーム関連情報・画像等の著作権および知的財産権はすべて権利元（© NEXON Games Co., Ltd. & Yostar, Inc.）に帰属します。
- 本リポジトリにはゲーム内画像ファイル自体は含めていません。権利者様からの削除依頼等があった場合は速やかに対応いたします。
- 連絡先: https://x.com/sigfunc8
- データ参照元:
  - [Blue Archive Wiki (Affection)](https://bluearchive.wiki/wiki/Affection)
  - [SchaleDB](https://schaledb.com/)
  - [ブルアカ攻略Wiki（wikiru.jp）](https://bluearchive.wikiru.jp/?%E8%B4%88%E3%82%8A%E7%89%A9#c4808b3c)（表示順）
