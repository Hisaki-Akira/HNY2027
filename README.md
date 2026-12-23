# HappyNewYear 2027

```bash
npm ci
npm run dev      # Firebase 未設定ならデモモード
npm run build    # dist/ を出力
```

## Firebase の接続
1. `.env.example` を `.env.local` にコピーし、2026年版と同じ値を入れる（値は変更しない）。
2. Authentication で「匿名」ログインを有効にする。
3. `firestore.rules` の `resolutions2027` ブロックを既存ルールに追記して公開する。
4. 公開ドメインを Authentication の承認済みドメインに確認する。

コレクションは新規の `resolutions2027` を使います（2026年版のデータには触れません）。

## GitHub Pages
Settings → Pages → Source を「GitHub Actions」にし、Settings → Variables に `VITE_FIREBASE_*` を登録して main へ push。

## デモ
- Firebase 未設定、または URL に `?demo` を付けると右下に操作が出ます。
- 「年越しを試す」は5秒後に演出を開始し、おみくじは本番と別の保存先を使います。
- Firebase 設定済みの `?demo` では、投稿は本番の Firestore に保存されます。

## 制限事項
- 投稿上限はルールで「匿名ユーザーごとに2件」を強制します。ブラウザのデータを消すと別ユーザーになるため、荒らし対策には App Check の追加を推奨します。
- おみくじは端末の localStorage に保存します。データを消すと引き直せます。
- 投稿の削除は Firebase コンソールから行います。
