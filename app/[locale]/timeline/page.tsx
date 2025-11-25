import { getTranslations } from 'next-intl/server';

export default async function TimelinePage() {
  const t = await getTranslations('navigation');

  return (
    <div className="flex flex-col min-h-screen pb-20">
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <h1 className="text-2xl font-semibold text-(--navy-slate)">
          {t('timeline')}
        </h1>
      </header>
      <main className="flex-1 p-4">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <p className="text-(--silver-gray)">
            タイムライン画面（仮コンポーネント）
          </p>
        </div>
      </main>
    </div>
  );
}

