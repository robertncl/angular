/**
 * Shared Intl formatters. Constructing one loads locale data and costs far
 * more than formatting with it, and templates format every row of a list on
 * each render, so each locale + options pair is built once and kept.
 */
const cache = new Map<string, unknown>();

function cached<T>(key: string, create: () => T): T {
  let formatter = cache.get(key) as T | undefined;
  if (formatter === undefined) {
    formatter = create();
    cache.set(key, formatter);
  }
  return formatter;
}

export function numberFormat(locale: string, options: Intl.NumberFormatOptions = {}): Intl.NumberFormat {
  return cached(`n|${locale}|${JSON.stringify(options)}`, () => new Intl.NumberFormat(locale, options));
}

/**
 * Throws on an unknown `timeZone`, as Intl does. Without one, the formatter
 * uses the device's zone, which is fixed at construction: the key includes the
 * current offset so a phone that changes zone while the app is open gets a
 * new formatter.
 */
export function dateFormat(locale: string, options: Intl.DateTimeFormatOptions = {}): Intl.DateTimeFormat {
  const zone = options.timeZone ? '' : new Date().getTimezoneOffset();
  return cached(`d|${locale}|${zone}|${JSON.stringify(options)}`, () => new Intl.DateTimeFormat(locale, options));
}

export function relativeTimeFormat(locale: string): Intl.RelativeTimeFormat {
  return cached(`r|${locale}`, () => new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }));
}

export function collator(locale: string): Intl.Collator {
  return cached(`c|${locale}`, () => new Intl.Collator(locale));
}
