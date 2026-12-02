// The document head for each route: its title, description, canonical URL,
// structured data and robots line. The app shell (App.tsx) applies it on
// every navigation.
import type { TranslationKey } from '../i18n/translations';
import { CURRENT_PRODUCT } from './products';
import { BRAND_SHARE_IMAGE, BRAND_SHARE_IMAGE_ALT, DAILY_SHARE_IMAGE_PATH, isNoindexPath, publicAppTitle, siteSchema, PUBLIC_ORIGIN, isPrivacyCopyKey, metaDescription, premiumSchema, prerenderedAppPage, publicPage, topicFromPath, topicSchema } from './publicMetadata';

type Translate = (key: TranslationKey, vars?: Record<string, string | number>) => string;

const ROUTE_TITLE_KEYS: Record<string, TranslationKey> = {
  '/admin': 'admin.title',
  '/admin/users': 'admin.users',
  '/admin/vouchers': 'admin.vouchers',
  '/admin/emails': 'admin.emails',
  '/admin/questions': 'admin.questions',
  '/admin/triage': 'admin.triage',
  '/admin/quality': 'admin.quality',
  '/admin/paths': 'admin.paths',
  '/admin/flags': 'admin.flags',
  '/admin/settings': 'admin.settings',
  '/admin/logs': 'admin.logs',
  '/admin/merch': 'admin.merch',
  '/': 'title.home',
  '/quiz': 'title.quiz',
  '/learn': 'title.learn',
  '/big-o': 'bigO.title',
  '/learn/big-o': 'bigO.pathTitle',
  '/roadmap': 'title.roadmap',
  '/profile': 'title.profile',
  '/leaderboard': 'title.leaderboard',
  '/cards': 'title.cards',
  '/today': 'title.today',
  '/collection': 'title.collection',
  '/typing': 'title.typing',
  '/settings/github': 'title.github',
  '/shop': 'title.shop',
  '/play': 'title.play',
  '/challenge': 'title.challenge',
  '/privacy': 'title.privacy',
  '/terms': 'title.terms',
  '/premium': 'title.premium',
  '/premium/success': 'title.premiumSuccess',
  '/premium/checkout': 'title.premiumCheckout',
  '/premium/cancel': 'title.premiumCancel',
  '/daily': 'title.daily',
  '/classroom': 'title.classroom',
  '/dev': 'title.dev',
  '/auth/confirmed': 'title.emailConfirmed',
  '/reset-password': 'title.resetPassword',
};

// A learning path's pages, its overview and every module, carry the path's
// name: the manifest title, which the path picker labels in the same words.
const PATH_TITLE_NAMES: readonly (readonly [string, TranslationKey])[] = [
  ['/learn/forward-deployed-engineer/path', 'paths.picker.fdeLabel'],
];

/** A guide address the topic route serves but no guide answers: the route
 * says "not found" in place, so the head keeps it out of search results. A
 * deeper /topics/… path is the not-found page's, which adds its own line. */
const UNKNOWN_TOPIC_PATH = /^\/topics\/[^/]+$/;

/** The path without a trailing slash ("/" stays "/"). React Router renders
 * /quiz/ as /quiz, so the head must read it the same way. */
const trimSlash = (pathname: string) => pathname.replace(/(.)\/$/, '$1');

const codingCanonical = (path: string) => path === '/coding/review' ? '/coding' : path;

