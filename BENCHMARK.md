# PDF Local benchmark

Comparison of the live PDF Local first screen against popular free merge/split tools. Patterns only: competitor copy, code, images, icons, logos, and brand names stay out of the product UI.

Date: 2026-12-29  
Live site: https://jinkimshcn.github.io/pdf-local/  
Viewports checked: desktop 1280×800 and mobile 390×844

## Competitors

| Tool | URL | Why it is in the set |
| --- | --- | --- |
| iLovePDF Merge / Split | https://www.ilovepdf.com/merge_pdf · https://www.ilovepdf.com/split_pdf | High-traffic dedicated merge and split pages; sparse first step |
| Smallpdf Merge / Split | https://smallpdf.com/merge-pdf · https://smallpdf.com/split-pdf | Well-known polished drop zone and trust bullets |
| PDF24 Merge | https://tools.pdf24.org/en/merge-pdf | Free, no-account positioning; trust chips next to the action |
| Adobe Acrobat online Merge | https://www.adobe.com/acrobat/online/merge-pdf.html | Default “merge PDF” result for many searchers; one select-files action |
| Sejda Merge | https://www.sejda.com/merge-pdf | Clear headline, one upload action, privacy line under the button |

## First-screen comparison

| Check | Competitors (shared pattern) | PDF Local before | Gap |
| --- | --- | --- | --- |
| First-screen message | Task headline plus one subhead that names the job in about three seconds | `h1` repeats the product name; the job list sits in a muted tagline; the privacy line is repeated in the header, hero, and drop hint | Weak 3-second promise; brand is louder than the benefit |
| First action | One large select/drop control above the fold on desktop and mobile | Drop zone exists, but Choose files is a small secondary control; Merge stays visible while the list is empty | First action is slower to spot |
| Example / try path | Usually none; visitors must bring a file | “Load sample PDF” fills the list and stops | No instant result for a first-time visitor |
| Trust signals | Privacy or free/no-limit chips sit next to the action; signup is optional or absent | Strong local-only claim, but it is repeated and the English privacy sentence appears on the Korean hero | Trust is present, placement is noisy |
| Result presentation | After processing, a dedicated download state | Success is a one-line status under the merge button | Result is easy to miss |
| Mobile 390×844 | Headline, then the primary action, still on the first screen | Header stacks, five full-width tabs, then the panel; Choose files sits at or below the fold | First action is not on the first screen |
| Visual polish | Generous drop-zone padding, one primary button, short empty state | Dark utility chrome, muted primary, empty line of text, mobile file actions stretch full width | Looks like a prototype next to the category leaders |

## What competitors do well (structure only)

- One job in the headline, one sentence under it, then the file action.
- The drop zone is the visual center, with a single high-contrast primary control.
- Trust is a short line or chip row beside the action, not a second essay.
- Mobile keeps the same order: promise, then action, with large tap targets.
- After a job finishes, the download state is a distinct block.

## What we lack

- A benefit headline instead of a repeated product name.
- A primary action that is obvious before any scrolling, especially on a 390px phone.
- An example control that produces a real merged file, not only sample rows.
- A result card with filename, page count, size, and download again.
- Compact mobile header and tabs so the drop zone stays above the fold.
- Empty and error states that look designed rather than leftover helper text.

## What we changed

- Benefit headline and shorter subhead in KR and EN; product name stays in the header.
- Privacy claim kept, but shown once in the header badge and once as a compact hero line.
- Trust chips for no upload, no account, and unlimited local use.
- Larger drop zone; Choose files is the primary control; the whole zone opens the picker.
- **Try an example** on the first screen runs the current tool and downloads a real result.
- Result card after a successful job, with download again.
- Empty merge action stays disabled until two files are present.
- Mobile: compact header, horizontally scrollable tabs, drop zone and example button on the first screen, file-row actions no longer stretch full width.
- Empty and error states use clearer panels.

Guardrails kept: browser-local processing, CSP `connect-src 'none'`, no trackers/cookies/CDN fonts, existing Gumroad CTA count and UTM mapping, language behavior, sister links, canonical/robots/sitemap/GSC meta.
