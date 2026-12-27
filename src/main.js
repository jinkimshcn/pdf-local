import { STRINGS, TABS, detectInitialLang, detectInitialTab } from './i18n.js';
import { freelanceStarterUrl } from './starter-links.js';
import { parsePageRanges } from './lib/range.js';
import {
  cleanPdf,
  createSamplePdf,
  deletePages,
  detectImageKind,
  extractPages,
  imagesToPdf,
  inspectPdf,
  mergePdfs,
  organizePdf,
  splitEveryPage
} from './lib/pdf-ops.js';
import { zipStore } from './lib/zip.js';
import { rasterizeToPng, renderThumbnails } from './lib/thumbs.js';

const MAX_BYTES = 80 * 1024 * 1024;

const SAMPLE_PNG = Uint8Array.from(
  atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='),
  (char) => char.charCodeAt(0)
);

const state = {
  lang: 'ko',
  tab: 'merge',
  merge: [],
  split: { name: '', bytes: null, pageCount: 0, selected: new Set(), thumbs: [] },
  organize: { name: '', bytes: null, pages: [], thumbs: [] },
  images: [],
  clean: { name: '', bytes: null, metadata: null },
  lastStatus: null
};

const $ = (id) => document.getElementById(id);

function t(key) {
  return STRINGS[state.lang][key] || key;
}

function setMeta(name, content, attr = 'name') {
  const node = document.querySelector(`meta[${attr}="${name}"]`);
  if (node) node.setAttribute('content', content);
}

function updateOutboundLinks() {
  document.querySelectorAll('a[data-gumroad="footer"]').forEach((node) => {
    node.setAttribute('href', freelanceStarterUrl(state.lang, 'footer_cta'));
  });
  document.querySelectorAll('a[data-gumroad="result"]').forEach((node) => {
    node.setAttribute('href', freelanceStarterUrl(state.lang, 'result_cta'));
  });
}

