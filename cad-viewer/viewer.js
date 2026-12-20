const canvas = document.querySelector('#fastCanvas');
import { ModelViewer3D } from './model-viewer.js?v=20260910-24k-premium-1';

const context = canvas.getContext('2d', { alpha: false });
const modelCanvas = document.querySelector('#modelCanvas');
const openButton = document.querySelector('#persistentOpenButton');
const fitButton = document.querySelector('#fitButton');
const fileInput = document.querySelector('#fileInputElement');
const status = document.querySelector('#status');
const metrics = document.querySelector('#metrics');
const centerOpenButton = document.querySelector('#centerOpenButton');
const emptyState = document.querySelector('#emptyState');
const loadingOverlay = document.querySelector('#mlcad-loading');
const toolOpenButton = document.querySelector('#toolOpenButton');
const toolPanButton = document.querySelector('#toolPanButton');
const toolFitButton = document.querySelector('#toolFitButton');
const toolZoomInButton = document.querySelector('#toolZoomInButton');
const toolZoomOutButton = document.querySelector('#toolZoomOutButton');
const toolZoomWindowButton = document.querySelector('#toolZoomWindowButton');
const toolSidebarButton = document.querySelector('#toolSidebarButton');
const toolBackgroundButton = document.querySelector('#toolBackgroundButton');
const fileSidebarColumn = document.querySelector('#fileSidebarColumn');
const zoomWindow = document.querySelector('#zoomWindow');
const loadingInteractionHint = document.querySelector('#loadingInteractionHint');
const viewerPane = document.querySelector('#viewerPane');
const metalFinishPanel = document.querySelector('#metalFinishPanel');
const metalFinishButtons = [...document.querySelectorAll('[data-metal-finish]')];

const requestedOpenMode = new URLSearchParams(window.location.search).get('open');
if (requestedOpenMode === 'cad') {
  fileInput.accept = '.dwg,.dxf';
  document.body.dataset.openMode = 'cad';
} else if (requestedOpenMode === 'stl') {
  fileInput.accept = '.stl';
  document.body.dataset.openMode = 'stl';
}
const configuredDataBaseUrl = window.CAD_VIEWER_CONFIG?.dataBaseUrl;
const phoneViewport = window.matchMedia('(max-width: 767px)');
window.cadViewerFontState = { dataBaseUrl: configuredDataBaseUrl, phase: 'idle' };

function setFileSidebarVisible(visible) {
  fileSidebarColumn.classList.toggle('is-hidden', !visible);
  toolSidebarButton.classList.toggle('is-active', visible);
}

function syncSidebarForViewport() {
  setFileSidebarVisible(!phoneViewport.matches);
}

syncSidebarForViewport();
phoneViewport.addEventListener('change', syncSidebarForViewport);

const MESSAGES = {
  'zh-CN': {
    pageTitle: '工程图与三维模型查看', drawingList: '图纸列表', recentDrawingsHint: '点击查看最近文件', drawingListHelp: '当前图纸、模型及最近打开记录。',
    openDrawing: '打开图纸/模型', fitView: '全图', selectDrawing: '选择图纸或模型后开始查看', parsing: '正在解析...',
    pan: '拖动查看', zoomIn: '放大', zoomOut: '缩小', zoomWindow: '框选放大', toggleDrawingList: '显示或隐藏图纸列表', toggleBackground: '切换深浅底色',
    loadingWait: '载入中...请稍后', entityCount: '{count} 图元', combiningBlocks: '正在解析...组合图块…', showingStage: '正在解析...显示{stage}…',
    stageOutline: '轮廓直线', stageCurves: '圆弧和曲线', stageAnnotation: '尺寸和引线', stageText: '文字', stageHatch: '填充边界',
    correctingText: '正在解析...校正文字位置…', loadingFonts: '正在解析...载入图纸字体…', renderingFonts: '正在解析...使用图纸字体重绘文字…',
    completed: '全部完成：{seconds}s（解析 {parseSeconds}s）{remainder}', unsupported: '，仍有 {count} 个无法显示',
    fastPreview: '快速预览：正在移动缓存图…', refining: '正在精绘...', refineComplete: '精绘完成：{seconds}s', reading: '正在解析...读取 {name}…',
    decoding: '正在解析...解码 DWG…', initializingParser: '正在解析...初始化解析器…', loadingOutline: '正在解析...载入轮廓线…',
    modelParsing: '正在解析...三角化 {format} 模型…', modelCompleted: '全部完成：{seconds}s', modelMetrics: '{count} 三角面 · {x} × {y} × {z} mm',
    unsupportedFormat: '不支持的文件格式：{extension}',
    openFailed: '打开失败：{message}', workerError: 'Worker 错误：{message}', downloading: '正在解析...下载 {name}…', currentDrawing: '当前：{name}', drawingFile: '图纸文件',
    localHistoryUnavailable: '无法重新打开“{name}”：该历史记录来自本机文件，浏览器不会保存原始路径。请从服务器图纸列表重新打开。',
    historyPathUnavailable: '无法打开“{name}”：原图纸路径不存在、已移动，或当前没有访问权限。',
  },
  en: {
    pageTitle: 'Drawing and 3D Model Viewer', drawingList: 'Drawings', recentDrawingsHint: 'View recent files', drawingListHelp: 'Current drawing or model and recently opened files.',
    openDrawing: 'Open drawing/model', fitView: 'Fit', selectDrawing: 'Select a drawing or model to begin', parsing: 'Parsing...',
    pan: 'Pan', zoomIn: 'Zoom in', zoomOut: 'Zoom out', zoomWindow: 'Zoom window', toggleDrawingList: 'Show or hide drawing list', toggleBackground: 'Toggle light/dark background',
    loadingWait: 'Loading... please wait', entityCount: '{count} entities', combiningBlocks: 'Parsing... assembling blocks…', showingStage: 'Parsing... showing {stage}…',
    stageOutline: 'outline lines', stageCurves: 'arcs and curves', stageAnnotation: 'dimensions and leaders', stageText: 'text', stageHatch: 'hatch boundaries',
    correctingText: 'Parsing... correcting text positions…', loadingFonts: 'Parsing... loading drawing fonts…', renderingFonts: 'Parsing... rendering text with drawing fonts…',
    completed: 'Complete: {seconds}s (parse {parseSeconds}s){remainder}', unsupported: ', {count} items could not be displayed',
    fastPreview: 'Fast preview: moving cached drawing…', refining: 'Refining...', refineComplete: 'Refinement complete: {seconds}s', reading: 'Parsing... reading {name}…',
    decoding: 'Parsing... decoding DWG…', initializingParser: 'Parsing... initializing parser…', loadingOutline: 'Parsing... loading outline lines…',
    modelParsing: 'Parsing... tessellating {format} model…', modelCompleted: 'Complete: {seconds}s', modelMetrics: '{count} triangles · {x} × {y} × {z} mm',
    unsupportedFormat: 'Unsupported file format: {extension}',
    openFailed: 'Open failed: {message}', workerError: 'Worker error: {message}', downloading: 'Parsing... downloading {name}…', currentDrawing: 'Current: {name}', drawingFile: 'Drawing file',
    localHistoryUnavailable: 'Cannot reopen “{name}”: this history entry came from a local file, and the browser does not retain its original path. Reopen it from the server drawing list.',
    historyPathUnavailable: 'Cannot open “{name}”: its source path no longer exists, was moved, or is not accessible.',
  },
};

function normalizeLanguage(value) {
  return String(value || '').toLowerCase().startsWith('zh') ? 'zh-CN' : 'en';
}

let language = normalizeLanguage(window.CAD_VIEWER_CONFIG?.language || 'zh-CN');

function t(key, values = {}) {
  const template = MESSAGES[language][key] ?? MESSAGES['zh-CN'][key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
}

function setStatus(key, values) {
  status.dataset.i18nStatus = key;
  status.i18nValues = values;
  status.textContent = t(key, values);
}

function applyLanguage() {
  document.documentElement.lang = language;
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-title]').forEach((element) => {
    element.title = t(element.dataset.i18nTitle);
  });
  document.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
    element.setAttribute('aria-label', t(element.dataset.i18nAriaLabel));
  });
  if (status.dataset.i18nStatus) setStatus(status.dataset.i18nStatus, status.i18nValues);
  if (entityCount) metrics.textContent = t('entityCount', { count: entityCount.toLocaleString() });
  if (!hasOpenedFile) document.title = t('pageTitle');
  if (drawingLoadActive) loadingInteractionHint.textContent = t('loadingWait');
  window.dispatchEvent(new CustomEvent('cadviewer-languagechange', { detail: { language } }));
}

window.cadViewerI18n = { t, get language() { return language; } };

const STAGES = [
  { key: 'outline', labelKey: 'stageOutline' },
  { key: 'curves', labelKey: 'stageCurves' },
  { key: 'annotation', labelKey: 'stageAnnotation' },
  { key: 'text', labelKey: 'stageText' },
  { key: 'hatch', labelKey: 'stageHatch' },
];

let worker;
let stagePaths;
let visibleStages;
let blocks;
let pendingReferences;
// Coordinate correction for the displaced left-hand drawing. This is deliberately
// a world-coordinate translation only: no crop, rotation, scale, or symbol edits.
let topLevelPlacementCorrections;
let textItems;
let textLayoutMode;
let bounds;
let batchBounds;
// Per-item bounds of visible geometry, used to fit the sheet itself rather
// than a few stray entities far outside it.
let fitSamples;
// Sheet-body bounds locked in once the drawing is fully resolved. The Fit
// button must restore exactly the framing that succeeded at load, so it
// reuses this copy instead of recomputing bounds from live samples (which
// could only drift if samples/canvas state changed after load).
let sheetFitBounds;
let lastFitCamera;
let camera;
let renderPending = false;
let openedAt = 0;
let firstPaintAt = 0;
let entityCount = 0;
let unsupportedCount = 0;
let unresolvedCount = 0;
let layerColors;
let hiddenLayerNames = new Set();
// Sector-boundary geometry is hidden by default: in the dispatch drawing it
// renders as a large magenta frame covering the middle of the sheet. Its
// text labels stay visible/searchable, and the toolbar button can show the
// boundary again for this tab session only. It must NOT persist across
// visits: a saved 'show' choice made the frame reappear on every open even
// after the fix, which looked like the fix never landed. sessionStorage
// survives the button's reload within the tab but resets on a fresh open.
const SECTOR_BOUNDARY_LAYER = 'sector boundary';
let showSectorBoundary = false;
try {
  localStorage.removeItem('cadViewerShowSectorBoundary');
  showSectorBoundary = sessionStorage.getItem('cadViewerShowSectorBoundarySession') === '1';
} catch { /* storage unavailable */ }
let fontEngine;
let loadGeneration = 0;
let drag;
const touchPointers = new Map();
let pinch;
let hasOpenedFile = false;
let interactionMode = 'pan';
let zoomWindowStart;
let backgroundColor = '#090b0e';
const CREO_MODEL_BACKGROUND = '#eef0f4';
let modelBackgroundColor = CREO_MODEL_BACKGROUND;
let drawingComplete = false;
let interactionCache;
let interactionCacheCamera;
let fastInteractionActive = false;
// During HQ capture the canvas bitmap is enlarged beyond the device pixel
// ratio; render() must use the capture ratio or the drawing is rendered
// into only part of the bitmap (top-left quarter on a 1x display).
let renderRatioOverride = null;
let interactionStatusRestore = '';
let restoreStatusAfterRender = '';
let interactionSequence = 0;
let wheelStopTimer;
let canvasInteractionsBound = false;
let refineStartedAt = 0;
let drawingLoadActive = false;
let loadingHintTimer;
let activeRenderer = 'cad';

const CAD_EXTENSIONS = new Set(['dwg', 'dxf']);
const MODEL_FORMATS = new Map([
  ['stl', 'stl'],
  ['stp', 'step'],
  ['step', 'step'],
  ['igs', 'iges'],
  ['iges', 'iges'],
  ['brep', 'brep'],
  ['brp', 'brep'],
]);

