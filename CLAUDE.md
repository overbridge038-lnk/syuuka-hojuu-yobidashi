# 部品供給 呼び出し（syuuka-hojuu-yobidashi）

集荷の人が部品のボタンを押す → リフトマンの端末が音と点滅（あんどん）で知らせる → 「行きます」→「届けた」で終わり、のツール。
五和の現場タブレット（Android＋Chrome）で使う。

- 公開ページ：https://overbridge038-lnk.github.io/syuuka-hojuu-yobidashi/
- リポジトリ：https://github.com/overbridge038-lnk/syuuka-hojuu-yobidashi （Public・GitHub Pages：main / root）
- 表紙（五和業務ツール／ITSUWA OPS HUB）：https://overbridge038-lnk.github.io/gyomu-network/

## ファイル
- `index.html`：ツール本体（1ファイル。CSS・JS・スタート画面の画像はすべてこの中）
- `Code.gs`：**リポジトリに入れない**。Apps Script 側にだけ置く（手元の控えはユーザーが持つ）

## 決まりごと（必ず守る）
- **Public リポジトリ**：Apps Script の URL・合言葉・スプレッドシートID・品番マスタの実物（背番一覧.xlsx）・客先名は入れない。URL と合言葉は各端末の ⚙（localStorage）にだけ保存する。
- 1ファイルの HTML、外部ライブラリ・CDN・外部通信なし（オフラインでも開ける）。
- 直したら、見出しの `ver`（`<small>ver …</small>`）・`const VER`・先頭コメントの ver を今日の日付にそろえて上げる（例：2026-12-08k → 次は 2026-12-09a）。
- 「仕組み」ではなく、ひらがなの「しくみ」。
- 文字は `word-break:auto-phrase`（1〜2文字だけ次の行に送られる改行にしない）。
- 4言語：日本語（ja）・インドネシア語（id）・タガログ語（tl）・英語（en）。画面の文言は `const L={…}` に足す。⚙ の中は日本語のまま。
- TPS の考え方：あんどん（呼び出し中＝黄、運搬中＝緑、待ちが長いと黄→赤）、ポカヨケ（二重呼び出し防止、取消は呼んだ端末だけ、届けたは「行きます」を押した人だけ、一覧の置きかえは件数を見せて確認）。デザインより「ひと目で異常が分かる」を優先する。
- 数量：パレット（unit:'p'、n=1 か 2。基本は1枚、「2枚」を選べる。呼んだら1枚に戻す。2枚は橙で目立たせる）か箱（unit:'b'、n=箱数・整数）。
- 「行きます」は長押し（0.4秒）で決定（通りがかりの誤タップ防止）。
- 動きは CSS の transform／opacity 中心。`prefers-reduced-motion` では止める（あんどんの点滅だけは止めない）。
- **localStorage のキー名は変えない**：`hojuYobiCfg` `hojuYobiMaster` `hojuYobiJobs` `hojuYobiOutbox` `hojuYobiTestJobs` `hojuYobiMasterU` `hojuYobiMasterOut`
- PR は頼まれたときだけ。