function announce(kind, message) {
  const polite = $('live-polite');
  const alert = $('live-alert');
  if (!polite || !alert) return;
  polite.textContent = '';
  alert.textContent = '';
  if (!message) return;
  if (kind === 'error') alert.textContent = message;
  else polite.textContent = message;
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function applyI18n() {
  const dict = STRINGS[state.lang];
  document.documentElement.lang = dict.htmlLang;
  document.title = dict.title;
  setMeta('description', dict.description);
  setMeta('og:title', dict.title, 'property');
  setMeta('og:description', dict.description, 'property');
  updateOutboundLinks();

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (dict[key]) node.textContent = dict[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
    const key = node.getAttribute('data-i18n-placeholder');
    if (dict[key]) node.setAttribute('placeholder', dict[key]);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((node) => {
    const key = node.getAttribute('data-i18n-aria');
    if (dict[key]) node.setAttribute('aria-label', dict[key]);
  });
  document.querySelectorAll('a[data-i18n="footerLicenses"]').forEach((node) => {
    node.setAttribute('href', `${import.meta.env.BASE_URL}third-party-licenses/?lang=${state.lang}`);
  });

  const ko = state.lang === 'ko';
  $('guide-ko').classList.toggle('hidden', !ko);
  $('guide-en').classList.toggle('hidden', ko);
  $('faq-ko').classList.toggle('hidden', !ko);
  $('faq-en').classList.toggle('hidden', ko);
  $('seo-guides-ko').classList.toggle('hidden', !ko);
  $('seo-guides-en').classList.toggle('hidden', ko);
  $('workflow-ko').classList.toggle('hidden', !ko);
  $('workflow-en').classList.toggle('hidden', ko);
  $('local-why-ko').classList.toggle('hidden', !ko);
  $('local-why-en').classList.toggle('hidden', ko);
  $('site-index-ko').classList.toggle('hidden', !ko);
  $('site-index-en').classList.toggle('hidden', ko);

  renderMergeList();
  renderSplitPages();
  renderOrganizePages();
  renderImageList();
  renderMetadata();
  refreshStatusCopy();
}

function persistUrl() {
  const url = new URL(window.location.href);
  url.searchParams.set('lang', state.lang);
  url.searchParams.set('tab', state.tab);
  history.replaceState({}, '', url);
}

function setTab(tab) {
  state.tab = TABS.includes(tab) ? tab : 'merge';
  TABS.forEach((name) => {
    const selected = name === state.tab;
    $(`tab-${name}`).setAttribute('aria-selected', selected ? 'true' : 'false');
    $(`panel-${name}`).classList.toggle('active', selected);
  });
  persistUrl();
}

function jumpToTool(tab) {
  setTab(tab);
  $('tool').scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  $('tool').focus({ preventScroll: true });
}

function statusKeyFromMessage(message) {
  if (!message) return '';
  for (const dict of Object.values(STRINGS)) {
    for (const [key, value] of Object.entries(dict)) {
      if (value === message) return key;
    }
  }
  return '';
}

function showStatus(prefix, kind, message) {
  const error = $(`${prefix}-error`);
  const ok = $(`${prefix}-ok`);
  const next = $(`${prefix}-next`);
  const starter = $('result-starter');
  error.classList.add('hidden');
  ok.classList.add('hidden');
  if (next) next.classList.add('hidden');
  if (starter && kind !== 'ok') starter.classList.add('hidden');
  if (!message) {
    announce(kind, '');
    if (state.lastStatus && state.lastStatus.prefix === prefix) state.lastStatus = null;
    return;
  }
  const node = kind === 'ok' ? ok : error;
  node.textContent = message;
  node.classList.remove('hidden');
  announce(kind === 'ok' ? 'ok' : 'error', message);
  state.lastStatus = { prefix, kind, key: statusKeyFromMessage(message) };
  if (kind === 'ok' && message === t('done')) {
    if (next) next.classList.remove('hidden');
    if (starter) starter.classList.remove('hidden');
  }
}

function refreshStatusCopy() {
  const last = state.lastStatus;
  if (!last || !last.key) return;
  const node = $(`${last.prefix}-${last.kind === 'ok' ? 'ok' : 'error'}`);
  if (!node || node.classList.contains('hidden')) return;
  const message = t(last.key);
  node.textContent = message;
  announce(last.kind === 'ok' ? 'ok' : 'error', message);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadPdf(bytes, filename) {
  downloadBlob(new Blob([bytes], { type: 'application/pdf' }), filename);
}

async function readFileBytes(file) {
  if (file.size > MAX_BYTES) throw new Error(t('fileTooLarge'));
  return new Uint8Array(await file.arrayBuffer());
}

function bindDropzone(zone, input, onFiles) {
  zone.addEventListener('dragover', (event) => {
    event.preventDefault();
    zone.classList.add('drag');
  });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
  zone.addEventListener('drop', async (event) => {
    event.preventDefault();
    zone.classList.remove('drag');
    const files = [...(event.dataTransfer.files || [])];
    if (files.length) await onFiles(files);
  });
  input.addEventListener('change', async () => {
    const files = [...(input.files || [])];
    input.value = '';
    if (files.length) await onFiles(files);
  });
}

function moveItem(list, index, delta) {
  const next = index + delta;
  if (next < 0 || next >= list.length) return;
  const copy = list.slice();
  const [item] = copy.splice(index, 1);
  copy.splice(next, 0, item);
  return copy;
}

function renderMergeList() {
  const list = $('merge-list');
  const empty = $('merge-empty');
  list.innerHTML = '';
  empty.classList.toggle('hidden', state.merge.length > 0);
  state.merge.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'file-row';
    row.innerHTML = `
      <div>
        <div class="file-name"></div>
        <div class="file-meta"></div>
      </div>
      <div class="row"></div>
    `;
    row.querySelector('.file-name').textContent = item.name;
    row.querySelector('.file-meta').textContent = `${item.pageCount} ${item.pageCount === 1 ? t('page') : t('pages')}`;
    const actions = row.querySelector('.row');
    actions.append(
      actionButton(t('moveUp'), () => {
        const next = moveItem(state.merge, index, -1);
        if (next) {
          state.merge = next;
          renderMergeList();
        }
      }),
      actionButton(t('moveDown'), () => {
        const next = moveItem(state.merge, index, 1);
        if (next) {
          state.merge = next;
          renderMergeList();
        }
      }),
      actionButton(t('remove'), () => {
        state.merge.splice(index, 1);
        renderMergeList();
      })
    );
    list.append(row);
  });
}

function cloneCanvas(source) {
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  canvas.getContext('2d').drawImage(source, 0, 0);
  return canvas;
}

function actionButton(label, onClick) {
  const button = document.createElement('button');
  button.className = 'btn';
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

async function addMergeFiles(files) {
  showStatus('merge', 'error', '');
  try {
    for (const file of files) {
      const bytes = await readFileBytes(file);
      const info = await inspectPdf(bytes);
      state.merge.push({ name: file.name, bytes, pageCount: info.pageCount });
    }
    renderMergeList();
  } catch (error) {
    showStatus('merge', 'error', error.message === t('fileTooLarge') ? error.message : t('pdfError'));
  }
}

async function loadSampleInto(target) {
  const bytes = await createSamplePdf();
  if (target === 'merge') {
    const first = await createSamplePdf(['Sample A page 1', 'Sample A page 2']);
    const second = await createSamplePdf(['Sample B page 1']);
    const infoA = await inspectPdf(first);
    const infoB = await inspectPdf(second);
    state.merge = [
      { name: 'sample-a.pdf', bytes: first, pageCount: infoA.pageCount },
      { name: 'sample-b.pdf', bytes: second, pageCount: infoB.pageCount }
    ];
    renderMergeList();
    return;
  }
  await loadPdfTarget(target, 'sample.pdf', bytes);
}

async function loadPdfTarget(target, name, bytes) {
  const info = await inspectPdf(bytes);
  const thumbs = await renderThumbnails(bytes);
  if (target === 'split') {
    state.split = {
      name,
      bytes,
      pageCount: info.pageCount,
      selected: new Set(),
      thumbs
    };
    renderSplitPages();
  } else if (target === 'organize') {
    state.organize = {
      name,
      bytes,
      pages: info.pages.map((page) => ({ index: page.index, rotation: page.rotation })),
      thumbs
    };
    renderOrganizePages();
  } else if (target === 'clean') {
    state.clean = { name, bytes, metadata: info.metadata };
    renderMetadata();
  }
}

function selectedSplitPages() {
  const typed = $('split-range').value.trim();
  if (typed) {
    const parsed = parsePageRanges(typed, state.split.pageCount);
    if (!parsed.ok) throw new Error(t('badRange'));
    return parsed.pages;
  }
  const pages = [...state.split.selected].sort((a, b) => a - b);
  if (!pages.length) throw new Error(t('badRange'));
  return pages;
}

function renderSplitPages() {
  const grid = $('split-pages');
  const empty = $('split-empty');
  grid.innerHTML = '';
  empty.classList.toggle('hidden', Boolean(state.split.bytes));
  if (!state.split.bytes) return;
  for (let page = 1; page <= state.split.pageCount; page += 1) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `page-card${state.split.selected.has(page) ? ' selected' : ''}`;
    card.setAttribute('aria-pressed', state.split.selected.has(page) ? 'true' : 'false');
    const thumb = state.split.thumbs[page - 1];
    if (thumb) card.append(cloneCanvas(thumb));
    else {
      const fallback = document.createElement('div');
      fallback.className = 'thumb-fallback';
      fallback.textContent = String(page);
      card.append(fallback);
    }
    const label = document.createElement('div');
    label.className = 'page-label';
    label.textContent = `${t('page')} ${page}${state.split.selected.has(page) ? ` · ${t('selected')}` : ''}`;
    card.append(label);
    card.addEventListener('click', () => {
      if (state.split.selected.has(page)) state.split.selected.delete(page);
      else state.split.selected.add(page);
      $('split-range').value = [...state.split.selected].sort((a, b) => a - b).join(', ');
      renderSplitPages();
    });
    grid.append(card);
  }
}

function renderOrganizePages() {
  const grid = $('organize-pages');
  const empty = $('organize-empty');
  grid.innerHTML = '';
  empty.classList.toggle('hidden', Boolean(state.organize.bytes));
  if (!state.organize.bytes) return;
  state.organize.pages.forEach((page, position) => {
    const card = document.createElement('div');
    card.className = 'page-card';
    const thumb = state.organize.thumbs[page.index];
    if (thumb) {
      const clone = cloneCanvas(thumb);
      clone.style.transform = `rotate(${page.rotation}deg)`;
      card.append(clone);
    } else {
      const fallback = document.createElement('div');
      fallback.className = 'thumb-fallback';
      fallback.textContent = String(page.index + 1);
      card.append(fallback);
    }
    const label = document.createElement('div');
    label.className = 'page-label';
    label.textContent = `${t('page')} ${page.index + 1} · ${page.rotation}°`;
    card.append(label);
    const actions = document.createElement('div');
    actions.className = 'page-actions';
    actions.append(
      actionButton(t('moveUp'), () => {
        const next = moveItem(state.organize.pages, position, -1);
        if (next) {
          state.organize.pages = next;
          renderOrganizePages();
        }
      }),
      actionButton(t('moveDown'), () => {
        const next = moveItem(state.organize.pages, position, 1);
        if (next) {
          state.organize.pages = next;
          renderOrganizePages();
        }
      }),
      actionButton(t('rotateLeft'), () => rotateOrganizePage(position, -90)),
      actionButton(t('rotateRight'), () => rotateOrganizePage(position, 90)),
      actionButton(t('rotate180'), () => rotateOrganizePage(position, 180))
    );
    card.append(actions);
    grid.append(card);
  });
}

function rotateOrganizePage(position, delta) {
  const page = state.organize.pages[position];
  page.rotation = ((page.rotation + delta) % 360 + 360) % 360;
  renderOrganizePages();
}

function rotateAll(delta) {
  if (!state.organize.bytes) {
    showStatus('organize', 'error', t('needPdf'));
    return;
  }
  state.organize.pages.forEach((page) => {
    page.rotation = ((page.rotation + delta) % 360 + 360) % 360;
  });
  renderOrganizePages();
}

function renderImageList() {
  const list = $('img-list');
  const empty = $('img-empty');
  list.innerHTML = '';
  empty.classList.toggle('hidden', state.images.length > 0);
  state.images.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'file-row';
    row.innerHTML = `
      <div>
        <div class="file-name"></div>
        <div class="file-meta"></div>
      </div>
      <div class="row"></div>
    `;
    row.querySelector('.file-name').textContent = item.name;
    row.querySelector('.file-meta').textContent = item.kind.toUpperCase();
    const actions = row.querySelector('.row');
    actions.append(
      actionButton(t('moveUp'), () => {
        const next = moveItem(state.images, index, -1);
        if (next) {
          state.images = next;
          renderImageList();
        }
      }),
      actionButton(t('moveDown'), () => {
        const next = moveItem(state.images, index, 1);
        if (next) {
          state.images = next;
          renderImageList();
        }
      }),
      actionButton(t('remove'), () => {
        state.images.splice(index, 1);
        renderImageList();
      })
    );
    list.append(row);
  });
}