const METAL_FINISHES = Object.freeze({
  'light-gold': { color: [0.82, 0.58, 0.24], roughness: 0.105, reflectionStrength: 1.28 },
  nickel: { color: [0.72, 0.74, 0.76], roughness: 0.12, reflectionStrength: 1.22 },
  '24k-gold': { color: [0.88, 0.49, 0.10], roughness: 0.14, reflectionStrength: 1.08, metalBodyTint: 0.13 },
  gunmetal: { color: [0.18, 0.21, 0.24], roughness: 0.15, reflectionStrength: 1.18 },
  'matt-nickel': { color: [0.62, 0.64, 0.66], roughness: 0.60, reflectionStrength: 0.48 },
  'matt-light-gold': { color: [0.70, 0.48, 0.21], roughness: 0.59, reflectionStrength: 0.50 },
  'matt-24k-gold': { color: [0.90, 0.55, 0.12], roughness: 0.58, reflectionStrength: 0.52 },
  'matt-gunmetal': { color: [0.15, 0.17, 0.19], roughness: 0.62, reflectionStrength: 0.46 },
  'antique-brass': {
    color: [0.46, 0.29, 0.075],
    roughness: 0.60,
    reflectionStrength: 0.36,
    antiqueStrength: 0.97,
    patinaColor: [0.055, 0.035, 0.015],
    antiqueAtlasOffset: 0,
  },
  'antique-silver': {
    color: [0.88, 0.86, 0.83],
    roughness: 0.46,
    reflectionStrength: 0.72,
    antiqueStrength: 0.55,
    patinaColor: [0.014, 0.012, 0.011],
    antiqueAtlasOffset: 0.5,
    antiqueTextureScale: 2.1,
    antiquePitStrength: 0.72,
  },
});

const modelViewer = new ModelViewer3D(modelCanvas, {
  background: modelBackgroundColor,
  zoomWindow,
  onInteractionModeChange: (mode) => setInteractionMode(mode),
});

function selectMetalFinish(name) {
  const finish = METAL_FINISHES[name] || METAL_FINISHES['light-gold'];
  modelViewer.setMetalFinish(finish);
  for (const button of metalFinishButtons) {
    const selected = button.dataset.metalFinish === name;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  }
}

for (const button of metalFinishButtons) {
  button.addEventListener('click', () => selectMetalFinish(button.dataset.metalFinish));
}
selectMetalFinish('light-gold');

function activateRenderer(renderer) {
  activeRenderer = renderer;
  canvas.hidden = renderer !== 'cad';
  modelViewer.setVisible(renderer === 'model');
  metalFinishPanel.hidden = renderer !== 'model';
  toolBackgroundButton.classList.toggle(
    'is-active',
    (renderer === 'model' ? modelBackgroundColor : backgroundColor) !== '#090b0e',
  );
  if (renderer === 'model') {
    releaseCanvasInteractions();
  } else {
    modelViewer.setEnabled(false);
    resize();
  }
  setInteractionMode('pan');
}

function setInteractionMode(mode) {
  interactionMode = mode;
  toolPanButton.classList.toggle('is-active', mode === 'pan');
  toolZoomWindowButton.classList.toggle('is-active', mode === 'zoom-window');
  if (activeRenderer === 'model') {
    modelViewer.setInteractionMode(mode);
  } else {
    canvas.style.cursor = canvasInteractionsBound ? (mode === 'zoom-window' ? 'crosshair' : 'grab') : (drawingLoadActive ? 'wait' : 'default');
  }
}

function setDrawingInteractionControls(enabled) {
  toolPanButton.disabled = !enabled;
  toolFitButton.disabled = !enabled;
  toolZoomInButton.disabled = !enabled;
  toolZoomOutButton.disabled = !enabled;
  toolZoomWindowButton.disabled = !enabled;
  if (activeRenderer === 'model') {
    modelViewer.setEnabled(enabled);
  } else {
    canvas.style.cursor = enabled ? (interactionMode === 'zoom-window' ? 'crosshair' : 'grab') : (drawingLoadActive ? 'wait' : 'default');
  }
}

function showLoadingInteractionHint(event) {
  if (!drawingLoadActive) return;
  clearTimeout(loadingHintTimer);
  loadingInteractionHint.textContent = t('loadingWait');
  loadingInteractionHint.style.left = `${Math.min(event.offsetX + 16, canvas.clientWidth - 16)}px`;
  loadingInteractionHint.style.top = `${Math.min(event.offsetY + 16, canvas.clientHeight - 16)}px`;
  loadingInteractionHint.classList.add('is-visible');
  loadingHintTimer = setTimeout(hideLoadingInteractionHint, 1400);
}

function hideLoadingInteractionHint() {
  clearTimeout(loadingHintTimer);
  loadingInteractionHint.classList.remove('is-visible');
}

function onCanvasLoadingPointerDown(event) {
  showLoadingInteractionHint(event);
}

function onCanvasLoadingWheel(event) {
  if (!drawingLoadActive) return;
  event.preventDefault();
  showLoadingInteractionHint(event);
}

function beginDrawingLoad() {
  drawingLoadActive = true;
  releaseCanvasInteractions();
  setDrawingInteractionControls(false);
}

function finishDrawingLoad() {
  drawingLoadActive = false;
  hideLoadingInteractionHint();
  if (!canvasInteractionsBound) setDrawingInteractionControls(false);
}

function setZoomWindowBox(start, end) {
  const left = Math.min(start.x, end.x);
  const top = Math.min(start.y, end.y);
  zoomWindow.style.left = `${left}px`;
  zoomWindow.style.top = `${top}px`;
  zoomWindow.style.width = `${Math.abs(end.x - start.x)}px`;
  zoomWindow.style.height = `${Math.abs(end.y - start.y)}px`;
  zoomWindow.style.display = 'block';
}

function zoomToWindow(start, end) {
  const width = Math.abs(end.x - start.x);
  const height = Math.abs(end.y - start.y);
  if (width < 8 || height < 8) return;
  const worldLeft = (Math.min(start.x, end.x) - camera.x) / camera.scale;
  const worldRight = (Math.max(start.x, end.x) - camera.x) / camera.scale;
  const worldTop = (camera.y - Math.min(start.y, end.y)) / camera.scale;
  const worldBottom = (camera.y - Math.max(start.y, end.y)) / camera.scale;
  const worldWidth = Math.max(worldRight - worldLeft, 1e-9);
  const worldHeight = Math.max(worldTop - worldBottom, 1e-9);
  camera.scale = Math.min(canvas.clientWidth / worldWidth, canvas.clientHeight / worldHeight) * 0.92;
  camera.x = canvas.clientWidth / 2 - (worldLeft + worldRight) / 2 * camera.scale;
  camera.y = canvas.clientHeight / 2 + (worldTop + worldBottom) / 2 * camera.scale;
  scheduleRender();
}

function setLoading(isLoading) {
  loadingOverlay.hidden = !isLoading;
  emptyState.classList.toggle('hidden', isLoading || hasOpenedFile);
}