## しくみ
- 役わり：集荷（pick）／リフトマン（lift：あんどんとサイレンはこの端末だけ）／事務所（office：今日の記録・CSV・背番一覧のExcel出力）。
- 同期：端末に保存 → 送信待ち（outbox）→ Apps Script に POST（text/plain の JSON）。3／5／10秒ごとに `?action=list` を読み直す。`u`（更新時刻）が新しいほうが勝つ。
- 背番一覧：どの端末でも Excel／CSV を読み込める（⚙ のファイル選択か、画面へのドラッグ＆ドロップ）。読み込むと `action:'master'` で GAS に送り、ほかの端末は list の `mu` が新しくなったら `?action=master` で取り直す。
- 背番一覧の読み込み：見出し行の「協豊背番号」を探す（なければ F列）。品番・収容数・置き場/棚番・納入先/受入・工法の列も見出しで探す。同じ背番は1つにまとめる。Excel のふりがな（rPh）は読まない。
- 背番一覧の出力：列は「協豊背番号・品番・工法・置き場・収容数・納入先」。この見出しのまま直して戻せる（無圧縮 zip で xlsx を自前で作っている）。
- 資材と「呼ぶだけ」：空パレット・TP331空箱・TP332空箱・呼ぶだけ を、塗装・脱脂の列の一番上に紫のボタンで出す（ツールに組み込み。背番一覧には入れない。Excel の同じ名前の行は読み込みで飛ばす）。数は選ばない（n=1）。hin は「空パレット（塗装）」「呼び出しのみ（脱脂）」のような日本語で持ち、画面は4言語で出す。
- ボタンの並び：塗装＝左、脱脂＝右、工法が空＝下の「その他」。それぞれ背番のアルファベット順。工法の表示は日本語のとき漢字、ほかの言葉では TOSOU／DASSHI。
- テストモード（⚙ で切りかえ、はじめはオン）：この端末だけ・Wi-Fi 不要。上の「テスト：集荷／リフトマン／事務所」で役わりを切りかえ、2タブで2台のふりができる。

## スタート画面（`#earth-start-overlay`）
- 「画面をタッチして開始」：タップ／クリック／Enter／Space で `unlockAudio()`（音の準備）・`keepAwake()`（画面を消さない）・`checkAndon()` → `.out` でフェードアウト → `.hide`。ブラウザは人が一度さわるまで音を出せないため必須。
- 画像はユーザーが Gemini で作った画像を3枚に切り分けて base64 で埋め込み：空（`.es-sky` JPEG）・地球（`.es-earth` WebP 透過）・地平線（`.es-hor` WebP 透過）。
- 舞台 `.es-stage` は元画像と同じ 1344:756 の比率で画面いっぱい（下そろえ）。地球は `left:27.604%; top:56.349%; width:43.155%`、地平線は `top:85.317%`。
- 地平線と空は動かない。地球が 2.8秒で下から昇る。
- 地球が昇るころ、三か国（インドネシア・フィリピン・日本）の国旗の惑星が画面の外から彗星のように飛んできて（1つ1.1秒）、地球の正面のアメリカ大陸（`.es-jp`：left 42%／top 74%）に吸い込まれて光る。そのあと文言（`.es-ui`）が浮き出る（約3.75秒から）。「動きを減らす」では国旗を出さない。

## Apps Script（Code.gs ver 2026-12-08c）
- スクリプト プロパティ：`KEY`（合言葉）、`SHEET_ID`（書き込み先スプレッドシートのID）、`MASTER_U`（背番一覧の更新時刻。自動）
- シート「呼び出し」：`id, hin, pn, loc, n, unit, tab, st, tp, tg, td, lift, u, 日付, 呼んだ時刻, 受けるまで(分), 届くまで(分)`
- シート「背番一覧」：`協豊背番号, 品番, 工法, 置き場, 収容数, 納入先`
- `GET ?action=list&key=…` → `{ok, now, mu, jobs}`（今日の分と、呼び出し中・運搬中のまま）
- `GET ?action=master&key=…` → `{ok, u, parts}`
- `POST {key, action:'upsert', jobs}` → `{ok, now, rejected}`（古い更新、同時の「行きます」の後から押した人、終わったものを戻す更新ははじく）
- `POST {key, action:'master', u, parts}` → 背番一覧を全部入れかえ
- 合言葉ちがいは `{ok:false, error:'key'}`。Code.gs を直したら「デプロイを管理 → 新バージョン」で出し直す（URLは変わらない）。

## 確かめ方
- Playwright（Chromium）で、`page.route('https://script.google.com/**')` に見せかけの GAS を置いて2台分を動かす：呼ぶ → あんどん → 行きます → 届けた、二重呼び出し、背番一覧の共有、Excel 出力 → 1行足してドロップ → 全端末に反映。
- 画面の幅：1280×800、800×1280、400×800、1920×800 で横にはみ出さないこと。
