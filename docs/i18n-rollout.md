# Internationalisation rollout

## Current implementation
- Arabic, English and Spanish are the only selectable locales.
- The site contains static language-specific routes under `/en/` and `/es/`, plus shared JSON dictionaries under `/lang/`.
- The language switcher should prefer a real translated route. If that route does not exist, it stays on the source route and applies the available dictionary rather than navigating to a 404.
- Text direction is determined from the dominant script in the page content. This prevents an Arabic article from becoming left-to-right merely because a few navigation labels were translated.

## Coverage snapshot at the start of this rollout
- Arabic: 204 HTML pages.
- English: 190 HTML pages; 15 Arabic routes had no English counterpart.
- Spanish: 113 HTML pages; 91 Arabic routes had no Spanish counterpart.
- Shared dictionaries: Arabic 352 keys, English 451 keys, Spanish 352 keys. English contains 99 additional page-specific keys not yet represented in Arabic or Spanish.

These are route/key counts, not a quality certification. A translated route can still contain untranslated paragraphs, dynamically generated strings, or metadata gaps. A dictionary comparison on this branch found no Arabic base keys missing from English or Spanish. Both dictionaries still contain the intentionally blank `mt_note` value; this should be confirmed as intentionally blank or removed. English has 99 extra keys, mostly page-specific title strings, which need a separate Spanish/Arabic metadata review.

## Next language rollout
Candidate locales: French (`fr`), German (`de`), Portuguese (`pt`), Italian (`it`), Turkish (`tr`), Russian (`ru`), Urdu (`ur`), Hindi (`hi`), Indonesian (`id`), Chinese Simplified (`zh-CN`), Japanese (`ja`).

A locale must not appear as fully supported until its interface dictionary, page routes, dynamic strings, metadata, accessibility labels, and RTL/LTR behavior have been reviewed. Urdu needs RTL treatment; the other listed candidates use LTR.

## Audit
Run from the repository root:

```sh
node scripts/audit-i18n.mjs
node scripts/audit-i18n.mjs --strict
```

The report checks static route parity, visible `data-i18n` keys, page title/description keys (`data-title-key` and `data-desc-key`), missing or empty dictionary values, HTML `lang` declarations and locale mismatches, and presence of alternate-language metadata. Extra dictionary keys are reported for review rather than treated as missing translations. It does not automatically translate content, inspect JavaScript-generated strings, verify hreflang URL correctness, or certify translation quality.