function emptyBounds() {
  return { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
}

function freshPathMap() {
  return Object.fromEntries(STAGES.filter((stage) => stage.key !== 'text').map((stage) => [stage.key, new Map()]));
}

function freshBoundsMap() {
  return Object.fromEntries(STAGES.filter((stage) => stage.key !== 'text').map((stage) => [stage.key, emptyBounds()]));
}

function resetViewer() {
  worker?.terminate();
  releaseCanvasInteractions();
  setDrawingInteractionControls(false);
  loadGeneration += 1;
  stagePaths = new Map(STAGES.map((stage) => [stage.key, []]));
  visibleStages = new Set(['outline']);
  blocks = new Map();
  pendingReferences = [];
  topLevelPlacementCorrections = new Map();
  textItems = [];
  textLayoutMode = 'fast';
  bounds = emptyBounds();
  batchBounds = [];
  fitSamples = [];
  sheetFitBounds = undefined;
  lastFitCamera = undefined;
  camera = { scale: 1, x: 0, y: 0 };
  entityCount = 0;
  unsupportedCount = 0;
  unresolvedCount = 0;
  layerColors = new Map();
  hiddenLayerNames = new Set(['defpoints']);
  firstPaintAt = 0;
  drawingComplete = false;
  interactionCache = undefined;
  interactionCacheCamera = undefined;
  fastInteractionActive = false;
  interactionStatusRestore = '';
  restoreStatusAfterRender = '';
  refineStartedAt = 0;
  interactionSequence += 1;
  clearTimeout(wheelStopTimer);
  metrics.textContent = '';
  fitButton.disabled = true;
  scheduleRender();
}

function rgbToCss(value) {
  return `#${Math.max(0, Math.min(0xffffff, Math.round(value))).toString(16).padStart(6, '0')}`;
}

function aciToCss(index) {
  const basics = ['#ffffff', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ffffff', '#808080', '#c0c0c0'];
  if (index >= 0 && index < basics.length) return basics[index];
  if (index >= 250 && index <= 255) {
    const gray = [51, 80, 105, 130, 190, 255][index - 250];
    return rgbToCss((gray << 16) | (gray << 8) | gray);
  }
  if (index < 10 || index > 249) return '#ffffff';
  const offset = index - 10;
  const hue = Math.floor(offset / 10) * 15;
  const shade = offset % 10;
  const value = [1, 1, 0.8, 0.8, 0.6, 0.6, 0.5, 0.5, 0.3, 0.3][shade];
  const saturation = shade % 2 === 0 ? 1 : 0.5;
  const chroma = value * saturation;
  const segment = hue / 60;
  const secondary = chroma * (1 - Math.abs((segment % 2) - 1));
  const minimum = value - chroma;
  let red = 0;
  let green = 0;
  let blue = 0;
  if (segment < 1) [red, green] = [chroma, secondary];
  else if (segment < 2) [red, green] = [secondary, chroma];
  else if (segment < 3) [green, blue] = [chroma, secondary];
  else if (segment < 4) [green, blue] = [secondary, chroma];
  else if (segment < 5) [red, blue] = [secondary, chroma];
  else [red, blue] = [chroma, secondary];
  const color = (Math.floor((red + minimum) * 255) << 16)
    | (Math.floor((green + minimum) * 255) << 8)
    | Math.floor((blue + minimum) * 255);
  return rgbToCss(color);
}

function colorStyleForEntity(entity) {
  if (Number.isFinite(entity.color)) return `rgb:${entity.color}`;
  if (entity.colorIndex === 0) return 'byblock';
  // ACI 7 is explicit white/black, NOT ByLayer (256). Treating 7 as the
  // layer colour painted white frame entities with their layer's magenta.
  if (entity.colorIndex === 256 || entity.colorIndex == null) return `layer:${entity.layer || '0'}`;
  return `aci:${entity.colorIndex}`;
}

function isEntityHidden(entity, geometry = true) {
  if (!entity || entity.isVisible === false) return true;
  const layer = String(entity.layer || '0').trim().toLowerCase();
  if (hiddenLayerNames.has(layer)) return true;
  if (geometry && !showSectorBoundary && layer === SECTOR_BOUNDARY_LAYER) return true;
  return false;
}

function inheritColorStyle(style, reference) {
  if (style === 'byblock') return colorStyleForEntity(reference);
  if (style === 'layer:0' && reference.layer && reference.layer !== '0') return `layer:${reference.layer}`;
  return style;
}

function resolveCssColor(style) {
  if (style.startsWith('rgb:')) return rgbToCss(Number(style.slice(4)));
  if (style.startsWith('aci:')) return aciToCss(Number(style.slice(4)));
  if (style.startsWith('layer:')) {
    const layer = layerColors.get(style.slice(6));
    if (layer) {
      if (layer.colorIndex >= 1 && layer.colorIndex <= 255) return aciToCss(layer.colorIndex);
      if (Number.isFinite(layer.color)) return rgbToCss(layer.color);
    }
  }
  return '#ffffff';
}

function styledPath(paths, stage, style) {
  let path = paths[stage].get(style);
  if (!path) {
    path = new Path2D();
    paths[stage].set(style, path);
  }
  return path;
}

function appendStyledPath(target, source, matrix, style) {
  let path = target.get(style);
  if (!path) {
    path = new Path2D();
    target.set(style, path);
  }
  path.addPath(source, matrix);
}

function includePoint(target, point, matrix) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return;
  const transformed = matrix ? matrix.transformPoint(point) : point;
  target.minX = Math.min(target.minX, transformed.x);
  target.minY = Math.min(target.minY, transformed.y);
  target.maxX = Math.max(target.maxX, transformed.x);
  target.maxY = Math.max(target.maxY, transformed.y);
}

function includeBounds(target, source, matrix) {
  if (!source || !Number.isFinite(source.minX)) return;
  includePoint(target, { x: source.minX, y: source.minY }, matrix);
  includePoint(target, { x: source.maxX, y: source.minY }, matrix);
  includePoint(target, { x: source.maxX, y: source.maxY }, matrix);
  includePoint(target, { x: source.minX, y: source.maxY }, matrix);
}

function addPolyline(path, points, closed, localBounds) {
  const valid = points?.filter((point) => Number.isFinite(point?.x) && Number.isFinite(point?.y));
  if (!valid?.length) return false;
  path.moveTo(valid[0].x, valid[0].y);
  includePoint(localBounds, valid[0]);
  for (let index = 1; index < valid.length; index += 1) {
    path.lineTo(valid[index].x, valid[index].y);
    includePoint(localBounds, valid[index]);
  }
  if (closed) path.closePath();
  return true;
}

function evaluateBSpline(t, degree, controlPoints, knots, weights) {
  const pointCount = controlPoints.length;
  if (pointCount === 0 || degree < 1 || degree > pointCount - 1) return null;
  const safeWeights = weights?.length === pointCount ? weights : new Array(pointCount).fill(1);
  const safeKnots = knots?.length === pointCount + degree + 1
    ? knots
    : Array.from({ length: pointCount + degree + 1 }, (_, index) => index);
  const domainStart = degree;
  const domainEnd = safeKnots.length - 1 - degree;
  const low = safeKnots[domainStart];
  const high = safeKnots[domainEnd];
  const knot = Math.max(low, Math.min(high, t * (high - low) + low));
  let span = domainStart;
  for (; span < domainEnd; span += 1) {
    if (knot >= safeKnots[span] && knot <= safeKnots[span + 1]) break;
  }
  const values = controlPoints.map((point, index) => [
    point.x * safeWeights[index],
    point.y * safeWeights[index],
    safeWeights[index],
  ]);
  for (let level = 1; level <= degree + 1; level += 1) {
    for (let index = span; index > span - degree - 1 + level; index -= 1) {
      const denominator = safeKnots[index + degree + 1 - level] - safeKnots[index];
      const alpha = denominator === 0 ? 0 : (knot - safeKnots[index]) / denominator;
      for (let axis = 0; axis < 3; axis += 1) {
        values[index][axis] = (1 - alpha) * values[index - 1][axis] + alpha * values[index][axis];
      }
    }
  }
  const divisor = values[span][2];
  return divisor ? { x: values[span][0] / divisor, y: values[span][1] / divisor } : null;
}

function sampleSpline(entity) {
  const controlPoints = entity.controlPoints ?? [];
  if (controlPoints.length <= (entity.degree || 0)) return entity.fitPoints?.length ? entity.fitPoints : controlPoints;
  const knotSpanCount = Math.max(1, new Set(entity.knots ?? []).size - 1);
  const sampleCount = Math.min(200, Math.max(32, knotSpanCount * 16));
  const sampled = [];
  for (let index = 0; index <= sampleCount; index += 1) {
    const point = evaluateBSpline(index / sampleCount, entity.degree, controlPoints, entity.knots, entity.weights);
    if (point && Number.isFinite(point.x) && Number.isFinite(point.y)) sampled.push(point);
  }
  return sampled.length > 1 ? sampled : (entity.fitPoints?.length ? entity.fitPoints : controlPoints);
}

function ellipsePoint(center, radiusX, radiusY, rotation, angle) {
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const rotationCosine = Math.cos(rotation);
  const rotationSine = Math.sin(rotation);
  return {
    x: center.x + radiusX * cosine * rotationCosine - radiusY * sine * rotationSine,
    y: center.y + radiusX * cosine * rotationSine + radiusY * sine * rotationCosine,
  };
}

function stageForEntity(entity) {
  if (['LINE', 'LWPOLYLINE', 'POLYLINE2D', 'POLYLINE3D', '3DFACE', 'SOLID'].includes(entity.type)) return 'outline';
  if (['CIRCLE', 'ARC', 'ELLIPSE', 'SPLINE', 'POINT'].includes(entity.type)) return 'curves';
  if (['DIMENSION', 'LEADER'].includes(entity.type)) return 'annotation';
  if (['TEXT', 'MTEXT', 'ATTDEF', 'ATTRIB'].includes(entity.type)) return 'text';
  if (entity.type === 'HATCH') return 'hatch';
  if (entity.type === 'INSERT') return 'reference';
  return 'unsupported';
}

function addHatchBoundary(path, entity, localBounds) {
  let drawn = false;
  for (const boundary of entity.boundaryPaths ?? []) {
    if (boundary.vertices) {
      drawn = addPolyline(path, boundary.vertices, boundary.isClosed, localBounds) || drawn;
      continue;
    }
    for (const edge of boundary.edges ?? []) {
      if (edge.type === 1) {
        path.moveTo(edge.start.x, edge.start.y);
        path.lineTo(edge.end.x, edge.end.y);
        includePoint(localBounds, edge.start);
        includePoint(localBounds, edge.end);
        drawn = true;
      } else if (edge.type === 2) {
        path.moveTo(edge.center.x + Math.abs(edge.radius) * Math.cos(edge.startAngle), edge.center.y + Math.abs(edge.radius) * Math.sin(edge.startAngle));
        path.arc(edge.center.x, edge.center.y, Math.abs(edge.radius), edge.startAngle, edge.endAngle, edge.isCCW === false);
        includePoint(localBounds, { x: edge.center.x - edge.radius, y: edge.center.y - edge.radius });
        includePoint(localBounds, { x: edge.center.x + edge.radius, y: edge.center.y + edge.radius });
        drawn = true;
      } else if (edge.type === 3) {
        const major = Math.hypot(edge.end.x, edge.end.y);
        const minor = Math.abs(edge.lengthOfMinorAxis);
        const rotation = Math.atan2(edge.end.y, edge.end.x);
        const start = ellipsePoint(edge.center, major, minor, rotation, edge.startAngle);
        path.moveTo(start.x, start.y);
        path.ellipse(edge.center.x, edge.center.y, major, minor, rotation, edge.startAngle, edge.endAngle, edge.isCCW === false);
        includePoint(localBounds, { x: edge.center.x - major, y: edge.center.y - major });
        includePoint(localBounds, { x: edge.center.x + major, y: edge.center.y + major });
        drawn = true;
      } else if (edge.type === 4) {
        drawn = addPolyline(path, edge.fitDatum?.length ? edge.fitDatum : edge.controlPoints, false, localBounds) || drawn;
      }
    }
  }
  return drawn;
}

function addGeometry(path, entity, localBounds) {
  if (!entity || entity.isVisible === false) return false;
  switch (entity.type) {
    case 'LINE':
      path.moveTo(entity.startPoint.x, entity.startPoint.y);
      path.lineTo(entity.endPoint.x, entity.endPoint.y);
      includePoint(localBounds, entity.startPoint);
      includePoint(localBounds, entity.endPoint);
      return true;
    case 'LWPOLYLINE':
      return addPolyline(path, entity.vertices, Boolean(entity.flag & 512), localBounds);
    case 'POLYLINE2D':
    case 'POLYLINE3D':
      return addPolyline(path, entity.vertices, Boolean(entity.flag & 1), localBounds);
    case 'CIRCLE':
      path.moveTo(entity.center.x + entity.radius, entity.center.y);
      path.arc(entity.center.x, entity.center.y, Math.abs(entity.radius), 0, Math.PI * 2);
      includePoint(localBounds, { x: entity.center.x - entity.radius, y: entity.center.y - entity.radius });
      includePoint(localBounds, { x: entity.center.x + entity.radius, y: entity.center.y + entity.radius });
      return true;
    case 'ARC':
      path.moveTo(entity.center.x + Math.abs(entity.radius) * Math.cos(entity.startAngle), entity.center.y + Math.abs(entity.radius) * Math.sin(entity.startAngle));
      path.arc(entity.center.x, entity.center.y, Math.abs(entity.radius), entity.startAngle, entity.endAngle);
      includePoint(localBounds, { x: entity.center.x - entity.radius, y: entity.center.y - entity.radius });
      includePoint(localBounds, { x: entity.center.x + entity.radius, y: entity.center.y + entity.radius });
      return true;
    case 'ELLIPSE': {
      const axis = entity.majorAxisEndPoint;
      const radiusX = Math.hypot(axis.x, axis.y);
      const radiusY = radiusX * Math.abs(entity.axisRatio);
      const rotation = Math.atan2(axis.y, axis.x);
      const start = ellipsePoint(entity.center, radiusX, radiusY, rotation, entity.startAngle);
      path.moveTo(start.x, start.y);
      path.ellipse(entity.center.x, entity.center.y, radiusX, radiusY, rotation, entity.startAngle, entity.endAngle);
      includePoint(localBounds, { x: entity.center.x - radiusX, y: entity.center.y - radiusX });
      includePoint(localBounds, { x: entity.center.x + radiusX, y: entity.center.y + radiusX });
      return true;
    }
    case 'SPLINE':
      return addPolyline(path, sampleSpline(entity), Boolean(entity.flag & 1), localBounds);
    case '3DFACE':
    case 'SOLID':
      return addPolyline(path, [entity.corner1, entity.corner2, entity.corner3, entity.corner4].filter(Boolean), true, localBounds);
    case 'POINT': {
      const point = entity.point ?? entity;
      path.moveTo(point.x - 1, point.y);
      path.lineTo(point.x + 1, point.y);
      path.moveTo(point.x, point.y - 1);
      path.lineTo(point.x, point.y + 1);
      includePoint(localBounds, point);
      return true;
    }
    case 'LEADER':
      return addPolyline(path, entity.vertices, false, localBounds);
    case 'HATCH':
      return addHatchBoundary(path, entity, localBounds);
    default:
      return false;
  }
}

function cleanCadText(value) {
  return String(value ?? '')
    .replace(/\\U\+([0-9A-Fa-f]{4})/g, (_, hex) => {
      try { return String.fromCodePoint(Number.parseInt(hex, 16)); } catch { return '▯'; }
    })
    .replace(/\\P/gi, '\n')
    .replace(/\\~/g, ' ')
    .replace(/%%d/gi, '°')
    .replace(/%%p/gi, '±')
    .replace(/%%c/gi, 'Ø')
    .replace(/\\[A-Za-z][^;]*;/g, '')
    .replace(/[{}]/g, '')
    .trim();
}

function textFromEntity(entity, matrix) {
  const insertionPoint = entity.type === 'MTEXT' ? entity.insertionPoint : entity.startPoint;
  if (!insertionPoint || !entity.text) return null;
  const hasAlignmentPoint = entity.type !== 'MTEXT'
    && entity.endPoint
    && Number.isFinite(entity.endPoint.x)
    && Number.isFinite(entity.endPoint.y)
    && (entity.halign || entity.valign)
    && (entity.endPoint.x !== 0 || entity.endPoint.y !== 0);
  const point = hasAlignmentPoint ? entity.endPoint : insertionPoint;
  const transformed = matrix ? matrix.transformPoint(point) : point;
  const fastPoint = matrix ? matrix.transformPoint(insertionPoint) : insertionPoint;
  const matrixScaleX = matrix ? Math.hypot(matrix.a, matrix.b) : 1;
  const matrixScaleY = matrix ? Math.hypot(matrix.c, matrix.d) : 1;
  const matrixRotation = matrix ? Math.atan2(matrix.b, matrix.a) : 0;
  return {
    text: cleanCadText(entity.text),
    x: transformed.x,
    y: transformed.y,
    fastX: fastPoint.x,
    fastY: fastPoint.y,
    // MTEXT carries the extents calculated by the CAD application. Retain them
    // so the browser can preserve its visual footprint even when its fallback
    // font has different glyph metrics.
    extentWidth: entity.type === 'MTEXT' && Number.isFinite(entity.extentsWidth) && entity.extentsWidth > 0
      ? entity.extentsWidth * matrixScaleX
      : null,
    extentHeight: entity.type === 'MTEXT' && Number.isFinite(entity.extentsHeight) && entity.extentsHeight > 0
      ? entity.extentsHeight * matrixScaleY
      : null,
    height: Math.max(Math.abs(entity.textHeight || 1) * matrixScaleY, 1e-9),
    rotation: (entity.rotation || 0) + matrixRotation,
    type: entity.type,
    halign: entity.halign || 0,
    valign: entity.valign || 0,
    attachmentPoint: entity.attachmentPoint || 1,
    widthFactor: entity.xScale || 1,
    generationFlag: entity.generationFlag || 0,
    styleName: entity.styleName || 'STANDARD',
    style: colorStyleForEntity(entity),
  };
}

function transformTextItem(item, matrix, style) {
  const precise = matrix.transformPoint(item);
  const fast = matrix.transformPoint({ x: item.fastX, y: item.fastY });
  const matrixScaleX = Math.hypot(matrix.a, matrix.b);
  const matrixScaleY = Math.hypot(matrix.c, matrix.d);
  return {
    ...item,
    x: precise.x,
    y: precise.y,
    fastX: fast.x,
    fastY: fast.y,
    height: item.height * matrixScaleY,
    extentWidth: item.extentWidth == null ? null : item.extentWidth * matrixScaleX,
    extentHeight: item.extentHeight == null ? null : item.extentHeight * matrixScaleY,
    widthFactor: item.widthFactor * matrixScaleX / Math.max(matrixScaleY, 1e-9),
    rotation: item.rotation + Math.atan2(matrix.b, matrix.a),
    style,
  };
}

function blockKeyForBatch(batch) {
  return batch.blockHandle ? `handle:${batch.blockHandle}` : `name:${batch.blockName}`;
}

function blockKeyForReference(reference) {
  if (reference?.blockHandle) return `handle:${reference.blockHandle}`;
  // An INSERT whose block reference is missing (empty name, no handle) is
  // unresolved: substituting whatever anonymous definition happens to share
  // the empty name rendered a giant pink frame across the sheet, because
  // that definition's coordinates are thousands of units wide and these
  // inserts carry ordinary symbol scales. Render nothing for them instead.
  if (!reference?.name) return null;
  return `name:${reference.name}`;
}

function ensureBlock(batch) {
  let block = blocks.get(blockKeyForBatch(batch));
  if (!block) {
    block = {
      basePoint: batch.basePoint,
      directPaths: freshPathMap(),
      directBounds: freshBoundsMap(),
      directTexts: [],
      references: [],
      materialized: null,
    };
    blocks.set(blockKeyForBatch(batch), block);
  }
  return block;
}

function consumeBlockBatch(batch) {
  const block = ensureBlock(batch);
  for (const entity of batch.entities) {
    const stage = stageForEntity(entity);
    if (isEntityHidden(entity, stage !== 'text')) continue;
    if (stage === 'reference' || entity.type === 'DIMENSION') {
      block.references.push(entity);
    } else if (stage === 'text') {
      const item = textFromEntity(entity);
      if (item) block.directTexts.push(item);
    } else if (block.directPaths[stage]) {
      addGeometry(styledPath(block.directPaths, stage, colorStyleForEntity(entity)), entity, block.directBounds[stage]);
    } else {
      unsupportedCount += 1;
    }
  }
}

function consumeModelBatch(batch) {
  const paths = freshPathMap();
  const localBounds = freshBoundsMap();
  const directTexts = [];
  for (const entity of batch.entities) {
    const stage = stageForEntity(entity);
    if (isEntityHidden(entity, stage !== 'text')) continue;
    if (stage === 'reference' || entity.type === 'DIMENSION') pendingReferences.push(entity);
    else if (stage === 'text') {
      const item = textFromEntity(entity);
      if (item) directTexts.push(item);
    } else if (paths[stage]) {
      const entityBounds = emptyBounds();
      if (addGeometry(styledPath(paths, stage, colorStyleForEntity(entity)), entity, entityBounds)) {
        includeBounds(localBounds[stage], entityBounds);
        if (Number.isFinite(entityBounds.minX)) fitSamples.push(entityBounds);
      } else unsupportedCount += 1;
    } else unsupportedCount += 1;
  }
  for (const stage of STAGES) {
    if (stage.key === 'text') continue;
    if (Number.isFinite(localBounds[stage.key].minX)) {
      for (const [style, path] of paths[stage.key]) stagePaths.get(stage.key).push({ style, path });
      includeBounds(bounds, localBounds[stage.key]);
      if (stage.key === 'outline') batchBounds.push({ ...localBounds[stage.key] });
    }
  }
  textItems.push(...directTexts);
  if (!firstPaintAt && Number.isFinite(localBounds.outline.minX)) {
    firstPaintAt = performance.now();
    fitView();
  }
  scheduleRender();
}

function consumeBatch(batch) {
  if (batch.kind === 'layers') {
    layerColors = new Map((batch.layers ?? []).map((layer) => [layer.name, layer]));
    hiddenLayerNames = new Set(['defpoints']);
    for (const layer of batch.layers ?? []) {
      if (layer.off || layer.frozen) hiddenLayerNames.add(String(layer.name || '').trim().toLowerCase());
    }
    return;
  }
  entityCount += batch.entities.length;
  if (batch.kind === 'block') consumeBlockBatch(batch);
  else consumeModelBatch(batch);
  metrics.textContent = t('entityCount', { count: entityCount.toLocaleString() });
}

function ocsBasis2d(extrusionDirection) {
  const nx = Number(extrusionDirection?.x);
  const ny = Number(extrusionDirection?.y);
  const nz = Number(extrusionDirection?.z);
  const length = Math.hypot(nx, ny, nz);
  const normal = length > 1e-12
    ? { x: nx / length, y: ny / length, z: nz / length }
    : { x: 0, y: 0, z: 1 };

  // Build the AutoCAD OCS basis with X/Y/Z preserving a right-handed
  // coordinate system. For the normal plan case (0,0,1), this MUST be
  // exactly X=(1,0,0), Y=(0,1,0); otherwise every INSERT is rotated 90°.
  let ax;
  if (Math.abs(normal.x) < 1 / 64 && Math.abs(normal.y) < 1 / 64) {
    ax = {
      x: normal.z >= 0 ? 1 : -1,
      y: 0,
      z: 0,
    };
  } else {
    const xy = Math.hypot(normal.x, normal.y);
    ax = {
      x: -normal.y / xy,
      y: normal.x / xy,
      z: 0,
    };
  }

  // OCS Y = normal × OCS X.
  const ay = {
    x: normal.y * ax.z - normal.z * ax.y,
    y: normal.z * ax.x - normal.x * ax.z,
    z: normal.x * ax.y - normal.y * ax.x,
  };
  return { ax, ay };
}

function referenceMatrices(entity, block) {
  const base = {
    x: Number(block?.basePoint?.x) || 0,
    y: Number(block?.basePoint?.y) || 0,
  };
  const basis = ocsBasis2d(entity.extrusionDirection);
  const insertion = {
    x: Number(entity.insertionPoint?.x) || 0,
    y: Number(entity.insertionPoint?.y) || 0,
  };
  const matrices = [];
  const rows = Math.max(1, Math.min(entity.rowCount || 1, 100));
  const columns = Math.max(1, Math.min(entity.columnCount || 1, 100));
  const rotation = (entity.rotation || 0) * 180 / Math.PI;
  const scaleX = entity.xScale || 1;
  const scaleY = entity.yScale || 1;

  // OCS -> WCS affine basis. For the normal DWG case (0,0,1) this
  // is the identity matrix, so ordinary 2D plan drawings are unchanged.
  const basisMatrix = new DOMMatrix([
    basis.ax.x, basis.ax.y,
    basis.ay.x, basis.ay.y,
    0, 0,
  ]);

  if (entity.type === 'DIMENSION') {
    return [basisMatrix
      .translate(-base.x, -base.y)];
  }

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const offsetX = column * (Number(entity.columnSpacing) || 0);
      const offsetY = row * (Number(entity.rowSpacing) || 0);
      matrices.push(
        basisMatrix
          .translate(insertion.x + offsetX, insertion.y + offsetY)
          .rotate(rotation)
          .scale(scaleX, scaleY)
          .translate(-base.x, -base.y),
      );
    }
  }
  return matrices;
}

