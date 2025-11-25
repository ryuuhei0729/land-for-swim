# 2025-11 Roadmap（Swim-Lift Tracker）

## プロダクトビジョン
- 水泳選手（高校生以上）が迷わずにウエイト期分けとログ管理を行えるよう、2〜4週サイクルの筋力強化期／筋肥大期をテンプレ化して提示する。
- React Native（クライアント）＋ Next.js（Backend/API）をVercel系スタック上に構築し、MAX重量管理・差分記録・共有までを一気通貫に扱う。

## コア前提
- 認証: Auth.js（メール＋パスワード）。ユーザーデータはメール／パスワード／ユーザーネームのみ。
- DB: Vercel Postgres + Prisma。通知キューや画像ストレージは当面不要。
- オフライン: TanStack Query + (AsyncStorage/SQLite) でキャッシュ。競合はラストライト優先。
- i18n: OS設定追従（日本語 / 英語）。辞書ファイルでコード内管理。
- 単位: kg / lbs を設定で切替（デフォルト kg）。
- 外部連携: 実績保存直後に REST で外部水泳システムへ片方向送信（重量, 回数, セット数, RPE, メモ, 目的）。

## 画面フロー（Bottom Tab）
1. **入力**  
   - アプリ起動直後に「今日の記録」フォーム。直近期間の推奨セットを初期値表示。  
   - 日付切替 → 種目追加（カテゴリグループ：ラテラルプル、ホライゾンタルプル、ラテラルプレス、ホライゾンタルプレス、レッグ、その他）。  
   - セット数はプリセット値を初期表示し ± で調整。各セットで実測重量/回数/RPE/メモを入力。差分をリアルタイム表示。

2. **カレンダー**  
   - 月表示のみ。記録済み日はカラーでハイライト。  
   - 日付タップで詳細モーダル（種目別ログ閲覧・編集、コメントなどは不可）。

3. **レポート**  
   - 種目ごとのタブ + 期間フィルタ（直近期間がデフォルト）。  
   - RM推移の折れ線グラフ上に平均RPEを重ねて描画。  
   - 過去期間はフィルタで遡る。追加指標や目標ラインは未実装。

4. **タイムライン**  
   - 上部タブで「友だちのみ（デフォルト）」/「全体」を切替。  
   - 日単位サマリを自動投稿（サマリ例：期間名／目的／主要種目＋RM）。プレビュー無し。  
   - コメントは閲覧権限に関係なく投稿可（投稿者のみ編集/削除）。通知は将来拡張。

5. **メニュー**  
   - 期間テンプレ（プリセットのみ・編集不可・名前固定・作成順表示）。  
   - MAX管理、種目リスト編集（標準＋ユーザー追加）、友だち管理（検索→申請→承認）、設定（公開範囲、kg/lbs、言語表示、共有デフォルト）、FAQ/問い合わせフォーム（件名＋本文、送信後サンクス画面）。  
   - 問い合わせはサーバー側で私用アドレスへ転送。履歴保存無し。

## 機能要件サマリ
- **期間管理**: 2〜4週の期間作成（開始日・終了日・期間タイプ・名称）。テンプレはアプリ提供のみ、ユーザー編集不可。オンシーズン回避や期間スキップは手動編集で対応。  
- **MAX & %計算**: 種目ごとにMAX記録。推奨セット（例: 90% x3x4）を表示し、入力画面で自動換算＋手動微調整。  
- **セット記録**: 日付→種目→セットの階層。1セットあたりに予定値プレースホルダー、実測重量/回数/RPE/メモを記録。差分を都度表示。  
- **ログ保持**: 無期限。セット・期間・テンプレ・共有設定のCRUD。削除は物理。  
- **共有設定**: 全体公開 or 友だちのみをユーザー設定で一括制御。  
- **友だち機能**: 申請→承認で成立。ブロック/DMなし。  
- **FAQ/Support**: 静的FAQ + 問い合わせフォーム。  
- **バックログ管理**: 本ファイルにて Goals / In Progress / Next / Later を管理。

## データモデル（ドラフト）
- `User`: id, email, password_hash, username, locale, unit(preferred_unit), default_visibility, created_at。  
- `Friendship`: requester_id, addressee_id, status(pending/accepted).  
- `TrainingPeriod`: id, user_id, template_id, name, type(strength/hypertrophy), start_date, end_date, created_at。  
- `PeriodTemplate`: id, name, type, duration_weeks, recommended_sets(json)。**プリセットのみ / 編集不可**。  
- `Exercise`: id, user_id nullable（null=プリセット）, name, category(lateral_pull etc), is_custom。  
- `MaxRecord`: id, user_id, exercise_id, unit, value, recorded_at。  
- `ScheduledSet`: period_id, exercise_id, percent, reps, sets。プリセットを展開した参照用。  
- `Workout(session)`：id, user_id, date, period_id。  
- `SetLog`: workout_id, exercise_id, set_index, planned_weight, actual_weight, planned_reps, actual_reps, rpe, note。  
- `TimelinePost`: id, workout_id, visibility, auto_generated_payload(json), published_at。  
- `Comment`: id, post_id, user_id, body, edited_at。  
- `Inquiry`: id, user_id, subject, body, created_at。  
- `ExternalSyncLog`: id, workout_id or set_log_id, status, synced_at, payload。  

## API / バックエンド
- GraphQL ではなく REST（Next.js Route Handlers or App Router）。  
- 主なエンドポイント案: `/api/auth/*`, `/api/periods`, `/api/workouts`, `/api/set-logs`, `/api/max-records`, `/api/timeline`, `/api/friends`, `/api/inquiry`, `/api/external-sync`.  
- 失敗時はエラーハンドリングを統一（3秒以内レスポンス目標）。  
- Prisma schema は上記データモデルをベースに設計。  
- 外部連携は set log 保存後にサーバー側で即時 POST。リトライは後続タスク。

## クライアント実装メモ
- React Native（Expo想定）で Bottom Tab を構成。入力タブは Stack で日付選択・種目選択・セット記録を遷移。  
- 状態管理: TanStack Query + Zustand など軽量ストア。  
- カレンダー: 月表示（例: `react-native-calendars` or 自作）。  
- グラフ: Victory / Recharts（RN WebView）等で RM + RPE を重ね描画。  
- i18n: `react-i18next` + OS locale hook。辞書を `locales/{en,ja}.json` に配置。  
- オフライン: Query の persist 機能 + AsyncStorage でキャッシュし、オンライン復帰時に自動同期。

## ロードマップ整理
### Goals（今月達成したい）
- MVP仕様確定（本ドキュメント）。  
- Prisma schema / DBマイグレーション初版。  
- 認証 + ユーザー設定（単位/公開範囲）実装。  
- 期間作成〜入力タブの基本フロー（プリセット反映込み）。

### In Progress
- 仕様ドキュメント整備（本ファイル）。  
- 画面ワイヤーフレーム作成。

### Next
- レポートタブ（RM/RPEグラフ）実装。  
- タイムライン自動投稿 + 友だち機能。  
- 外部システムへの REST 連携。  
- FAQ + 問い合わせフォーム。

### Later / Ideas
- 友だち更新・コメント通知（Push）。  
- オンボーディングフロー（MAX登録ガイド等）。  
- 種目別 AI 推奨、期間自動生成。  
- 別システムとの双方向連携。  
- ガーミン等デバイス連携。

---
メモ: 追加要件や決定事項があれば本ファイルに追記。月が変わったら `docs/backlog/YYYY-MM-roadmap.md` を増やし、過去分は履歴として保持する。

