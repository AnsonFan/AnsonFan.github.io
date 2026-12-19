const root = document.documentElement;
const language = document.querySelector('#language');
const theme = document.querySelector('#theme');
const nav = document.querySelector('nav');
const filterGroup = document.querySelector('.filters');

function preference(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {
    return null;
  }
}

function setLanguage(value) {
  const chinese = value === 'zh-CN';
  root.lang = chinese ? 'zh-CN' : 'en';
  preference('hf-lang', chinese ? 'zh' : 'en');
  language.textContent = chinese ? 'EN' : '中文';
  const languageLabel = chinese ? 'Switch to English' : '切换到中文';
  language.title = languageLabel;
  language.setAttribute('aria-label', languageLabel);
  const themeLabel = chinese ? '切换深浅色主题' : 'Switch color theme';
  theme.title = themeLabel;
  theme.setAttribute('aria-label', themeLabel);
  nav.setAttribute('aria-label', chinese ? '章节导航' : 'Sections');
  filterGroup.setAttribute('aria-label', chinese ? '筛选履历' : 'Filter entries');
  document.dispatchEvent(new Event('portfolio-language'));
  document.title = chinese ? 'Hancen Fan · AI 应用作品集' : 'Hancen Fan — Applied AI';
}

function setTheme(value) {
  root.dataset.theme = value === 'dark' ? 'dark' : 'light';
  theme.textContent = value === 'dark' ? '☀' : '☾';
}
setLanguage(preference('hf-lang') === 'zh' ? 'zh-CN' : 'en');
setTheme(preference('hf-atlas-theme'));
language.addEventListener('click', () => setLanguage(root.lang === 'en' ? 'zh-CN' : 'en'));
theme.addEventListener('click', () => {
  const value = root.dataset.theme === 'light' ? 'dark' : 'light';
  setTheme(value);
  preference('hf-atlas-theme', value);
});

const entries = [
  {
    id: 'dinomaly', type: 'projects', date: '2026', name: ['Dinomaly Heatmap Refinement', 'Dinomaly 缺陷热图细化'],
    description: ['Compared defect localization and area estimates on wood, tile and metal nut. The project includes a dashboard for comparing masks and reviewing low-confidence predictions.', '比较木材、瓷砖和金属螺母的缺陷定位与面积估计。项目包含用于对比掩膜和复核低置信度预测的交互面板。'],
    href: 'https://github.com/Young0109/Dinomaly-Heatmap-Refinement', link: 'GitHub'
  },
  {
    id: 'volatility', type: 'projects', date: '2026', name: ['Intraday Volatility Forecasting', '日内波动率预测'],
    description: ['Examines short-horizon realized volatility using one-minute trades and quotes for 17 U.S. equities. Compares historical-volatility baselines, regularized regression and boosted trees.', '用 17 只美国股票的分钟级成交与报价数据研究短周期已实现波动率，对比历史波动率基线、正则化回归和梯度提升树。'],
    href: 'https://github.com/TeyeHanC/intraday-vol-forecast', link: 'GitHub'
  },
  {
    id: 'grpo', type: 'projects', name: ['GRPO Pass@k', 'GRPO Pass@k'],
    href: 'https://github.com/X0X0X00/grpo-passk', link: 'GitHub'
  },
  {
    id: 'paper', type: 'research', name: ['Research manuscript', '研究论文'],
    href: 'https://openreview.net/forum?id=vuvblinoH8', link: 'OpenReview'
  },
  {
    id: 'captcha', type: 'research', date: '2026', name: ['CaptchaArena', 'CaptchaArena'],
    description: ['Co-authored research on evaluating computer-use agents with interactive tasks. Contributed to benchmark development and analysis of task-level performance.', '参与计算机操作智能体的交互式评测研究，作为共同作者参与基准开发与任务级表现分析。']
  },
  {
    id: 'minimind', type: 'projects', date: '2026', name: ['MiniMind', 'MiniMind'],
    description: ['Reproduced a small language model workflow from tokenization and pretraining through supervised fine-tuning, evaluation and local inference.', '复现小语言模型工作流，涵盖分词、预训练、监督微调、评测和本地推理。']
  },
  {
    id: 'chip', type: 'projects', date: '2025–', name: ['One Student One Chip', '一生一芯'],
    description: ['Designed and verified a RISC-V microcontroller SoC, then prototyped it on FPGA.', '设计并验证 RISC-V 微控制器 SoC，并在 FPGA 上验证原型。']
  },
  {
    id: 'sict', type: 'experience', date: '2025', name: ['Shanghai Institute of Computing Technology', '上海计算技术研究所'],
    description: ['Software engineering internship. Localized the Radiant analytics application and prepared SEER data summaries for research.', '软件工程实习。为 Radiant 分析工具实现本地化，并整理 SEER 数据供研究使用。']
  },
  {
    id: 'accounting', type: 'experience', date: '2024', name: ['Zhi Yuan Certified Accounting Firm', 'Zhi Yuan Certified Accounting Firm'],
    description: ['Technical internship supporting SQL database workflows and ERP maintenance.', '技术实习，支持 SQL 数据库工作流与 ERP 运维。']
  },
  {
    id: 'law', type: 'experience', date: '2023', name: ['Shanghai Dacanghai Xinmin Law Firm', 'Shanghai Dacanghai Xinmin Law Firm'],
    description: ['Technical internship using Power BI and SQL for customer metrics and supporting CRM maintenance.', '技术实习，使用 Power BI 与 SQL 整理客户指标，并参与 CRM 维护。']
  },
  {
    id: 'columbia', type: 'education', date: '2026–', name: ['Columbia University', '哥伦比亚大学'],
    description: ['M.S. in Artificial Intelligence, New York.', '人工智能理学硕士，纽约。']
  },
  {
    id: 'wisconsin', type: 'education', date: '2024–26', name: ['University of Wisconsin–Madison', '威斯康星大学麦迪逊分校'],
    description: ['B.S. in Computer Science, Madison.', '计算机科学理学学士，麦迪逊。']
  },
  {
    id: 'penn-state', type: 'education', date: '2022–24', name: ['Pennsylvania State University', '宾夕法尼亚州立大学'],
    description: ['Computer science studies.', '计算机科学学习经历。']
  }
];
const labels = {
  projects: ['Project', '项目'], research: ['Research', '研究'],
  education: ['Education', '教育'], experience: ['Experience', '经历']
};
function bilingual(parent, values) {
  ['en', 'zh-CN'].forEach((lang, index) => {
    const span = document.createElement('span');
    span.lang = lang;
    span.textContent = values[index];
    parent.append(span);
  });
}
const dialog = document.querySelector('#detail');
const detailTitle = document.querySelector('#detail-title');
const detailType = document.querySelector('#detail-type');
const detailBody = document.querySelector('#detail-body');
const entryById = new Map(entries.map(item => [item.id, item]));
let detailOrigin;
let enteredFromPage = false;
let activeDetail;
let returnFocus;