function materializeBlock(name, stack = new Set()) {
  const block = blocks.get(name);
  if (!block) return null;
  if (block.materialized) return block.materialized;
  if (stack.has(name)) return null;
  stack.add(name);
  const result = {
    paths: Object.fromEntries(Object.entries(block.directPaths).map(([key, paths]) => [key, new Map([...paths].map(([style, path]) => [style, new Path2D(path)]))])),
    bounds: Object.fromEntries(Object.entries(block.directBounds).map(([key, value]) => [key, { ...value }])),
    texts: block.directTexts.map((item) => ({ ...item })),
  };
  for (const reference of block.references) {
    if (isEntityHidden(reference)) continue;
    const childKey = blockKeyForReference(reference);
    const childBlock = childKey ? blocks.get(childKey) : null;
    const child = childKey ? materializeBlock(childKey, stack) : null;
    if (!child || !childBlock) continue;
    for (const matrix of referenceMatrices(reference, childBlock)) {
      if (reference.type === 'DIMENSION') {
        for (const stage of ['outline', 'curves', 'annotation']) {
          for (const [style, path] of child.paths[stage]) appendStyledPath(result.paths.annotation, path, matrix, inheritColorStyle(style, reference));
          includeBounds(result.bounds.annotation, child.bounds[stage], matrix);
        }
      } else {
        for (const stage of STAGES) {
          if (stage.key === 'text') continue;
          for (const [style, path] of child.paths[stage.key]) appendStyledPath(result.paths[stage.key], path, matrix, inheritColorStyle(style, reference));
          includeBounds(result.bounds[stage.key], child.bounds[stage.key], matrix);
        }
      }
      for (const item of child.texts) {
        result.texts.push(transformTextItem(item, matrix, inheritColorStyle(item.style, reference)));
      }
    }
  }
  stack.delete(name);
  block.materialized = result;
  return result;
}

function appendReference(reference, chunkPaths, chunkBounds, chunkTexts) {
  if (isEntityHidden(reference)) return;
  const sourceKey = blockKeyForReference(reference);
  const sourceBlock = sourceKey ? blocks.get(sourceKey) : null;
  const block = sourceKey ? materializeBlock(sourceKey) : null;
  if (!block || !sourceBlock) {
    unresolvedCount += 1;
    return;
  }
  const correction = topLevelPlacementCorrections?.get(reference) || { x: 0, y: 0 };
  for (const baseMatrix of referenceMatrices(reference, sourceBlock)) {
    // The correction is appended after the normal INSERT coordinates, so the
    // whole reference (including every equipment symbol and text) moves together.
    const matrix = (correction.x || correction.y)
      ? baseMatrix.translate(correction.x, correction.y)
      : baseMatrix;
    const referenceBounds = emptyBounds();
    if (reference.type === 'DIMENSION') {
      for (const sourceStage of ['outline', 'curves', 'annotation']) {
        for (const [style, path] of block.paths[sourceStage]) appendStyledPath(chunkPaths.annotation, path, matrix, inheritColorStyle(style, reference));
        includeBounds(chunkBounds.annotation, block.bounds[sourceStage], matrix);
        includeBounds(referenceBounds, block.bounds[sourceStage], matrix);
      }
    } else {
      for (const stage of STAGES) {
        if (stage.key === 'text') continue;
        for (const [style, path] of block.paths[stage.key]) appendStyledPath(chunkPaths[stage.key], path, matrix, inheritColorStyle(style, reference));
        includeBounds(chunkBounds[stage.key], block.bounds[stage.key], matrix);
        includeBounds(referenceBounds, block.bounds[stage.key], matrix);
      }
    }
    if (Number.isFinite(referenceBounds.minX)) fitSamples.push(referenceBounds);
    for (const item of block.texts) {
      chunkTexts.push(transformTextItem(item, matrix, inheritColorStyle(item.style, reference)));
    }
  }
}

function transformedReferenceBounds(reference) {
  const sourceKey = blockKeyForReference(reference);
  const sourceBlock = sourceKey ? blocks.get(sourceKey) : null;
  const block = sourceBlock ? materializeBlock(sourceKey) : null;
  if (!block || !sourceBlock) return null;

  const result = emptyBounds();
  for (const matrix of referenceMatrices(reference, sourceBlock)) {
    for (const stage of STAGES) {
      if (stage.key === 'text') continue;
      includeBounds(result, block.bounds[stage.key], matrix);
    }
  }
  return Number.isFinite(result.minX) ? result : null;
}

function prepareTopLevelPlacementCorrections() {
  topLevelPlacementCorrections = new Map();

  const candidates = [];
  for (const reference of pendingReferences) {
    if (isEntityHidden(reference)) continue;
    const box = transformedReferenceBounds(reference);
    if (!box) continue;
    const width = Math.max(0, box.maxX - box.minX);
    const height = Math.max(0, box.maxY - box.minY);
    const area = width * height;
    if (!(area > 0)) continue;
    candidates.push({
      reference,
      box,
      area,
      centerX: (box.minX + box.maxX) / 2,
      centerY: (box.minY + box.maxY) / 2,
      span: Math.max(width, height),
    });
  }

  if (candidates.length < 2) return;

  // Ignore ordinary small symbols. We are looking for the two large drawing
  // bodies that became separated after the coordinate change.
  const largestArea = Math.max(...candidates.map((item) => item.area));
  const large = candidates.filter((item) => item.area >= largestArea * 0.01);
  if (large.length < 2) return;

  let bestPair = null;
  let bestScore = -Infinity;
  for (let i = 0; i < large.length; i += 1) {
    for (let j = i + 1; j < large.length; j += 1) {
      const a = large[i];
      const b = large[j];
      const dx = b.centerX - a.centerX;
      const dy = b.centerY - a.centerY;
      const distance = Math.hypot(dx, dy);
      const minArea = Math.min(a.area, b.area);
      const areaRatio = minArea / Math.max(a.area, b.area);
      const span = Math.max(a.span, b.span, 1);

      // The faulty placement in this drawing puts one large body to the
      // upper-left of the other. Prefer exactly that diagonal relationship.
      const diagonal = dx > 0 && dy < 0 ? 2 : 1;
      const separation = distance / span;
      if (separation < 1.5) continue;

      const score = minArea * areaRatio * separation * diagonal;
      if (score > bestScore) {
        bestScore = score;
        bestPair = [a, b];
      }
    }
  }

  if (!bestPair) return;

  const [a, b] = bestPair;
  const source = a.centerX <= b.centerX ? a : b;
  const target = source === a ? b : a;

  // This is the requested coordinate operation: translate the entire left
  // drawing so its world-space center lands on the right drawing's center.
  // Rotation, scale, base point and all child symbols remain untouched.
  topLevelPlacementCorrections.set(source.reference, {
    x: target.centerX - source.centerX,
    y: target.centerY - source.centerY,
  });
}

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