export function routeTitle(rawPath: string, t: Translate): string {
  const pathname = trimSlash(rawPath);
  const publicTopic = topicFromPath(pathname);
  if (publicTopic) return `${publicTopic.topic.title} · ${CURRENT_PRODUCT.brand}`;
  if (pathname === '/') return CURRENT_PRODUCT.title;
  if (codingCanonical(pathname) === '/coding') return t('coding.title') + ' · ' + CURRENT_PRODUCT.brand;
  const sectionPage = publicPage(pathname);
  if (sectionPage) return t(sectionPage.titleKey);
  const titleKey = ROUTE_TITLE_KEYS[pathname];
  if (titleKey) return publicAppTitle(pathname, t(titleKey), CURRENT_PRODUCT.brand);
  // A Learn section (/learn/web-developer, …) carries the Learn title.
  if (/^\/learn\/[^/]+\/?$/.test(pathname)) return t('title.learn');
  const path = PATH_TITLE_NAMES.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  if (path) return t('title.path', { name: t(path[1]) });
  if (pathname.startsWith('/play/')) return t('title.playMatch');
  // A dated question names its day, as the page the build writes for it does.
  const daily = /^\/daily\/(\d{4})-(\d{2})-(\d{2})$/.exec(pathname);
  if (daily) return t('title.dailyDated', { date: `${Number(daily[3])} ${SHORT_MONTHS[Number(daily[2]) - 1] ?? ''} ${daily[1]}` });
  if (pathname.startsWith('/daily/')) return t('title.daily');
  // A track page names its track. A task page starts as its track's and takes
  // its own title once the task has loaded (setPageTitle).
  const track = /^\/coding\/([a-z-]+)(?:\/|$)/.exec(pathname)?.[1];
  if (track) {
    const key = `coding.track.${track}`;
    const name = t(key as TranslationKey);
    if (name !== key) return t('title.codingTrack', { name });
  }
  if (pathname.startsWith('/coding/')) return t('title.coding');
  return t('title.notFound');
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

// ── Titles a page learns after it loads ───────────────────────────────────

/** Titles pages have reported for their own path: a coding task's name is
 * not in the shell, so its screen says it once the task is read. Kept so a
 * return to the page has its title at once. */
const pageTitles = new Map<string, string>();

/** A page's own title for `rawPath`, written now if that route is showing. */
export function setPageTitle(rawPath: string, title: string): void {
  const pathname = trimSlash(rawPath);
  if (pageTitles.size > 200) pageTitles.clear();
  pageTitles.set(pathname, title);
  if (headPath !== pathname || typeof document === 'undefined') return;
  // A share page that arrived with its own head keeps that head.
  if (document.querySelector('link[rel="canonical"]')?.getAttribute('href') === PUBLIC_ORIGIN + pathname) return;
  document.title = title;
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
  document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title);
}

// ── Share pages ────────────────────────────────────────────────────────────
//
// The build writes a head of its own for every coding task and every dated
// question of the day (vite.config.ts, #239): the task's title, a line about
// it, its canonical URL. So it does for the Coding home and its track pages
// (C4-4). The app keeps that head when it starts on such a page instead of
// writing the generic "Coding" one over it.

const SHARE_PAGE_PATH = /^\/(?:daily\/\d{4}-\d{2}-\d{2}|coding(?:\/[a-z-]+(?:\/[a-z0-9-]+)?)?)$/;
const SHARED_META = [
  'meta[name="description"]',
  'meta[property="og:title"]',
  'meta[property="og:description"]',
  'meta[property="og:image"]',
  'meta[property="og:image:alt"]',
  'meta[name="twitter:title"]',
  'meta[name="twitter:description"]',
  'meta[name="twitter:image"]',
  'meta[name="twitter:image:alt"]',
] as const;

export interface ShareHead {
  path: string;
  title: string;
  /** The content of each of SHARED_META, in order. */
  content: string[];
  url: string;
}

/** The head this document arrived with, when it is a share page's own: its
 * canonical URL names this path. Null for the plain app shell. Read it before
 * the first route writes a head. */
export function readShareHead(): ShareHead | null {
  if (typeof document === 'undefined') return null;
  const path = trimSlash(window.location.pathname);
  if (!SHARE_PAGE_PATH.test(path)) return null;
  const url = document.querySelector('link[rel="canonical"]')?.getAttribute('href');
  if (url !== PUBLIC_ORIGIN + codingCanonical(path)) return null;
  const content = SHARED_META.map((selector) => document.querySelector(selector)?.getAttribute('content') ?? '');
  return { path, title: document.title, content, url };
}

/** The route whose head was written last: a description that loads later
 * (the privacy policy's) lands only while its route is still showing. */
let headPath: string | null = null;

/**
 * Writes the head for `pathname`. A robots line marked `data-not-found`
 * belongs to the not-found page, which adds it while it shows and removes it
 * when it goes (PublicInfoPages.tsx), so it is left alone here.
 */