function openDetail(item) {
  if (activeDetail === item.id && dialog.open) return;
  activeDetail = item.id;
  detailTitle.replaceChildren();
  detailType.replaceChildren();
  detailBody.replaceChildren();
  bilingual(detailTitle, item.name);
  bilingual(detailType, labels[item.type]);
  if (item.description) {
    const description = document.createElement('p');
    bilingual(description, item.description);
    detailBody.append(description);
  }
  if (item.id === 'dinomaly' || item.id === 'volatility') {
    const scope = document.createElement('p');
    bilingual(scope, item.id === 'dinomaly'
      ? ['Adding DINOv2 features to the heatmap CNN reduced area MAE from 2.857 to 1.319 percentage points on 63 held-out images. The dashboard supports mask comparison and review of uncertain predictions.', '在 63 张留出图像上，加入 DINOv2 的 CNN 将面积平均绝对误差从 2.857 降至 1.319 个百分点。项目面板支持掩膜比较和低置信度样本复核。']
      : ['The project compares Ridge, Lasso and XGBoost over 5-, 15- and 30-minute horizons, with walk-forward validation and a leave-one-asset-out experiment.', '项目对比 Ridge、Lasso 和 XGBoost 在 5、15 和 30 分钟预测窗口上的表现，使用滚动验证与留一资产实验。']);
    detailBody.append(scope);
  }
  if (item.href) {
    const link = document.createElement('a');
    link.href = item.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = item.link + ' ↗';
    detailBody.append(link);
  }
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

function syncDetail() {
  const id = location.hash.startsWith('#detail-') && location.hash.slice(8);
  const item = entryById.get(id);
  if (item) openDetail(item);
  else if (dialog.open) dialog.close();
  else if (returnFocus) {
    returnFocus.focus({ preventScroll: true });
    returnFocus = undefined;
  }
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#detail-"]');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const item = entryById.get(link.hash.slice(8));
  if (!item) return;
  event.preventDefault();
  detailOrigin = link;
  enteredFromPage = true;
  history.pushState({ portfolioDetail: item.id }, '', link.hash);
  openDetail(item);
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right) dialog.close();
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  if (location.hash === '#detail-' + activeDetail) {
    if (enteredFromPage && history.state?.portfolioDetail === activeDetail) {
      returnFocus = detailOrigin;
      history.back();
    } else {
      history.replaceState(null, '', '#general');
    }
  }
  activeDetail = undefined;
  enteredFromPage = false;
  if (!returnFocus) detailOrigin?.focus({ preventScroll: true });
  detailOrigin = undefined;
});
window.addEventListener('hashchange', syncDetail);
window.addEventListener('popstate', syncDetail);