async function resolveReferences(generation) {
  prepareTopLevelPlacementCorrections();
  const chunkSize = 250;
  for (let offset = 0; offset < pendingReferences.length; offset += chunkSize) {
    if (generation !== loadGeneration) return false;
    const chunkPaths = freshPathMap();
    const chunkBounds = freshBoundsMap();
    const chunkTexts = [];
    for (const reference of pendingReferences.slice(offset, offset + chunkSize)) appendReference(reference, chunkPaths, chunkBounds, chunkTexts);
    for (const stage of STAGES) {
      if (stage.key === 'text') continue;
      if (Number.isFinite(chunkBounds[stage.key].minX)) {
        for (const [style, path] of chunkPaths[stage.key]) stagePaths.get(stage.key).push({ style, path });
        includeBounds(bounds, chunkBounds[stage.key]);
        if (stage.key === 'outline') batchBounds.push({ ...chunkBounds[stage.key] });
      }
    }
    textItems.push(...chunkTexts);
    setStatus('combiningBlocks');
    scheduleRender();
    await nextFrame();
  }
  return true;
}

async function revealStages(generation, timing, summary) {
  if (!(await resolveReferences(generation)) || generation !== loadGeneration) return;
  // All references are resolved now: lock the sheet-body bounds so the
  // initial framing and every later Fit press use identical bounds.
  fitView({ lockSheet: true });
  for (let index = 1; index < STAGES.length; index += 1) {
    if (generation !== loadGeneration) return;
    const stage = STAGES[index];
    visibleStages.add(stage.key);
    setStatus('showingStage', { stage: t(stage.labelKey) });
    scheduleRender();
    await nextFrame();
    if (stage.key === 'text') {
      await new Promise((resolve) => setTimeout(resolve, 180));
      if (generation !== loadGeneration) return;
      setStatus('correctingText');
      textLayoutMode = 'precise';
      scheduleRender();
      await nextFrame();
    }
    await new Promise((resolve) => setTimeout(resolve, 120));
  }
  if (textItems.length && generation === loadGeneration) {
    setStatus('loadingFonts');
    try {
      if (!fontEngine) {
        const { CadFontEngine } = await import('./font-engine.js?v=20260818-fonts-2');
        fontEngine = new CadFontEngine({ dataBaseUrl: configuredDataBaseUrl });
      }
      await fontEngine.prepare(textItems, summary.textStyles ?? []);
      if (generation !== loadGeneration) return;
      window.cadViewerFontState = fontEngine.snapshot();
      setStatus('renderingFonts');
      textLayoutMode = 'font';
      fontEngine.state.rerendered = true;
      window.cadViewerFontState = fontEngine.snapshot();
      scheduleRender();
      await nextFrame();
    } catch (error) {
      console.warn('字体加载失败，继续使用系统字体。', error);
      window.cadViewerFontState = {
        ...(fontEngine?.snapshot?.() ?? { dataBaseUrl: configuredDataBaseUrl }),
        fatalError: error instanceof Error ? error.message : String(error),
      };
    }
  }
  const seconds = ((performance.now() - openedAt) / 1000).toFixed(2);
  const parseSeconds = (timing.totalMs / 1000).toFixed(2);
  const remainder = unsupportedCount + unresolvedCount;
  setStatus('completed', {
    seconds,
    parseSeconds,
    remainder: remainder ? t('unsupported', { count: remainder.toLocaleString() }) : '',
  });
  drawingComplete = true;
  notifyParentReady();
  finishDrawingLoad();
  bindCanvasInteractions();
  openButton.disabled = false;
}

function notifyParentReady() {
  try { window.parent?.postMessage({ type: 'cad-viewer-ready' }, '*'); } catch { /* not embedded */ }
}

// The embedding page may register its message listener after this viewer
// already finished loading; answer its pings so readiness is never lost.
window.addEventListener('message', (event) => {
  if (event.data?.type === 'cad-viewer-ping' && drawingComplete) notifyParentReady();
  // The embedding page's capture buttons must photograph THIS viewer (the
  // sub-drawing on screen), through the exact same code as the full
  // viewer's camera button. They previously exported a stale legacy SVG.
  if (event.data?.type === 'cad-viewer-capture') {
    captureCurrentDrawing().catch((error) => console.error(error));
  }
  if (event.data?.type === 'cad-viewer-share') {
    shareCurrentDrawingFromViewer().catch((error) => console.error(error));
  }
});

function resize() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.round(rect.width * ratio));
  canvas.height = Math.max(1, Math.round(rect.height * ratio));
  modelViewer.resize();
  interactionCache = undefined;
  interactionCacheCamera = undefined;
  // The embedded pane can settle to its final size after the first fit;
  // refit on resize while the user has not moved the camera themselves.
  if (activeRenderer === 'cad' && lastFitCamera && camera
    && Math.abs(camera.scale - lastFitCamera.scale) < 1e-12
    && Math.abs(camera.x - lastFitCamera.x) < 0.5
    && Math.abs(camera.y - lastFitCamera.y) < 0.5
    && Number.isFinite(bounds?.minX)) {
    fitView();
    return;
  }
  scheduleRender();
}

function robustFitBounds() {
  // Fit the sheet, not stray entities: a handful of visible items far
  // outside the drawing (or one huge frame) used to inflate the bounds so
  // the sheet rendered tiny in a corner, and zooming around the empty
  // screen centre then pushed it out of view. Per-item samples let the
  // dense body of the drawing define the fit; nearby edge content is
  // pulled back in, only far outliers stay outside the initial view
  // (they remain reachable by panning or zooming out).
  const samples = (fitSamples ?? []).filter((item) => Number.isFinite(item.minX) && Number.isFinite(item.maxX)
    && Number.isFinite(item.minY) && Number.isFinite(item.maxY));
  if (samples.length < 50) return bounds;
  const xs = samples.flatMap((item) => [item.minX, item.maxX]).sort((a, b) => a - b);
  const ys = samples.flatMap((item) => [item.minY, item.maxY]).sort((a, b) => a - b);
  const percentile = (values, fraction) => values[Math.min(values.length - 1, Math.floor(values.length * fraction))];
  let candidate = {
    minX: percentile(xs, 0.005), maxX: percentile(xs, 0.995),
    minY: percentile(ys, 0.005), maxY: percentile(ys, 0.995),
  };
  const fullWidth = bounds.maxX - bounds.minX;
  const fullHeight = bounds.maxY - bounds.minY;
  // Normal drawing: the dense body already spans the sheet, fit it all.
  if (candidate.maxX - candidate.minX > fullWidth * 0.85
    && candidate.maxY - candidate.minY > fullHeight * 0.85) return bounds;
  // Grow back over any content adjoining the dense body, twice, so real
  // edge substations are not cropped; distant strays stay excluded.
  for (let pass = 0; pass < 2; pass += 1) {
    const growX = (candidate.maxX - candidate.minX) * 0.25;
    const growY = (candidate.maxY - candidate.minY) * 0.25;
    const grown = emptyBounds();
    for (const item of samples) {
      if (item.maxX < candidate.minX - growX || item.minX > candidate.maxX + growX
        || item.maxY < candidate.minY - growY || item.minY > candidate.maxY + growY) continue;
      includeBounds(grown, item);
    }
    if (!Number.isFinite(grown.minX)) break;
    candidate = grown;
  }
  return candidate;
}

function fitView({ lockSheet = false } = {}) {
  if (activeRenderer === 'model') {
    modelViewer.fit();
    fitButton.disabled = false;
    return;
  }
  if (!Number.isFinite(bounds?.minX)) return;
  // One shared path for the initial framing and the Fit button: once the
  // sheet bounds are locked, Fit restores that exact framing (recomputed
  // only against the current canvas size), never a fresh bounds estimate.
  let target = sheetFitBounds;
  if (lockSheet || !target) {
    target = robustFitBounds();
    if (lockSheet) sheetFitBounds = { ...target };
  }
  // A Fit press must render the real drawing at the fitted camera, not a
  // scaled fast-interaction preview of the previous camera, and the canvas
  // bitmap must match its CSS size before framing against clientWidth.
  interactionSequence += 1;
  clearTimeout(wheelStopTimer);
  if (fastInteractionActive) {
    fastInteractionActive = false;
    if (interactionStatusRestore) status.textContent = interactionStatusRestore;
    interactionStatusRestore = '';
  }
  interactionCache = undefined;
  interactionCacheCamera = undefined;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const bitmapWidth = Math.max(1, Math.round(rect.width * ratio));
  const bitmapHeight = Math.max(1, Math.round(rect.height * ratio));
  if (canvas.width !== bitmapWidth || canvas.height !== bitmapHeight) {
    canvas.width = bitmapWidth;
    canvas.height = bitmapHeight;
  }
  const viewWidth = canvas.clientWidth || rect.width;
  const viewHeight = canvas.clientHeight || rect.height;
  const width = Math.max(target.maxX - target.minX, 1e-9);
  const height = Math.max(target.maxY - target.minY, 1e-9);
  camera.scale = Math.min(viewWidth / width, viewHeight / height) * 0.92;
  camera.x = viewWidth / 2 - (target.minX + target.maxX) / 2 * camera.scale;
  camera.y = viewHeight / 2 + (target.minY + target.maxY) / 2 * camera.scale;
  lastFitCamera = { ...camera };
  fitButton.disabled = false;
  scheduleRender();
}

function scheduleRender() {
  if (renderPending) return;
  renderPending = true;
  requestAnimationFrame(render);
}

function refreshInteractionCache() {
  if (!canvas.width || !canvas.height) return;
  if (!interactionCache) interactionCache = document.createElement('canvas');
  if (interactionCache.width !== canvas.width || interactionCache.height !== canvas.height) {
    interactionCache.width = canvas.width;
    interactionCache.height = canvas.height;
  }
  const cacheContext = interactionCache.getContext('2d', { alpha: false });
  cacheContext.setTransform(1, 0, 0, 1, 0, 0);
  cacheContext.drawImage(canvas, 0, 0);
  interactionCacheCamera = { ...camera };
}

function beginFastInteraction() {
  interactionSequence += 1;
  clearTimeout(wheelStopTimer);
  if (!drawingComplete || !interactionCache || !interactionCacheCamera) return false;
  if (!fastInteractionActive) interactionStatusRestore = status.textContent;
  fastInteractionActive = true;
  restoreStatusAfterRender = '';
  setStatus('fastPreview');
  return true;
}

function finishFastInteraction(sequence = interactionSequence) {
  if (!fastInteractionActive || sequence !== interactionSequence) return;
  setStatus('refining');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (!fastInteractionActive || sequence !== interactionSequence) return;
      fastInteractionActive = false;
      refineStartedAt = performance.now();
      scheduleRender();
    });
  });
}

function finishWheelInteractionSoon() {
  const sequence = interactionSequence;
  clearTimeout(wheelStopTimer);
  wheelStopTimer = setTimeout(() => finishFastInteraction(sequence), 160);
}

function renderInteractionPreview(ratio) {
  if (!fastInteractionActive || !interactionCache || !interactionCacheCamera) return false;
  if (interactionCache.width !== canvas.width || interactionCache.height !== canvas.height) return false;
  const scale = camera.scale / interactionCacheCamera.scale;
  const offsetX = (camera.x - interactionCacheCamera.x * scale) * ratio;
  const offsetY = (camera.y - interactionCacheCamera.y * scale) * ratio;
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.fillStyle = backgroundColor;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingEnabled = true;
  context.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  context.drawImage(interactionCache, 0, 0);
  context.restore();
  return true;
}

