import {cookies} from 'next/headers';
import {getRequestConfig} from 'next-intl/server';

const languages = ['en', 'fr', 'ar'];
 
export default getRequestConfig(async () => {
  const store = await cookies();
  let locale = store.get('locale')?.value || 'en';
  if (!languages.includes(locale))
    locale = 'en'
 
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    timeZone: 'Africa/Casablanca',
  };
});