function makeEntry(item) {
  const entry = document.createElement('a');
  entry.className = 'entry-button';
  entry.href = '#detail-' + item.id;
  const category = document.createElement('span');
  category.className = 'entry-meta';
  bilingual(category, labels[item.type]);
  const name = document.createElement('span');
  name.className = 'entry-name';
  bilingual(name, item.name);
  const date = document.createElement('span');
  date.className = 'entry-meta';
  date.textContent = item.date || '';
  const indicator = document.createElement('span');
  indicator.className = 'indicator';
  indicator.textContent = '↗';
  indicator.setAttribute('aria-hidden', 'true');
  entry.append(category, name, date, indicator);
  return entry;
}
const rows = entries.map(makeEntry);
document.querySelector('#entries').append(...rows);
const filters = [...filterGroup.querySelectorAll('button')];
const search = document.querySelector('#entry-search');
const status = document.querySelector('#entry-status');
let filter = 'all';
function refreshIndex() {
  const query = search.value.toLowerCase().trim();
  let count = 0;
  rows.forEach((row, index) => {
    const entry = entries[index];
    const searchable = [...entry.name, ...labels[entry.type], ...(entry.description || []), entry.date || ''].join(' ').toLowerCase();
    row.hidden = (filter !== 'all' && filter !== entry.type) || !searchable.includes(query);
    if (!row.hidden) count++;
  });
  status.textContent = root.lang === 'en' ? count + (count === 1 ? ' entry' : ' entries') : '共 ' + count + ' 条';
}
for (const button of filters) {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    for (const option of filters) option.setAttribute('aria-pressed', String(option === button));
    refreshIndex();
  });
}
search.addEventListener('input', refreshIndex);
document.addEventListener('portfolio-language', refreshIndex);
refreshIndex();

const oldPage = new URLSearchParams(location.search).get('page');
const oldDestinations = { projects: 'work', education: 'general', experience: 'general', contact: 'contact' };
if (Object.hasOwn(oldDestinations, oldPage)) {
  const destination = oldDestinations[oldPage];
  filters.find(button => button.dataset.filter === oldPage)?.click();
  history.replaceState(null, '', location.pathname + '#' + destination);
  document.getElementById(destination).scrollIntoView({ behavior: 'instant' });
}
if (location.hash.startsWith('#detail-') && entryById.has(location.hash.slice(8))) {
  document.querySelector('#general').scrollIntoView({ behavior: 'instant' });
}
syncDetail();

const chapters = [...document.querySelectorAll('.chapter')];
const sections = [...chapters, ...document.querySelectorAll('#general, #contact')];
const sceneNames = [
  ['Model space', '模型空间'], ['Defect response', '缺陷响应'],
  ['Forecast horizons', '预测窗口'], ['Evaluation paths', '评测路径']
];
const sceneName = document.querySelector('.scene-name');
const scenePosition = document.querySelector('.scene-position');
const links = [...nav.querySelectorAll('a')];
let scrollFrame = 0;
function updatePosition() {
  scrollFrame = 0;
  const headerBottom = document.querySelector('header').getBoundingClientRect().bottom;
  const stageHeight = matchMedia('(max-width: 860px)').matches ? document.querySelector('.stage').offsetHeight : 0;
  const line = headerBottom + stageHeight + (innerHeight - headerBottom - stageHeight) * .32;
  const current = sections.findLast(section => section.getBoundingClientRect().top <= line) || sections[0];
  for (const link of links) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  const chapterIndex = Math.min(chapters.length - 1, sections.indexOf(current));
  sceneName.textContent = sceneNames[chapterIndex][root.lang === 'en' ? 0 : 1];
  scenePosition.textContent = (chapterIndex + 1) + ' / ' + chapters.length;
}
function schedulePosition() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updatePosition);
}
window.addEventListener('scroll', schedulePosition, { passive: true });
window.addEventListener('resize', schedulePosition);
document.addEventListener('portfolio-language', schedulePosition);
updatePosition();