function renderTexts(ratio) {
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  for (const item of textItems) {
    const x = camera.x + (textLayoutMode === 'fast' ? item.fastX : item.x) * camera.scale;
    const y = camera.y - (textLayoutMode === 'fast' ? item.fastY : item.y) * camera.scale;
    const fontSize = Math.abs(item.height * camera.scale);
    if (fontSize < 2.5 || x < -200 || y < -200 || x > canvas.clientWidth + 200 || y > canvas.clientHeight + 200) continue;
    context.save();
    context.fillStyle = resolveCssColor(item.style);
    context.translate(x, y);
    context.rotate(-item.rotation);
    context.font = fontEngine
      ? fontEngine.canvasFontStack(item, fontSize)
      : `${Math.min(Math.max(fontSize, 3), 160)}px "Microsoft YaHei", sans-serif`;
    if (textLayoutMode === 'fast') {
      context.textAlign = 'left';
      context.textBaseline = 'alphabetic';
      item.text.split('\n').slice(0, 20).forEach((line, index) => {
        const lineY = index * fontSize * 1.2;
        if (!fontEngine?.drawShxLine(context, line, item, fontSize, lineY)) context.fillText(line, 0, lineY);
      });
    } else {
      const lines = item.text.split('\n').slice(0, 20);
      const isMText = item.type === 'MTEXT';
      const attachment = Number(item.attachmentPoint) || 1;
      const horizontal = isMText ? (attachment - 1) % 3 : Number(item.halign) || 0;
      const vertical = isMText ? Math.floor((attachment - 1) / 3) : Number(item.valign) || 0;
      context.textAlign = horizontal === 1 || horizontal === 4 ? 'center' : horizontal === 2 ? 'right' : 'left';
      context.textBaseline = isMText ? 'top' : (vertical === 1 ? 'bottom' : vertical === 2 ? 'middle' : vertical === 3 ? 'top' : 'alphabetic');
      const measuredWidths = lines.map((line) => context.measureText(line).width);
      const measuredWidth = Math.max(...measuredWidths, 0);
      const firstMetrics = context.measureText(lines[0] || 'M');
      const inkHeight = Math.max(
        firstMetrics.actualBoundingBoxAscent + firstMetrics.actualBoundingBoxDescent,
        fontSize * 0.8,
      );
      const boundedHeight = isMText && Number.isFinite(item.extentHeight)
        ? item.extentHeight * camera.scale
        : null;
      const lineHeight = lines.length > 1 && boundedHeight && boundedHeight >= inkHeight
        ? Math.max(inkHeight, (boundedHeight - inkHeight) / (lines.length - 1))
        : fontSize * 1.2;
      const totalHeight = lines.length > 1 ? (lines.length - 1) * lineHeight + inkHeight : inkHeight;
      const yOffset = isMText ? (vertical === 1 ? -totalHeight / 2 : vertical === 2 ? -totalHeight : 0) : 0;
      const widthFactor = Math.max(0.01, Math.abs(Number(item.widthFactor) || 1));
      const extentScaleX = isMText && Number.isFinite(item.extentWidth) && measuredWidth > 0
        ? Math.max(0.25, Math.min(4, item.extentWidth * camera.scale / measuredWidth))
        : 1;
      const mirrorX = Number(item.generationFlag) & 2 ? -1 : 1;
      const mirrorY = Number(item.generationFlag) & 4 ? -1 : 1;
      context.scale(widthFactor * extentScaleX * mirrorX, mirrorY);
      lines.forEach((line, index) => {
        const lineY = yOffset + index * lineHeight;
        if (!fontEngine?.drawShxLine(context, line, item, fontSize, lineY)) context.fillText(line, 0, lineY);
      });
    }
    context.restore();
  }
}

let searchHighlightState = { query: '', matches: [], currentIndex: -1 };

function renderSearchHighlights(ratio) {
  const state = searchHighlightState;
  if (!state?.matches?.length || activeRenderer !== 'cad') return;
  state.matches.forEach((item, index) => {
    if (!Number.isFinite(item.x) || !Number.isFinite(item.y)) return;
    const width = Math.max(Number(item.extentWidth) || 0, (Number(item.height) || 1) * Math.max(String(item.text || '').length, 4));
    const height = Math.max(Number(item.extentHeight) || 0, (Number(item.height) || 1) * 4);
    const radius = Math.max(width, height) * 0.72;
    context.save();
    context.beginPath();
    context.arc(item.x, item.y, radius, 0, Math.PI * 2);
    context.strokeStyle = index === state.currentIndex ? '#ff3333' : '#ff5555';
    context.lineWidth = (index === state.currentIndex ? 3.2 : 2.1) / Math.max(camera.scale, 1e-9);
    context.globalAlpha = index === state.currentIndex ? 1 : 0.78;
    context.stroke();
    context.restore();
  });
}

function render() {
  renderPending = false;
  const ratio = renderRatioOverride ?? Math.min(devicePixelRatio || 1, 2);
  if (renderInteractionPreview(ratio)) return;
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.fillStyle = backgroundColor;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.setTransform(camera.scale * ratio, 0, 0, -camera.scale * ratio, camera.x * ratio, camera.y * ratio);
  context.lineWidth = 1 / Math.max(camera.scale, 1e-9);
  for (const stage of STAGES) {
    if (stage.key === 'text' || !visibleStages.has(stage.key)) continue;
    for (const { style, path } of stagePaths.get(stage.key)) {
      context.strokeStyle = resolveCssColor(style);
      context.stroke(path);
    }
  }
  renderSearchHighlights(ratio);
  context.restore();
  if (visibleStages.has('text')) renderTexts(ratio);
  refreshInteractionCache();
  if (restoreStatusAfterRender) {
    status.textContent = restoreStatusAfterRender;
    restoreStatusAfterRender = '';
  }
  if (refineStartedAt) {
    const seconds = ((performance.now() - refineStartedAt) / 1000).toFixed(2);
    setStatus('refineComplete', { seconds });
    refineStartedAt = 0;
  }
}

async function openCadBuffer(name, buffer) {
  activateRenderer('cad');
  modelViewer.cancelImport();
  beginDrawingLoad();
  resetViewer();
  const generation = loadGeneration;
  openButton.disabled = true;
  setLoading(true);
  openedAt = performance.now();
  setStatus('reading', { name });
  worker = new Worker('./parser-worker.js?v=20261220-sector-hidden-default-1', { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (generation !== loadGeneration) return;
    if (data.type === 'phase') setStatus(data.phase === 'decode' ? 'decoding' : 'initializingParser');
    if (data.type === 'batch') {
      consumeBatch(data.batch);
      hasOpenedFile = true;
      setLoading(false);
      setStatus('loadingOutline');
    }
    if (data.type === 'done') {
      layerColors = new Map((data.summary.layers ?? []).map((layer) => [layer.name, layer]));
      hasOpenedFile = true;
      document.title = name;
      revealStages(generation, data.timing, data.summary);
    }
    if (data.type === 'error') {
      setStatus('openFailed', { message: `${data.message}${data.errorCode === 'worker_oom' ? '（内存不足）' : ''}` });
      openButton.disabled = false;
      setLoading(false);
      finishDrawingLoad();
    }
  };
  worker.onerror = (event) => {
    setStatus('workerError', { message: event.message });
    openButton.disabled = false;
    setLoading(false);
    finishDrawingLoad();
  };
  worker.postMessage({ type: 'open', buffer }, [buffer]);
}

async function openModelBuffer(name, buffer, format) {
  beginDrawingLoad();
  worker?.terminate();
  worker = undefined;
  modelViewer.cancelImport();
  modelViewer.clear();
  loadGeneration += 1;
  const generation = loadGeneration;
  activateRenderer('model');
  openButton.disabled = true;
  fitButton.disabled = true;
  drawingComplete = false;
  metrics.textContent = '';
  setLoading(true);
  openedAt = performance.now();
  setStatus('reading', { name });

  let information;
  if (format === 'stl') {
    information = modelViewer.loadStl(buffer);
  } else {
    setStatus('modelParsing', { format: format.toUpperCase() });
    information = await modelViewer.importOcct(
      buffer,
      format,
      './vendor/occt-import-js/occt-import-js-worker.js?v=20260826-stp-history-fix-1',
    );
  }
  if (generation !== loadGeneration) return;

  const formatDimension = (value) => Number(value).toFixed(value >= 100 ? 1 : 2);
  const seconds = ((performance.now() - openedAt) / 1000).toFixed(2);
  hasOpenedFile = true;
  drawingComplete = true;
  document.title = name;
  setLoading(false);
  setStatus('modelCompleted', { seconds });
  metrics.textContent = t('modelMetrics', {
    count: information.triangles.toLocaleString(),
    x: formatDimension(information.dimensions.x),
    y: formatDimension(information.dimensions.y),
    z: formatDimension(information.dimensions.z),
  });
  finishDrawingLoad();
  setDrawingInteractionControls(true);
  fitButton.disabled = false;
  openButton.disabled = false;
}

async function openDrawingBuffer(name, buffer) {
  const extension = String(name).split('.').pop().toLowerCase();
  if (CAD_EXTENSIONS.has(extension)) {
    return openCadBuffer(name, buffer);
  }
  const modelFormat = MODEL_FORMATS.get(extension);
  if (modelFormat) {
    return openModelBuffer(name, buffer, modelFormat);
  }
  throw new Error(t('unsupportedFormat', { extension: extension || '?' }));
}

async function openFile(file) {
  try {
    window.cadViewerDrawingList?.openLocal(file.name);
    await openDrawingBuffer(file.name, await file.arrayBuffer());
  } catch (error) {
    if (error?.name === 'AbortError') return;
    setStatus('openFailed', { message: error instanceof Error ? error.message : String(error) });
    openButton.disabled = false;
    setLoading(false);
    finishDrawingLoad();
  }
}

async function openUrl(url) {
  const name = decodeURIComponent(new URL(url, window.location.href).pathname.split('/').pop() || t('drawingFile'));
  try {
    window.cadViewerDrawingList?.openUrl(url);
    setLoading(true);
    setStatus('downloading', { name });
    const response = await fetch(url);
    if (!response.ok) {
      const message = t('historyPathUnavailable', { name });
      setStatus('openFailed', { message });
      window.alert(message);
      return;
    }
    await openDrawingBuffer(name, await response.arrayBuffer());
  } catch (error) {
    if (error?.name === 'AbortError') return;
    setStatus('openFailed', { message: error instanceof Error ? error.message : String(error) });
    openButton.disabled = false;
    setLoading(false);
    finishDrawingLoad();
  }
}

function onCanvasWheel(event) {
  event.preventDefault();
  const usingFastPreview = beginFastInteraction();
  const factor = Math.exp(-event.deltaY * 0.001);
  const worldX = (event.offsetX - camera.x) / camera.scale;
  const worldY = (camera.y - event.offsetY) / camera.scale;
  camera.scale = Math.max(1e-8, Math.min(1e8, camera.scale * factor));
  camera.x = event.offsetX - worldX * camera.scale;
  camera.y = event.offsetY + worldY * camera.scale;
  scheduleRender();
  if (usingFastPreview) finishWheelInteractionSoon();
}

function zoomBy(factor) {
  if (activeRenderer === 'model') {
    modelViewer.zoomBy(factor);
    return;
  }
  if (!canvasInteractionsBound || !camera) return;
  const centerX = canvas.clientWidth / 2;
  const centerY = canvas.clientHeight / 2;
  const worldX = (centerX - camera.x) / camera.scale;
  const worldY = (camera.y - centerY) / camera.scale;
  camera.scale = Math.max(1e-8, Math.min(1e8, camera.scale * factor));
  camera.x = centerX - worldX * camera.scale;
  camera.y = centerY + worldY * camera.scale;
  scheduleRender();
}

function onCanvasPointerDown(event) {
  if (event.pointerType === 'touch') {
    event.preventDefault();
    touchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);

    if (touchPointers.size === 1) {
      drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, cameraX: camera.x, cameraY: camera.y };
      beginFastInteraction();
      canvas.classList.add('dragging');
      return;
    }

    const [first, second] = [...touchPointers.entries()].slice(0, 2);
    const rect = canvas.getBoundingClientRect();
    const centerX = (first[1].x + second[1].x) / 2 - rect.left;
    const centerY = (first[1].y + second[1].y) / 2 - rect.top;
    pinch = {
      pointerIds: [first[0], second[0]],
      distance: Math.hypot(second[1].x - first[1].x, second[1].y - first[1].y),
      scale: camera.scale,
      worldX: (centerX - camera.x) / camera.scale,
      worldY: (camera.y - centerY) / camera.scale,
    };
    drag = undefined;
    return;
  }

  if (interactionMode === 'zoom-window') {
    zoomWindowStart = { x: event.offsetX, y: event.offsetY };
    setZoomWindowBox(zoomWindowStart, zoomWindowStart);
    canvas.setPointerCapture(event.pointerId);
    return;
  }
  drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, cameraX: camera.x, cameraY: camera.y };
  beginFastInteraction();
  canvas.setPointerCapture(event.pointerId);
  canvas.classList.add('dragging');
}

