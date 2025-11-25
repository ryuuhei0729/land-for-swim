import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n.config';

export default createMiddleware(routing);

export const config = {
  // マッチするパスを指定（静的ファイルやAPIルートを除外）
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};