async function addImageFiles(files) {
  showStatus('img', 'error', '');
  try {
    for (const file of files) {
      const bytes = await readFileBytes(file);
      const kind = detectImageKind(bytes, file.type);
      if (!kind) throw new Error(t('imageError'));
      state.images.push({ name: file.name, bytes, mime: file.type, kind });
    }
    renderImageList();
  } catch (error) {
    showStatus('img', 'error', error.message === t('fileTooLarge') ? error.message : t('imageError'));
  }
}

function renderMetadata() {
  const body = $('clean-meta').querySelector('tbody');
  body.innerHTML = '';
  const metadata = state.clean.metadata;
  if (!metadata) return;
  Object.entries(metadata).forEach(([key, value]) => {
    const row = document.createElement('tr');
    const th = document.createElement('th');
    const td = document.createElement('td');
    th.textContent = key;
    td.textContent = value || '—';
    row.append(th, td);
    body.append(row);
  });
}

async function prepareImagesForPdf() {
  const prepared = [];
  for (const image of state.images) {
    if (image.kind === 'webp') {
      prepared.push({
        bytes: await rasterizeToPng(image.bytes, image.mime || 'image/webp'),
        kind: 'png'
      });
    } else {
      prepared.push({ bytes: image.bytes, kind: image.kind, mime: image.mime });
    }
  }
  return prepared;
}