function onCanvasPointerMove(event) {
  if (event.pointerType === 'touch' && touchPointers.has(event.pointerId)) {
    event.preventDefault();
    touchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pinch) {
      const first = touchPointers.get(pinch.pointerIds[0]);
      const second = touchPointers.get(pinch.pointerIds[1]);
      if (!first || !second) return;
      const rect = canvas.getBoundingClientRect();
      const centerX = (first.x + second.x) / 2 - rect.left;
      const centerY = (first.y + second.y) / 2 - rect.top;
      const distance = Math.hypot(second.x - first.x, second.y - first.y);
      const factor = pinch.distance > 0 ? distance / pinch.distance : 1;
      camera.scale = Math.max(1e-8, Math.min(1e8, pinch.scale * factor));
      camera.x = centerX - pinch.worldX * camera.scale;
      camera.y = centerY + pinch.worldY * camera.scale;
      scheduleRender();
      return;
    }
  }

  if (zoomWindowStart) {
    setZoomWindowBox(zoomWindowStart, { x: event.offsetX, y: event.offsetY });
    return;
  }
  if (!drag || drag.pointerId !== event.pointerId) return;
  camera.x = drag.cameraX + event.clientX - drag.x;
  camera.y = drag.cameraY + event.clientY - drag.y;
  scheduleRender();
}

function onCanvasPointerUp(event) {
  if (event.pointerType === 'touch') {
    event.preventDefault();
    touchPointers.delete(event.pointerId);
    pinch = undefined;

    const remaining = touchPointers.entries().next().value;
    if (remaining) {
      drag = {
        pointerId: remaining[0],
        x: remaining[1].x,
        y: remaining[1].y,
        cameraX: camera.x,
        cameraY: camera.y,
      };
      return;
    }

    drag = undefined;
    canvas.classList.remove('dragging');
    finishFastInteraction();
    return;
  }

  if (zoomWindowStart) {
    zoomToWindow(zoomWindowStart, { x: event.offsetX, y: event.offsetY });
    zoomWindowStart = undefined;
    zoomWindow.style.display = 'none';
    setInteractionMode('pan');
    return;
  }
  drag = undefined;
  canvas.classList.remove('dragging');
  finishFastInteraction();
}

function onCanvasPointerCancel(event) {
  if (event.pointerType === 'touch') {
    touchPointers.delete(event.pointerId);
    pinch = undefined;
    const remaining = touchPointers.entries().next().value;
    if (remaining) {
      drag = {
        pointerId: remaining[0],
        x: remaining[1].x,
        y: remaining[1].y,
        cameraX: camera.x,
        cameraY: camera.y,
      };
      return;
    }
  }
  drag = undefined;
  canvas.classList.remove('dragging');
  finishFastInteraction();
}

function bindCanvasInteractions() {
  if (canvasInteractionsBound) return;
  canvas.addEventListener('wheel', onCanvasWheel, { passive: false });
  canvas.addEventListener('pointerdown', onCanvasPointerDown);
  canvas.addEventListener('pointermove', onCanvasPointerMove);
  canvas.addEventListener('pointerup', onCanvasPointerUp);
  canvas.addEventListener('pointercancel', onCanvasPointerCancel);
  canvasInteractionsBound = true;
  setDrawingInteractionControls(true);
}

function releaseCanvasInteractions() {
  if (!canvasInteractionsBound) return;
  canvas.removeEventListener('wheel', onCanvasWheel);
  canvas.removeEventListener('pointerdown', onCanvasPointerDown);
  canvas.removeEventListener('pointermove', onCanvasPointerMove);
  canvas.removeEventListener('pointerup', onCanvasPointerUp);
  canvas.removeEventListener('pointercancel', onCanvasPointerCancel);
  canvasInteractionsBound = false;
  setDrawingInteractionControls(false);
  drag = undefined;
  touchPointers.clear();
  pinch = undefined;
  zoomWindowStart = undefined;
  zoomWindow.style.display = 'none';
  canvas.classList.remove('dragging');
}

openButton.addEventListener('click', () => fileInput.click());
centerOpenButton.addEventListener('click', () => fileInput.click());
toolOpenButton.addEventListener('click', () => fileInput.click());
toolPanButton.addEventListener('click', () => setInteractionMode('pan'));
toolFitButton.addEventListener('click', fitView);
toolZoomInButton.addEventListener('click', () => zoomBy(1.25));
toolZoomOutButton.addEventListener('click', () => zoomBy(0.8));
toolZoomWindowButton.addEventListener('click', () => setInteractionMode('zoom-window'));
toolSidebarButton.addEventListener('click', () => {
  setFileSidebarVisible(fileSidebarColumn.classList.contains('is-hidden'));
});
toolBackgroundButton.addEventListener('click', () => {
  if (activeRenderer === 'model') {
    modelBackgroundColor = modelBackgroundColor === '#090b0e'
      ? CREO_MODEL_BACKGROUND
      : '#090b0e';
    toolBackgroundButton.classList.toggle('is-active', modelBackgroundColor !== '#090b0e');
    modelViewer.setBackground(modelBackgroundColor);
    return;
  }
  backgroundColor = backgroundColor === '#090b0e' ? '#f8fafc' : '#090b0e';
  toolBackgroundButton.classList.toggle('is-active', backgroundColor !== '#090b0e');
  scheduleRender();
});
fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0];
  if (file) openFile(file);
  fileInput.value = '';
});
viewerPane.addEventListener('dragenter', (event) => {
  event.preventDefault();
  viewerPane.classList.add('is-file-dragging');
});
viewerPane.addEventListener('dragover', (event) => {
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
  viewerPane.classList.add('is-file-dragging');
});
viewerPane.addEventListener('dragleave', (event) => {
  if (!event.relatedTarget || !viewerPane.contains(event.relatedTarget)) {
    viewerPane.classList.remove('is-file-dragging');
  }
});
viewerPane.addEventListener('drop', (event) => {
  event.preventDefault();
  viewerPane.classList.remove('is-file-dragging');
  const file = event.dataTransfer?.files?.[0];
  if (file) openFile(file);
});
document.querySelector('#predefinedFileList').addEventListener('click', (event) => {
  const button = event.target.closest('.file-list-item');
  if (!button) return;
  const url = button.dataset.fileUrl;
  if (url) {
    openUrl(url);
    return;
  }
  if (button.dataset.localHistory === 'true') {
    const name = button.title || button.textContent || t('drawingFile');
    const message = t('localHistoryUnavailable', { name });
    setStatus('openFailed', { message });
    window.alert(message);
  }
});
fitButton.addEventListener('click', fitView);
canvas.addEventListener('pointerdown', onCanvasLoadingPointerDown);
canvas.addEventListener('wheel', onCanvasLoadingWheel, { passive: false });
window.addEventListener('resize', resize);
window.cadViewerSearch = function(query, occurrence = 0) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) {
    searchHighlightState = { query: '', matches: [], currentIndex: -1 };
    scheduleRender();
    return { found: false, count: 0 };
  }
  const pool = [];
  const add = (item) => { if (item && item.text) pool.push(item); };
  for (const item of textItems) add(item);
  for (const block of blocks.values()) {
    for (const item of (block.directTexts || [])) add(item);
  }
  const matches = pool.filter(item => String(item.text).toLowerCase().includes(q));
  if (!matches.length) {
    searchHighlightState = { query: q, matches: [], currentIndex: -1 };
    scheduleRender();
    return { found: false, count: 0 };
  }
  const index = Math.max(0, Math.min(Number(occurrence) || 0, matches.length - 1));
  const item = matches[index];
  searchHighlightState = {
    query: q,
    matches: matches.map(match => ({
      x: Number(match.x), y: Number(match.y), text: String(match.text || ''),
      height: Number(match.height) || 1, extentWidth: Number(match.extentWidth) || 0, extentHeight: Number(match.extentHeight) || 0,
    })),
    currentIndex: index,
  };
  const width = Math.max(item.extentWidth || item.height * Math.max(String(item.text).length, 4), item.height * 8);
  const height = Math.max(item.extentHeight || item.height * 4, item.height * 4);
  const targetScale = Math.min(canvas.clientWidth / width, canvas.clientHeight / height) * 0.35;
  camera.scale = Math.max(1e-8, Math.min(1e8, targetScale));
  camera.x = canvas.clientWidth / 2 - item.x * camera.scale;
  camera.y = canvas.clientHeight / 2 + item.y * camera.scale;
  scheduleRender();
  return {
    found: true,
    count: matches.length,
    index,
    text: item.text,
    x: item.x,
    y: item.y,
    results: searchHighlightState.matches.map((match, resultIndex) => ({
      index: resultIndex,
      text: match.text,
      x: match.x,
      y: match.y,
    })),
  };
};
window.cadViewerGetTextCount = function() {
  return textItems.length;
};

const initialFile = new URLSearchParams(window.location.search).get('file');
if (initialFile) {
  setTimeout(() => openUrl(initialFile), 0);
}

function closeCameraMenu() {
  const menu = document.querySelector('#toolCameraMenu');
  const button = document.querySelector('#toolCameraButton');
  if (menu) menu.hidden = true;
  if (button) {
    button.classList.remove('is-open');
    button.setAttribute('aria-expanded', 'false');
  }
}

