import { defineRouting } from 'next-intl/routing';
import { getRequestConfig } from 'next-intl/server';
import { createNavigation } from 'next-intl/navigation';

// ルーティング設定
export const routing = defineRouting({
  // サポートするロケール
  locales: ['ja', 'en'],

  // デフォルトロケール
  defaultLocale: 'ja',

  // ロケールプレフィックスを常に表示するか
  // false: デフォルトロケール（ja）の場合はプレフィックスなし
  localePrefix: 'as-needed'
});

// リクエスト設定（next-intl用）
export default getRequestConfig(async ({ requestLocale }) => {
  // リクエストからロケールを取得、なければデフォルトロケールを使用
  let locale = await requestLocale;

  // ロケールが無効な場合はデフォルトロケールを使用
  if (!locale || !routing.locales.includes(locale as typeof routing.locales[number])) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`../locales/${locale}.json`)).default
  };
});

// 型安全なナビゲーション
export const { Link, redirect, usePathname, useRouter } =
  createNavigation(routing);

