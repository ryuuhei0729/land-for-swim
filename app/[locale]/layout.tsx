import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n.config';
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import BottomTabNavigation from './components/BottomTabNavigation';

// フォント設定
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 静的パラメータ生成
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// レイアウトコンポーネント
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // パラメータ取得→locale判定
  const { locale } = await params;

  // ロケールが無効な場合は404
  if (!routing.locales.includes(locale as typeof routing.locales[number])) {
    notFound();
  }

  // リクエストロケールを設定（サーバーコンポーネント用）
  setRequestLocale(locale);

  // メッセージを取得
  const messages = await getMessages();

  //jsx返却
  return (
    <html lang={locale} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased layout-container`}
      >
        <NextIntlClientProvider messages={messages}>
          {children}
          <BottomTabNavigation />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

