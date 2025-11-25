'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';

const tabs = [
  { key: 'input', path: '/input', icon: '📝' },
  { key: 'calendar', path: '/calendar', icon: '📅' },
  { key: 'report', path: '/report', icon: '📊' },
  { key: 'timeline', path: '/timeline', icon: '📈' },
  { key: 'menu', path: '/menu', icon: '⚙️' },
] as const;

export default function BottomTabNavigation() {
  const t = useTranslations('navigation');
  const pathname = usePathname();
  const params = useParams();
  const locale = params.locale as string;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg">
      <div className="flex items-center justify-around h-16 px-2">
        {tabs.map((tab) => {
          const fullPath = `/${locale}${tab.path}`;
          const isActive = pathname === fullPath || pathname.startsWith(fullPath + '/');
          
          return (
            <Link
              key={tab.key}
              href={fullPath}
              className={`relative flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                isActive
                  ? 'text-(--navy-slate)'
                  : 'text-(--silver-gray)'
              }`}
            >
              <span className="text-2xl mb-1">{tab.icon}</span>
              <span className="text-xs font-medium">{t(tab.key)}</span>
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-(--mustard-gold) rounded-t-full" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

