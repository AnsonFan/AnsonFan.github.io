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
  document.title = chinese ? 'Hancen Fan · AI 应用作品集' : 'Hancen Fan — Applied AI';
}

function setTheme(value) {
  root.dataset.theme = value === 'light' ? 'light' : 'dark';
  theme.textContent = value === 'light' ? '☾' : '☀';
}
setLanguage(preference('hf-lang') === 'zh' ? 'zh-CN' : 'en');
setTheme(preference('hf-theme'));
language.addEventListener('click', () => setLanguage(root.lang === 'en' ? 'zh-CN' : 'en'));
theme.addEventListener('click', () => {
  const value = root.dataset.theme === 'light' ? 'dark' : 'light';
  setTheme(value);
  preference('hf-theme', value);
});

const entries = [
  {
    type: 'projects', date: '2026', name: ['Dinomaly Heatmap Refinement', 'Dinomaly 缺陷热图细化'],
    description: ['Compared defect localization and area estimates on wood, tile and metal nut. The project includes a dashboard for comparing masks and reviewing low-confidence predictions.', '比较木材、瓷砖和金属螺母的缺陷定位与面积估计。项目包含用于对比掩膜和复核低置信度预测的交互面板。'],
    href: 'https://github.com/Young0109/Dinomaly-Heatmap-Refinement', link: 'GitHub'
  },
  {
    type: 'projects', date: '2026', name: ['Intraday Volatility Forecasting', '日内波动率预测'],
    description: ['Examines short-horizon realized volatility using one-minute trades and quotes for 17 U.S. equities. Compares historical-volatility baselines, regularized regression and boosted trees.', '用 17 只美国股票的分钟级成交与报价数据研究短周期已实现波动率，对比历史波动率基线、正则化回归和梯度提升树。'],
    href: 'https://github.com/TeyeHanC/intraday-vol-forecast', link: 'GitHub'
  },
  {
    type: 'projects', name: ['GRPO Pass@k', 'GRPO Pass@k'],
    href: 'https://github.com/X0X0X00/grpo-passk', link: 'GitHub'
  },
  {
    type: 'research', name: ['Research manuscript', '研究论文'],
    href: 'https://openreview.net/forum?id=vuvblinoH8', link: 'OpenReview'
  },
  {
    type: 'research', date: '2026', name: ['CaptchaArena', 'CaptchaArena'],
    description: ['Co-authored research on evaluating computer-use agents with interactive tasks. Contributed to benchmark development and analysis of task-level performance.', '参与计算机操作智能体的交互式评测研究，作为共同作者参与基准开发与任务级表现分析。']
  },
  {
    type: 'projects', date: '2026', name: ['MiniMind', 'MiniMind'],
    description: ['Reproduced a small language model workflow from tokenization and pretraining through supervised fine-tuning, evaluation and local inference.', '复现小语言模型工作流，涵盖分词、预训练、监督微调、评测和本地推理。']
  },
  {
    type: 'projects', date: '2025–', name: ['One Student One Chip', '一生一芯'],
    description: ['Designed and verified a RISC-V microcontroller SoC, then prototyped it on FPGA.', '设计并验证 RISC-V 微控制器 SoC，并在 FPGA 上验证原型。']
  },
  {
    type: 'experience', date: '2025', name: ['Shanghai Institute of Computing Technology', '上海计算技术研究所'],
    description: ['Software engineering internship. Localized the Radiant analytics application and prepared SEER data summaries for research.', '软件工程实习。为 Radiant 分析工具实现本地化，并整理 SEER 数据供研究使用。']
  },
  {
    type: 'experience', date: '2024', name: ['Zhi Yuan Certified Accounting Firm', 'Zhi Yuan Certified Accounting Firm'],
    description: ['Technical internship supporting SQL database workflows and ERP maintenance.', '技术实习，支持 SQL 数据库工作流与 ERP 运维。']
  },
  {
    type: 'experience', date: '2023', name: ['Shanghai Dacanghai Xinmin Law Firm', 'Shanghai Dacanghai Xinmin Law Firm'],
    description: ['Technical internship using Power BI and SQL for customer metrics and supporting CRM maintenance.', '技术实习，使用 Power BI 与 SQL 整理客户指标，并参与 CRM 维护。']
  },
  {
    type: 'education', date: '2026–', name: ['Columbia University', '哥伦比亚大学'],
    description: ['M.S. in Artificial Intelligence, New York.', '人工智能理学硕士，纽约。']
  },
  {
    type: 'education', date: '2024–26', name: ['University of Wisconsin–Madison', '威斯康星大学麦迪逊分校'],
    description: ['B.S. in Computer Science, Madison.', '计算机科学理学学士，麦迪逊。']
  },
  {
    type: 'education', date: '2022–24', name: ['Pennsylvania State University', '宾夕法尼亚州立大学'],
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
function makeEntry(item) {
  const entry = document.createElement('details');
  entry.className = 'entry';
  entry.dataset.type = item.type;
  const summary = document.createElement('summary');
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
  indicator.setAttribute('aria-hidden', 'true');
  summary.append(category, name, date, indicator);
  const body = document.createElement('div');
  body.className = 'entry-body';
  if (item.description) {
    const description = document.createElement('p');
    bilingual(description, item.description);
    body.append(description);
  }
  if (item.href) {
    const link = document.createElement('a');
    link.href = item.href;
    link.textContent = item.link + ' ↗';
    body.append(link);
  }
  entry.append(summary, body);
  return entry;
}
const rows = entries.map(makeEntry);
document.querySelector('#entries').append(...rows);
const filters = [...filterGroup.querySelectorAll('button')];
for (const button of filters) {
  button.addEventListener('click', () => {
    for (const option of filters) option.setAttribute('aria-pressed', String(option === button));
    for (const row of rows) {
      row.hidden = button.dataset.filter !== 'all' && row.dataset.type !== button.dataset.filter;
    }
  });
}

// Keep links from the previous portfolio working after the move to a single page.
const oldPage = new URLSearchParams(location.search).get('page');
const oldDestinations = { projects: 'work', education: 'general', experience: 'general', contact: 'contact' };
if (Object.hasOwn(oldDestinations, oldPage)) {
  const destination = oldDestinations[oldPage];
  if (oldPage === 'education' || oldPage === 'experience') {
    filters.find(button => button.dataset.filter === oldPage)?.click();
  }
  history.replaceState(null, '', location.pathname + '#' + destination);
  document.getElementById(destination).scrollIntoView({ behavior: 'instant' });
}

if ('IntersectionObserver' in window) {
  const links = [...nav.querySelectorAll('a')];
  const sectionObserver = new IntersectionObserver(changes => {
    for (const change of changes) {
      if (!change.isIntersecting) continue;
      for (const link of links) {
        if (link.hash === '#' + change.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-20% 0px -55% 0px' });
  for (const section of document.querySelectorAll('main > section')) sectionObserver.observe(section);
}
