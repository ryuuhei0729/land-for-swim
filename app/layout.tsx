// ルートレイアウト（Next.js App Routerの要件）
// 実際のレイアウトは app/[locale]/layout.tsx で定義
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