export function applyRouteHead(rawPath: string, t: Translate, shareHead: ShareHead | null = null): void {
  const pathname = trimSlash(rawPath);
  headPath = pathname;
  const setMeta = (selector: string, value: string) => {
    document.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', value);
  };
  const setDescription = (value: string) => {
    setMeta('meta[name="description"]', value);
    setMeta('meta[property="og:description"]', value);
    setMeta('meta[name="twitter:description"]', value);
  };
  const clear = () => document
    .querySelectorAll('link[rel="canonical"], link[hreflang], #public-schema, #site-schema, meta[property="og:url"], meta[name="robots"]:not([data-not-found])')
    .forEach((node) => node.remove());

  if (shareHead && shareHead.path === pathname) {
    document.title = shareHead.title;
    SHARED_META.forEach((selector, index) => setMeta(selector, shareHead.content[index]));
    clear();
    const link = document.createElement('link'); link.rel = 'canonical'; link.href = shareHead.url;
    const ogUrl = document.createElement('meta'); ogUrl.setAttribute('property', 'og:url'); ogUrl.content = shareHead.url;
    document.head.append(link, ogUrl);
    return;
  }

  const publicTopic = topicFromPath(pathname);
  document.title = pageTitles.get(pathname) ?? routeTitle(pathname, t);
  // /premium and /premium/cancel carry their own description and canonical,
  // the same ones the build writes into their static HTML, cut the same way.
  const page = publicPage(pathname);
  // F15-11: an app route the build also writes a static page for.
  const appPage = prerenderedAppPage(pathname);
  const privacyCopy = appPage?.descriptionKeys.some(isPrivacyCopyKey) ?? false;
  const description = metaDescription(publicTopic
    ? publicTopic.topic.description
    : page ? t(page.descriptionKey)
    : appPage && !privacyCopy ? appPage.descriptionKeys.map((key) => t(key as TranslationKey)).join(' ')
    : codingCanonical(pathname) === '/coding' ? t('coding.subtitle') : CURRENT_PRODUCT.description);
  const image = pathname === '/daily' ? PUBLIC_ORIGIN + DAILY_SHARE_IMAGE_PATH : BRAND_SHARE_IMAGE;
  const imageAlt = pathname === '/daily' ? document.title : BRAND_SHARE_IMAGE_ALT;
  setDescription(description);
  setMeta('meta[property="og:title"]', document.title);
  setMeta('meta[property="og:image"]', image);
  setMeta('meta[property="og:image:alt"]', imageAlt);
  setMeta('meta[name="twitter:title"]', document.title);
  setMeta('meta[name="twitter:image"]', image);
  setMeta('meta[name="twitter:image:alt"]', imageAlt);
  if (appPage && privacyCopy) {
    // The privacy policy's words ship with the legal pages' chunk, not with
    // the shell (translations.privacy.ts). The page loads them anyway; the
    // description follows once they are here, unless the visitor moved on.
    void import('../i18n/translations.privacy').then(({ privacyEn }) => {
      if (headPath !== appPage.path) return;
      const words = privacyEn as Record<string, string>;
      setDescription(metaDescription(appPage.descriptionKeys.map((key) => (isPrivacyCopyKey(key) ? words[key] ?? '' : t(key))).join(' ')));
    }, () => undefined);
  }
  clear();
  const canonicalPath = (publicTopic || pathname === '/' || codingCanonical(pathname) === '/coding')
    ? codingCanonical(pathname) : page?.path ?? appPage?.path;
  const canonical = canonicalPath ? PUBLIC_ORIGIN + canonicalPath : null;
  // The build writes og:url beside every canonical it writes (vite.config.ts),
  // so the head a page arrived with and the one the app writes agree.
  if (canonical) {
    const link = document.createElement('link'); link.rel = 'canonical'; link.href = canonical;
    const ogUrl = document.createElement('meta'); ogUrl.setAttribute('property', 'og:url'); ogUrl.content = canonical;
    document.head.append(link, ogUrl);
  }
  if (pathname === '/') {
    const schema = document.createElement('script');
    schema.id = 'site-schema';
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify(siteSchema(CURRENT_PRODUCT.brand));
    document.head.append(schema);
  } else if (publicTopic && canonical) {
    const schema = document.createElement('script'); schema.id = 'public-schema'; schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify(topicSchema(document.title, description, canonical)); document.head.append(schema);
  } else if (page?.schema === 'premium' && canonical) {
    const schema = document.createElement('script'); schema.id = 'public-schema'; schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify(premiumSchema(document.title, description, canonical)); document.head.append(schema);
  } else if (UNKNOWN_TOPIC_PATH.test(pathname) || isNoindexPath(pathname)) {
    const robots = document.createElement('meta'); robots.name = 'robots'; robots.content = 'noindex'; document.head.append(robots);
  }
}