function toggleCameraMenu() {
  const menu = document.querySelector('#toolCameraMenu');
  const button = document.querySelector('#toolCameraButton');
  if (!menu || !button) return;
  const open = menu.hidden;
  menu.hidden = !open;
  button.classList.toggle('is-open', open);
  button.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function detectCurrentFrameScreenBounds() {
  if (!canvas || !canvas.width || !canvas.height) return null;
  // The sub-drawing frame must ENCLOSE the centre of the current viewport.
  // The previous detector accepted any long cyan run anywhere on screen,
  // so a neighbouring frame's border could be picked and the camera
  // captured a different part of the sheet. Now a border only counts if
  // the cyan run passes through the centre column/row, and the four
  // borders must form a closed rectangle around the centre.
  const ratio = canvas.width / Math.max(canvas.clientWidth, 1);
  const px = Math.round(canvas.width / 2);
  const py = Math.round(canvas.height / 2);

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = image.data;
  const isFramePixel = (x, y) => {
    if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return false;
    const o = (y * canvas.width + x) * 4;
    const red = data[o], green = data[o + 1], blue = data[o + 2], alpha = data[o + 3];
    return alpha > 100 && red < 110 && green > 90 && blue > 115 &&
      green + blue > red * 2 + 120;
  };
  // Length of the contiguous cyan run through (x, y) along one axis,
  // tolerating 1px anti-aliasing gaps.
  const runThrough = (x, y, dx, dy) => {
    if (!isFramePixel(x, y)) return 0;
    let length = 1;
    for (const sign of [1, -1]) {
      let gap = 0;
      for (let step = 1; ; step += 1) {
        const nx = x + dx * sign * step, ny = y + dy * sign * step;
        if (nx < 0 || ny < 0 || nx >= canvas.width || ny >= canvas.height) break;
        if (isFramePixel(nx, ny)) { length += 1 + gap; gap = 0; }
        else if (++gap > 1) break;
      }
    }
    return length;
  };

  const minHRun = Math.max(60, canvas.width * 0.18);
  const minVRun = Math.max(60, canvas.height * 0.12);
  const rowsAbove = [], rowsBelow = [], colsLeft = [], colsRight = [];
  for (let y = py - 2; y >= 0 && rowsAbove.length < 14; y -= 1) {
    if (isFramePixel(px, y) && runThrough(px, y, 1, 0) >= minHRun) {
      rowsAbove.push(y);
      while (y > 0 && isFramePixel(px, y - 1)) y -= 1; // skip border thickness
    }
  }
  for (let y = py + 2; y < canvas.height && rowsBelow.length < 14; y += 1) {
    if (isFramePixel(px, y) && runThrough(px, y, 1, 0) >= minHRun) {
      rowsBelow.push(y);
      while (y < canvas.height - 1 && isFramePixel(px, y + 1)) y += 1;
    }
  }
  for (let x = px - 2; x >= 0 && colsLeft.length < 14; x -= 1) {
    if (isFramePixel(x, py) && runThrough(x, py, 0, 1) >= minVRun) {
      colsLeft.push(x);
      while (x > 0 && isFramePixel(x - 1, py)) x -= 1;
    }
  }
  for (let x = px + 2; x < canvas.width && colsRight.length < 14; x += 1) {
    if (isFramePixel(x, py) && runThrough(x, py, 0, 1) >= minVRun) {
      colsRight.push(x);
      while (x < canvas.width - 1 && isFramePixel(x + 1, py)) x += 1;
    }
  }
  if (!rowsAbove.length || !rowsBelow.length || !colsLeft.length || !colsRight.length) return null;

  // Border continuity between corners (sampled), so internal cyan bus
  // lines crossing the centre cannot masquerade as a frame.
  const edgeCoverage = (x1, y1, x2, y2) => {
    const steps = Math.max(8, Math.floor(Math.hypot(x2 - x1, y2 - y1) / 3));
    let hits = 0;
    for (let i = 0; i <= steps; i += 1) {
      const x = Math.round(x1 + (x2 - x1) * i / steps);
      const y = Math.round(y1 + (y2 - y1) * i / steps);
      if (isFramePixel(x, y) || isFramePixel(x + 1, y) || isFramePixel(x - 1, y)
        || isFramePixel(x, y + 1) || isFramePixel(x, y - 1)) hits += 1;
    }
    return hits / (steps + 1);
  };

  let best = null;
  for (const top of rowsAbove) for (const bottom of rowsBelow)
    for (const left of colsLeft) for (const right of colsRight) {
      const width = right - left, height = bottom - top;
      if (width < canvas.width * 0.08 || height < canvas.height * 0.05) continue;
      const aspect = width / height;
      if (aspect < 0.15 || aspect > 6) continue;
      if (edgeCoverage(left, top, right, top) < 0.82) continue;
      if (edgeCoverage(left, bottom, right, bottom) < 0.82) continue;
      if (edgeCoverage(left, top, left, bottom) < 0.82) continue;
      if (edgeCoverage(right, top, right, bottom) < 0.82) continue;
      const area = width * height;
      // Smallest closed frame enclosing the centre is the sub-drawing
      // the user is looking at, not an outer sheet/sector frame.
      if (!best || area < best.area) best = { left, top, right, bottom, area };
    }
  if (!best) return null;
  return {
    left: best.left / ratio,
    top: best.top / ratio,
    right: best.right / ratio,
    bottom: best.bottom / ratio,
  };
}

// Bounds of the actual drawing content inside a detected frame, in CSS
// pixels. Many sub-drawing frames are much larger than the feeder drawn
// inside them (content in one corner, the rest empty black), so capturing
// the whole frame wastes most of the image. Scanning the rendered pixels
// inside the frame finds every line, number and label actually drawn;
// the capture then crops to that content plus a margin. Returns null
// when no content is found or the content already fills the frame.
function detectFrameContentScreenBounds(frame) {
  if (!canvas || !canvas.width || !canvas.height) return null;
  const ratio = canvas.width / Math.max(canvas.clientWidth, 1);
  // Shrink past the frame border itself so its cyan lines do not count
  // as content and force the crop back to the full frame.
  const inset = Math.max(3, Math.round(3 * ratio));
  const x0 = Math.max(0, Math.round(frame.left * ratio) + inset);
  const x1 = Math.min(canvas.width - 1, Math.round(frame.right * ratio) - inset);
  const y0 = Math.max(0, Math.round(frame.top * ratio) + inset);
  const y1 = Math.min(canvas.height - 1, Math.round(frame.bottom * ratio) - inset);
  if (x1 <= x0 || y1 <= y0) return null;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const image = ctx.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  const data = image.data;
  const width = image.width;
  let minX = width, maxX = -1, minY = image.height, maxY = -1;
  for (let y = 0; y < image.height; y += 1) {
    const row = y * width * 4;
    for (let x = 0; x < width; x += 1) {
      const o = row + x * 4;
      // Background is black; any clearly lit pixel is drawing content.
      // The threshold stays low so dim lines and small text count.
      if (data[o + 3] > 100 && (data[o] > 28 || data[o + 1] > 28 || data[o + 2] > 28)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  const content = {
    left: (x0 + minX) / ratio,
    right: (x0 + maxX) / ratio,
    top: (y0 + minY) / ratio,
    bottom: (y0 + maxY) / ratio,
  };
  const frameArea = Math.max((frame.right - frame.left) * (frame.bottom - frame.top), 1e-9);
  const contentArea = (content.right - content.left) * (content.bottom - content.top);
  // Content already fills the frame: keep the whole frame as before.
  if (contentArea >= frameArea * 0.85) return null;
  return content;
}

async function waitForDrawingFrame() {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

// Re-render a world rectangle into a high-resolution PNG blob. The vector
// drawing is redrawn at capture size, so small feeder details stay sharp
// when the image is zoomed; this is never an enlarged phone screenshot.
async function renderWorldRectToPngBlob(world) {
  const worldWidth = Math.max(world.right - world.left, 1e-9);
  const worldHeight = Math.max(world.top - world.bottom, 1e-9);
  const centerX = (world.left + world.right) / 2;
  const centerY = (world.top + world.bottom) / 2;
  // Long side 4800px, aspect preserved exactly, no letterbox distortion.
  const outputPixelRatio = 2;
  const longCssSide = 2400;
  const outputCssWidth = worldWidth >= worldHeight
    ? longCssSide : Math.max(320, Math.round(longCssSide * worldWidth / worldHeight));
  const outputCssHeight = worldHeight > worldWidth
    ? longCssSide : Math.max(320, Math.round(longCssSide * worldHeight / worldWidth));
  const savedCamera = { ...camera };
  const originalStyle = canvas.getAttribute('style');
  const originalWidth = canvas.width;
  const originalHeight = canvas.height;
  const wasFastInteraction = fastInteractionActive;
  try {
    fastInteractionActive = false;
    const fitScale = Math.min(outputCssWidth / worldWidth, outputCssHeight / worldHeight);
    camera = {
      scale: fitScale,
      x: outputCssWidth / 2 - centerX * fitScale,
      y: outputCssHeight / 2 + centerY * fitScale,
    };
    canvas.style.position = 'fixed';
    canvas.style.left = '-20000px';
    canvas.style.top = '0';
    canvas.style.width = outputCssWidth + 'px';
    canvas.style.height = outputCssHeight + 'px';
    canvas.style.visibility = 'hidden';
    canvas.width = outputCssWidth * outputPixelRatio;
    canvas.height = outputCssHeight * outputPixelRatio;
    renderRatioOverride = outputPixelRatio;
    render();
    await waitForDrawingFrame();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('تعذر إنشاء صورة الرسم');
    return blob;
  } finally {
    renderRatioOverride = null;
    fastInteractionActive = wasFastInteraction;
    canvas.width = originalWidth;
    canvas.height = originalHeight;
    if (originalStyle === null) canvas.removeAttribute('style');
    else canvas.setAttribute('style', originalStyle);
    camera = savedCamera;
    interactionCache = undefined;
    interactionCacheCamera = undefined;
    scheduleRender();
  }
}

async function captureCurrentDrawingBlob() {
  if (!canvas || !canvas.width || !canvas.height) throw new Error('العارض لم يجهز بعد');
  const savedCamera = { ...camera };
  const wasFastInteraction = fastInteractionActive;
  try {
    // Detection must run on the real drawing, not a scaled interaction
    // preview, at exactly the camera the user is looking through.
    fastInteractionActive = false;
    camera = { ...savedCamera };
    render();
    let frame = detectCurrentFrameScreenBounds();
    let frameCamera = { ...camera };
    if (!frame) {
      // The sub-drawing frame is larger than the viewport (zoomed in on
      // detail): zoom out around the SAME centre world point until the
      // whole frame enclosing it is visible. The centre never moves, so
      // the captured frame is the one the user is inside, never a neighbour.
      const targetWorldX = (canvas.clientWidth / 2 - savedCamera.x) / savedCamera.scale;
      const targetWorldY = (savedCamera.y - canvas.clientHeight / 2) / savedCamera.scale;
      for (let attempt = 0; attempt < 8 && !frame; attempt += 1) {
        camera.scale = Math.max(camera.scale * 0.66, 1e-9);
        camera.x = canvas.clientWidth / 2 - targetWorldX * camera.scale;
        camera.y = canvas.clientHeight / 2 + targetWorldY * camera.scale;
        render();
        frame = detectCurrentFrameScreenBounds();
        frameCamera = { ...camera };
      }
    }
    if (frame) {
      // Crop to the drawing content inside the frame when the frame is
      // mostly empty, so the sub-drawing fills the captured image
      // instead of sitting in one corner of black space. The margin
      // keeps every detail, number and label clear of the edges, and
      // the crop never extends beyond the frame itself.
      const content = detectFrameContentScreenBounds(frame);
      let left, top, right, bottom;
      if (content) {
        const marginX = Math.max(14, (content.right - content.left) * 0.035);
        const marginY = Math.max(14, (content.bottom - content.top) * 0.035);
        left = Math.max(frame.left, content.left - marginX);
        top = Math.max(frame.top, content.top - marginY);
        right = Math.min(frame.right, content.right + marginX);
        bottom = Math.min(frame.bottom, content.bottom + marginY);
      } else {
        const pad = 6;
        left = Math.max(0, frame.left - pad);
        top = Math.max(0, frame.top - pad);
        right = Math.min(canvas.clientWidth, frame.right + pad);
        bottom = Math.min(canvas.clientHeight, frame.bottom + pad);
      }
      return {
        blob: await renderWorldRectToPngBlob({
          left: (left - frameCamera.x) / frameCamera.scale,
          right: (right - frameCamera.x) / frameCamera.scale,
          top: (frameCamera.y - top) / frameCamera.scale,
          bottom: (frameCamera.y - bottom) / frameCamera.scale,
        }),
        kind: 'frame',
      };
    }
    // No enclosing frame found: capture exactly what the user sees now,
    // re-rendered at high resolution. Never another part of the sheet.
    return {
      blob: await renderWorldRectToPngBlob({
        left: (0 - savedCamera.x) / savedCamera.scale,
        right: (canvas.clientWidth - savedCamera.x) / savedCamera.scale,
        top: savedCamera.y / savedCamera.scale,
        bottom: (savedCamera.y - canvas.clientHeight) / savedCamera.scale,
      }),
      kind: 'view',
    };
  } finally {
    fastInteractionActive = wasFastInteraction;
    camera = savedCamera;
    interactionCache = undefined;
    interactionCacheCamera = undefined;
    scheduleRender();
  }
}

function downloadCaptureBlob(blob, kind) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = (kind === 'frame' ? 'feeder-frame-hq-' : 'feeder-view-hq-') + stamp + '.png';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function captureCurrentDrawing() {
  const { blob, kind } = await captureCurrentDrawingBlob();
  downloadCaptureBlob(blob, kind);
}

async function shareCurrentDrawingFromViewer() {
  const { blob, kind } = await captureCurrentDrawingBlob();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const file = new File([blob], (kind === 'frame' ? 'feeder-frame-hq-' : 'feeder-view-hq-') + stamp + '.png', { type: 'image/png' });
  if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
    await navigator.share({ title: 'رسم المغذي', text: 'رسم كهربائي', files: [file] });
  } else {
    downloadCaptureBlob(blob, kind);
  }
}

document.querySelector('#toolCameraButton')?.addEventListener('click', async (event) => {
  event.stopPropagation();
  closeCameraMenu();
  try {
    await captureCurrentDrawing();
  } catch (error) {
    console.error(error);
  }
});

document.querySelector('#cameraPngButton')?.addEventListener('click', async (event) => {
  event.stopPropagation();
  closeCameraMenu();
  try { await captureCurrentDrawing(); } catch (error) { console.error(error); }
});

document.querySelector('#cameraShareButton')?.addEventListener('click', async (event) => {
  event.stopPropagation();
  closeCameraMenu();
  try { await shareCurrentDrawingFromViewer(); } catch (error) { console.error(error); }
});

document.addEventListener('click', (event) => {
  const wrap = document.querySelector('.fast-cad-camera-wrap');
  if (wrap && !wrap.contains(event.target)) closeCameraMenu();
});

const sectorBoundaryButton = document.querySelector('#toolSectorButton');
if (sectorBoundaryButton) {
  const label = showSectorBoundary ? 'إخفاء حدود القطاع' : 'إظهار حدود القطاع';
  sectorBoundaryButton.title = label;
  sectorBoundaryButton.setAttribute('aria-label', label);
  sectorBoundaryButton.setAttribute('aria-pressed', showSectorBoundary ? 'true' : 'false');
  sectorBoundaryButton.classList.toggle('is-active', showSectorBoundary);
  sectorBoundaryButton.addEventListener('click', () => {
    try { sessionStorage.setItem('cadViewerShowSectorBoundarySession', showSectorBoundary ? '0' : '1'); } catch { /* storage unavailable */ }
    window.location.reload();
  });
}

applyLanguage();
resetViewer();
resize();