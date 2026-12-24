/**
 * Translate-key pattern: entity configs store a lookup key, not an English literal, so a label
 * lives in one catalog instead of being typed inline wherever it's shown. `$t` below is a
 * stand-in for a real i18n library (e.g. vue-i18n + ICU MessageFormat): swap its body, keep
 * every call site. `` $t`Hello {name}` `` returns a function that takes `{ name }` at render
 * time — the source string itself never changes, only when it gets filled in.
 */

const catalog: Record<string, Record<string, string>> = {
  en: {},
}

let activeLocale = 'en'

export function setLocale(locale: string): void {
  activeLocale = locale
}

export function registerTranslations(locale: string, entries: Record<string, string>): void {
  catalog[locale] = { ...catalog[locale], ...entries }
}

export type Translate = ((values?: Record<string, string | number>) => string) & { source: string }

function interpolate(template: string, values?: Record<string, string | number>): string {
  if (!values) return template
  return template.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match))
}

/** Tag function: `` $t`Add a task` `` registers (if needed) and returns the active-locale string. */
export function $t(strings: TemplateStringsArray): Translate {
  const source = strings.join('')
  const fn = ((values?: Record<string, string | number>) => {
    const template = catalog[activeLocale]?.[source] ?? catalog.en[source] ?? source
    return interpolate(template, values)
  }) as Translate
  fn.source = source
  catalog.en[source] = catalog.en[source] ?? source
  return fn
}
