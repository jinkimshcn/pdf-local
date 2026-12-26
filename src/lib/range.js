export function parsePageRanges(spec, pageCount) {
  if (!Number.isInteger(pageCount) || pageCount < 1) {
    return { ok: false, error: 'invalid-page-count', pages: [] };
  }

  const raw = String(spec ?? '').trim();
  if (!raw) return { ok: false, error: 'empty', pages: [] };

  if (/^all$/i.test(raw)) {
    return { ok: true, pages: Array.from({ length: pageCount }, (_, index) => index + 1) };
  }

  const pages = [];
  const seen = new Set();
  const parts = raw.split(',');

  for (const part of parts) {
    const token = part.trim();
    if (!token) return { ok: false, error: 'empty-token', pages: [] };

    const rangeMatch = token.match(/^(\d+)\s*-\s*(\d+)$/);
    const singleMatch = token.match(/^(\d+)$/);

    if (rangeMatch) {
      let start = Number(rangeMatch[1]);
      let end = Number(rangeMatch[2]);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < 1) {
        return { ok: false, error: 'out-of-range', pages: [] };
      }
      if (start > end) [start, end] = [end, start];
      if (end > pageCount) return { ok: false, error: 'out-of-range', pages: [] };
      for (let page = start; page <= end; page += 1) {
        if (!seen.has(page)) {
          seen.add(page);
          pages.push(page);
        }
      }
      continue;
    }

    if (singleMatch) {
      const page = Number(singleMatch[1]);
      if (!Number.isInteger(page) || page < 1 || page > pageCount) {
        return { ok: false, error: 'out-of-range', pages: [] };
      }
      if (!seen.has(page)) {
        seen.add(page);
        pages.push(page);
      }
      continue;
    }

    return { ok: false, error: 'invalid-token', pages: [] };
  }

  if (!pages.length) return { ok: false, error: 'empty', pages: [] };
  return { ok: true, pages };
}

export function invertPages(selected, pageCount) {
  const keep = new Set(selected);
  const pages = [];
  for (let page = 1; page <= pageCount; page += 1) {
    if (!keep.has(page)) pages.push(page);
  }
  return pages;
}

export function formatPageList(pages) {
  return pages.join(', ');
}