function bindUi() {
  $('lang-toggle').addEventListener('click', () => {
    state.lang = state.lang === 'ko' ? 'en' : 'ko';
    localStorage.setItem('pdf-local-lang', state.lang);
    persistUrl();
    applyI18n();
  });

  TABS.forEach((tab) => {
    $(`tab-${tab}`).addEventListener('click', () => setTab(tab));
  });

  document.querySelectorAll('[data-jump-tab]').forEach((button) => {
    button.addEventListener('click', () => jumpToTool(button.getAttribute('data-jump-tab')));
  });

  bindDropzone($('merge-drop'), $('merge-input'), addMergeFiles);
  bindDropzone($('split-drop'), $('split-input'), async (files) => {
    showStatus('split', 'error', '');
    try {
      const bytes = await readFileBytes(files[0]);
      await loadPdfTarget('split', files[0].name, bytes);
    } catch (error) {
      showStatus('split', 'error', error.message === t('fileTooLarge') ? error.message : t('pdfError'));
    }
  });
  bindDropzone($('organize-drop'), $('organize-input'), async (files) => {
    showStatus('organize', 'error', '');
    try {
      const bytes = await readFileBytes(files[0]);
      await loadPdfTarget('organize', files[0].name, bytes);
    } catch (error) {
      showStatus('organize', 'error', error.message === t('fileTooLarge') ? error.message : t('pdfError'));
    }
  });
  bindDropzone($('img-drop'), $('img-input'), addImageFiles);
  bindDropzone($('clean-drop'), $('clean-input'), async (files) => {
    showStatus('clean', 'error', '');
    try {
      const bytes = await readFileBytes(files[0]);
      await loadPdfTarget('clean', files[0].name, bytes);
    } catch (error) {
      showStatus('clean', 'error', error.message === t('fileTooLarge') ? error.message : t('pdfError'));
    }
  });

  $('merge-sample').addEventListener('click', () => loadSampleInto('merge'));
  $('split-sample').addEventListener('click', () => loadSampleInto('split'));
  $('organize-sample').addEventListener('click', () => loadSampleInto('organize'));
  $('clean-sample').addEventListener('click', () => loadSampleInto('clean'));
  $('img-sample').addEventListener('click', () => {
    state.images = [
      { name: 'sample-a.png', bytes: SAMPLE_PNG, mime: 'image/png', kind: 'png' },
      { name: 'sample-b.png', bytes: SAMPLE_PNG, mime: 'image/png', kind: 'png' }
    ];
    renderImageList();
  });

  $('merge-run').addEventListener('click', async () => {
    showStatus('merge', 'error', '');
    if (state.merge.length < 2) {
      showStatus('merge', 'error', t('needTwo'));
      return;
    }
    try {
      showStatus('merge', 'ok', t('working'));
      const bytes = await mergePdfs(state.merge.map((item) => item.bytes));
      downloadPdf(bytes, 'pdf-local-merged.pdf');
      showStatus('merge', 'ok', t('done'));
    } catch {
      showStatus('merge', 'error', t('pdfError'));
    }
  });

  $('split-extract').addEventListener('click', async () => {
    showStatus('split', 'error', '');
    if (!state.split.bytes) {
      showStatus('split', 'error', t('needPdf'));
      return;
    }
    try {
      const pages = selectedSplitPages();
      const bytes = await extractPages(state.split.bytes, pages);
      downloadPdf(bytes, 'pdf-local-extract.pdf');
      showStatus('split', 'ok', t('done'));
    } catch (error) {
      showStatus('split', 'error', error.message === t('badRange') ? error.message : t('pdfError'));
    }
  });

  $('split-delete').addEventListener('click', async () => {
    showStatus('split', 'error', '');
    if (!state.split.bytes) {
      showStatus('split', 'error', t('needPdf'));
      return;
    }
    try {
      const pages = selectedSplitPages();
      if (pages.length >= state.split.pageCount) throw new Error(t('keepOne'));
      const bytes = await deletePages(state.split.bytes, pages);
      downloadPdf(bytes, 'pdf-local-deleted.pdf');
      showStatus('split', 'ok', t('done'));
    } catch (error) {
      const message = error.message === t('badRange') || error.message === t('keepOne') ? error.message : t('pdfError');
      showStatus('split', 'error', message);
    }
  });

  $('split-all').addEventListener('click', async () => {
    showStatus('split', 'error', '');
    if (!state.split.bytes) {
      showStatus('split', 'error', t('needPdf'));
      return;
    }
    try {
      const pages = await splitEveryPage(state.split.bytes);
      const zip = zipStore(
        pages.map((page) => ({
          name: `page-${String(page.pageNumber).padStart(3, '0')}.pdf`,
          data: page.bytes
        }))
      );
      downloadBlob(new Blob([zip], { type: 'application/zip' }), 'pdf-local-split.zip');
      showStatus('split', 'ok', t('done'));
    } catch {
      showStatus('split', 'error', t('pdfError'));
    }
  });

  $('organize-all-left').addEventListener('click', () => rotateAll(-90));
  $('organize-all-right').addEventListener('click', () => rotateAll(90));
  $('organize-run').addEventListener('click', async () => {
    showStatus('organize', 'error', '');
    if (!state.organize.bytes) {
      showStatus('organize', 'error', t('needPdf'));
      return;
    }
    try {
      const bytes = await organizePdf(state.organize.bytes, state.organize.pages);
      downloadPdf(bytes, 'pdf-local-organized.pdf');
      showStatus('organize', 'ok', t('done'));
    } catch {
      showStatus('organize', 'error', t('pdfError'));
    }
  });

  $('img-run').addEventListener('click', async () => {
    showStatus('img', 'error', '');
    if (!state.images.length) {
      showStatus('img', 'error', t('needImage'));
      return;
    }
    try {
      const images = await prepareImagesForPdf();
      const bytes = await imagesToPdf(images, {
        pageSize: $('img-size').value,
        marginMm: Number($('img-margin').value) || 0
      });
      downloadPdf(bytes, 'pdf-local-images.pdf');
      showStatus('img', 'ok', t('done'));
    } catch {
      showStatus('img', 'error', t('imageError'));
    }
  });

  $('clean-run').addEventListener('click', async () => {
    showStatus('clean', 'error', '');
    if (!state.clean.bytes) {
      showStatus('clean', 'error', t('needPdf'));
      return;
    }
    try {
      const bytes = await cleanPdf(state.clean.bytes, {
        strip: $('clean-strip').checked,
        pageNumbers: $('clean-numbers').checked,
        format: $('clean-format').value,
        position: $('clean-position').value,
        fontSize: Number($('clean-size').value) || 11
      });
      downloadPdf(bytes, 'pdf-local-clean.pdf');
      const info = await inspectPdf(bytes);
      state.clean.bytes = bytes;
      state.clean.metadata = info.metadata;
      renderMetadata();
      showStatus('clean', 'ok', t('done'));
    } catch {
      showStatus('clean', 'error', t('pdfError'));
    }
  });
}

function init() {
  state.lang = detectInitialLang();
  state.tab = detectInitialTab();
  localStorage.setItem('pdf-local-lang', state.lang);
  bindUi();
  applyI18n();
  setTab(state.tab);
}

init();
