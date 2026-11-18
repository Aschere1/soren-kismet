# Soren Saju & Oracle Lab (`saju.sorencraft.com`) — V2.0 完整零省略生产 PRD（消费者视角 × 高定交互动效 × 真实地图 × 3D 摇卦 × CRM × 商业级法务）

> **给 Gemini 4 Hydrogen / Antigravity 的一键开工提示词（Windows / Mac 通用，直接整段复制发送）：**
> `请读取当前工作区的 PRD-V2-SOREN-SAJU-HYDROGEN.md（或 docs/PRD-V2-SOREN-SAJU-HYDROGEN.md），严格按照本 PRD 第 0 至第 7 章的每一项消费者体验、视觉动效、真实世界地图投影、3D 铜钱与御神签手感、八字精确校盘与藏干十神重算、无隐私自建转化漏斗与诊断看板（可选 Clarity 公开页隔离挂载）、9 个后端工单/漏斗接口、商业级法律合规页与安全红线，完整实现 Soren Saju & Oracle Lab (saju.sorencraft.com) V2.0。完成后必须跑通 python build.py、python scripts/check-kismet.py，并启动 python scripts/local_server.py 在真实无头浏览器（1280px 桌面端与 390px 移动端）中实测全部交互流程与零控制台报错后汇报验收结果。严禁改动 soren-studio 与 xhs-products 目录。`

---

## 0. 双端开发与运行环境（兼容 Windows 主力机 + Mac 测试）

1. **双端无痛兼容原则**：
   - 支持**Windows 电脑（天选 4，具备完整 Node.js + Wrangler 环境）**开发、本地浏览器实测并用 `npx wrangler pages dev dist --d1 DB=...` 联调及部署 Cloudflare Pages + D1；
   - 同时保证**Mac 无 Node/Wrangler/Homebrew 环境也能零报错运行与验收**：
     - 前端构建保持 **Zero-Node (`python3 build.py` -> `./dist/`)**，自带官方本地化的 `src/vendor/lunar.js`（`lunar-javascript@1.7.8`，严禁加载任何外部 JS/CSS/字体 CDN）：
       ```bash
       curl -sL https://registry.npmjs.org/lunar-javascript/-/lunar-javascript-1.7.8.tgz -o /tmp/lunar.tgz
       tar -xzf /tmp/lunar.tgz -C /tmp package/lunar.js
       cp /tmp/package/lunar.js src/vendor/lunar.js
       ```
     - 所有 `src/engine/*.js` 与 `src/data/*.js` 采用标准 UMD/IIFE 包装，100% 同时兼容浏览器 `<script>`、`node` 与 macOS `/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc`；
     - 提供跨平台 Python 3 标准库服务 **`scripts/local_server.py`**（默认监听 `http://127.0.0.1:8787`，内置 `sqlite3` 加载 `schema.sql`，提供 `./dist/` 静态服务与 100% 镜像 Cloudflare Pages Functions 的 7 个 `/api/*` 路由）。
2. **交付物清洁与绝对隔离原则**：
   - 提交 Git 或打包时，`.gitignore` 必须排除 `data/*.db`、`__pycache__/`、`*.pyc`、`.wrangler/`、`node_modules/` 与调试临时截图；
   - 严禁修改、覆盖或读取无关目录 `/Users/vincent/Desktop/赚钱/soren-studio` 与 `/Users/vincent/Desktop/赚钱/xhs-products`。

---

## 1. 消费者视角审计：欧美真实买家的心理路径与防流失铁律

> 本产品面向**英语世界（北美 / 欧洲 / 全球英语用户）正处于现实十字路口（换工作、搬迁城市、合伙/伴侣取舍、合同节奏判断）的决策者**，绝不是卖给占卜发烧友的便宜玩具，也不是“纯靠大模型糊弄”的廉价 SaaS。以下 5 个消费者心理断点决定成败，开发时必须逐条落地到 UI 与文案：

| 消费者停下来看的真实疑虑 | 廉价模板站的死法（V1 教训，V2 严禁再犯） | V2 必须做到的产品与设计解法 |
| :--- | :--- | :--- |
| **1. 第一眼印象：这是不是骗邮箱的假算命垃圾站？** | 白底黑字后台表格、系统默认表单样式、要求先交邮箱才让看结果 | ① **高定韩纸朱砂古籍美学**：宣纸微纹背景、双线古籍内框、朱砂方印章、五行真色彩阶；<br>② **全站免费工具 100% Zero Email Wall**：`/`、`/relocation/`、`/oracle/` 打开即用、算完即看。 |
| **2. 工具是不是在忽悠我？（尤其世界地图与摇卦）** | `/relocation/` 只画两个空心同心圆冒充地图；`/oracle/` 放 6 个 `<select>` 下拉框一秒弹窗 | ① `/relocation/` 绘出**包含五大洲真实大陆轮廓的矢量世界地图 SVG + 球面大圆航线动画** + 洛书九星方位罗盘；<br>② `/oracle/` 做出**3D 翻转古铜钱抛掷台（逐爻升起）**与**可摇动竹签木质御神签筒**。 |
| **3. 为什么我要花 \$14.90 等 2 个工作日，而不是直接去问 ChatGPT？** | 空口吹嘘“大师亲算”或使用违禁词 `Eastern Chronobiology` / `100% accurate` | ① **完整 3 页虚构真实样稿 (`/sample/`) 前置在付款旁**：展示一位 **32 岁（1994-03-21 生，甲戌·丁卯·丙午·戊戌）** 的虚构客户 *Elena*，如何因为**月租上限 \$2,100、奥斯汀 4 天通勤高温、芝加哥 45 分钟开车照护年迈父母**而反转了单纯看薪资的决定；<br>② **创始早鸟价直接腰斩同类竞品（`korean-saju.com` 定制邮件卖 \$29，Etsy 定制主流 \$15–\$30）**，同时诚实标注 *AI-assisted draft, personally verified & edited by Soren*。 |
| **4. 付款跳转外链（Ko-fi / Dodo / Creem）后会不会找不到订单、没人管？** | 只给一个“Pay Now”按钮，不讲付完去哪、没写退改与追问边界 | ① 结账卡上方置顶 **「After You Pay — 4-Step Delivery Timeline」** 可视化时间轴；<br>② 付款后在 `/submit-brief/` 提交问题，秒得加密私有门户 `/my-reading/?ticket=...&token=...` + 邮件回执；<br>③ 支持**凭购单邮箱 + Order ID 当场直跳**，或**仅凭购单邮箱由系统加密发回所有历史门户链接**。 |
| **5. 点击页面像死表格，完全没有“反馈与仪式感”？** | 没过渡动画、能量条瞬间出现、复制和报错弹浏览器原生黑框 `alert()` | ① **全站零 `window.alert()` / 零 `window.confirm()`**，统一升级为右上角滑入式 **Toast 提示** + 按钮微按压弹跳 (`scale(0.97)`) + 状态文本即时反馈；<br>② 排盘采用「年→月→日→时」阶梯翻牌揭晓 + 五行条 `0%→目标%` 丝滑生长 + **可点击任何一柱查看藏干与十神白话解读**。 |

---

## 2. 视觉设计系统、物理动效与微交互硬规格（`src/styles/main.css` & `src/engine/uiHelpers.js`）

> 严禁引用任何外部 Google Fonts、Animate.css、GSAP 或第三方图标 CDN，100% 纯本土 CSS + SVG + 原生 JS 实现零延迟离线秒开感。

### 2.1 高定「韩纸 · 朱砂 · 青瓷 · 墨韵」视觉令牌
- **色彩与层次**：
  - 画布底色 `--bg: #F8F4EC`（带极细腻内联 SVG `feTurbulence` 宣纸微噪点背景，营造真实纸本阅读质感）；
  - 主卡片 `--surface: #FFFCF6`（温润象牙纸面，内嵌精细 `1px solid #DFD6C7` 主框 + `::after` 淡淡双线古籍内框点缀或四角印角饰线）；
  - 辅助底色 `--surface-alt: #EFE9DD`；
  - 墨黑正文 `--ink: #1A1816`（对比度 > 12:1）、次级文本 `--muted: #5B554C`；
  - 主题朱砂红 `--accent: #A63D2D`（Hover `#8A2F21`）、青瓷绿 `--celadon: #2D6351`、琥珀金 `--amber: #9E6A1F`；
  - **五行专属色标**：木 `--wood: #2E6F4E`（浅底 `#EAF3EE`）、火 `--fire: #B84233`（浅底 `#FAECE9`）、土 `--earth: #9C7228`（浅底 `#F7F1E2`）、金 `--metal: #55606C`（浅底 `#EDF0F3`）、水 `--water: #25587B`（浅底 `#E8F0F6`）。
- **字体排版系统**：
  - 标题衬线族 `--font-serif: "Georgia", "Palatino Linotype", "Noto Serif CJK SC", "Songti SC", serif`（汉字/韩文干支与英文衬线标题气质统一）；
  - 正文无衬线族 `--font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", "PingFang SC", sans-serif`；
  - 等宽数据族 `--font-mono` 配合 `font-variant-numeric: tabular-nums`（用于经纬度、真太阳时偏移、倒计时、工单号）。
- **顶栏与页脚**：
  - Sticky 毛玻璃顶栏（`background: rgba(255, 252, 246, 0.88); backdrop-filter: blur(12px)`），左侧为**朱砂方印章（`사주` / `四`）** + 品牌名 + 副标 `Hanji Oracle & Decision Atelier`。移动端（`< 860px`）保持可折行紧凑胶囊导航，零水平溢出（`overflow-x: hidden`）。

### 2.2 全站微交互与点击手感铁律
1. **统一悬浮 Toast 系统 (`SorenUI.showToast(message, tone)`)**：
   - 在视口右上角固定容器内动态插入卡片，支持 `success`（青瓷绿条）、`info`（墨色条）、`warn`（琥珀条）、`error`（朱砂红条）；
   - 右侧滑入 + 淡淡弹性缩放，3.5 秒后自动淡出，点击可手动关闭，带 `aria-live="polite"`；
   - **全站任何 `.js` / `.html` 文件中严禁出现 `window.alert(`、`window.confirm(`、`window.prompt(`**（由 `check-kismet.py` 强制静态扫描断言！）。
2. **按钮按压与状态反馈**：
   - 所有 `.btn` 具备 `transition: transform 0.12s ease, box-shadow 0.15s ease, background 0.15s ease`，鼠标悬停微升 `translateY(-1px)`，按下即时反馈 `transform: scale(0.97)`；
   - 复制类按钮（如复制 `?c=...` 链接、后台复制脱敏 Prompt）点击后按钮文字立即变为 `✓ Copied to Clipboard` 并切换为青瓷绿边框保持 `1.8s`，同步弹出 Toast。
3. **四柱阶梯揭晓动画 + 交互详情卡（Pillar Inspector）**：
   - 四柱卡片容器带 `@keyframes pillarReveal`（`opacity: 0; transform: translateY(10px) scale(0.98)` 到归位），年→月→日→时四张卡片分别设置 `animation-delay: 0ms, 90ms, 180ms, 270ms`；
   - 每张柱卡包含：顶部柱名徽标、大号五行着色汉字干支（如 `丙午`）、韩语罗马音 + 生肖（`Byeong-O · Horse`）、天干十神与地支主气十神、藏干微粒标签；
   - **可点击交互**：点击任意四柱卡片会激活 `active` 金/红边框，下方平滑展开 **Pillar Inspector 详情卡**——用通俗英文向海外用户解释该柱代表的年龄段与人生宫位（Year=早年/家庭根基、Month=事业/外环境、Day=核心自我与伴侣宫、Hour=晚年/子女/潜意识项目）以及该柱藏干与十神在现代决策中的含义！
   - 当切换 `Unknown Time` 时：时柱卡呈半透明虚线锁止态（`border-style: dashed; opacity: 0.78`），清晰印着 `Unknown · Hour Pillar Omitted` 与校准说明。
4. **五行能量条平滑生长**：
   - 渲染五行分布图时先以 `width: 0%` 入 DOM，下一帧 `requestAnimationFrame` 赋值为真实 `%` 触发 `transition: width 0.75s cubic-bezier(0.22, 1, 0.36, 1)`，带来肉眼可见的能量充盈感。
5. **非阻塞内联确认条**：
   - 当用户点击需要消耗不可逆额度/状态的危险操作（如 `/my-reading/` 提交追问确认消耗 1 次额度、`/admin/` 点击退款锁定订单）时，在按钮下方/旁侧就地展开带「Confirm」和「Cancel」的高雅内联确认条，绝不弹出浏览器原始 confirm 弹窗。
6. **无障碍减动支持**：
   - 全局包含 `@media (prefers-reduced-motion: reduce)` 降级规则，尊重用户系统防晕动偏好。

---

## 3. 商业模式、SKU 定价、追问加购与收款合规配置

### 3.1 品牌域名与多通道切换配置（`src/data/checkoutConfig.js`）
- **品牌名**：`Soren Saju & Oracle Lab`（彻底避开竞品 `Kismet K / korean-saju.com` 的重名纠纷）。
- **域名**：`https://saju.sorencraft.com`。
- **可切换结账配置与按钮隐私规范**：`ACTIVE_PROVIDER`（支持 `'kofi' | 'dodo' | 'creem'` 一键切换），所有购买按钮和 `/submit-brief/` 快捷按钮统一读取该配置：
  - **【前端按钮强制规范】**：严禁在面向消费者的购买按钮文本中露出 `(Ko-fi Commissions)`、`(Dodo)` 等后台收款平台名！所有前台购买 CTA 必须干净体面，统一写 **`Order Brief — \$7.90`** / **`Order Dossier — \$14.90`** / **`Order Synastry Dossier — \$24.90`**（底层跳转才指向配置好的结账链接）。
  - `kofi`（**首发默认主通道**）：Ko-fi 官方明确允许塔罗/星盘/命理定制 Commissions，不压款（即时进入个人 PayPal），支持买家无 PayPal 账号通过 Guest Credit/Debit Card 付款，大陆实名 PayPal 走官方人民币结汇（`0.5%–1%` 费率）；
  - `dodo` (`Dodo Payments`)：官方准入政策明文禁止以“纯人工劳动交付”为主的服务（更适合全自动 AI/SaaS），暂作备用或日后自动报告通道；
  - `creem` (`Creem.io Test Channel`)：官方明文禁售占卜结果并严审咨询类服务，仅预留中性标题 *Personalized Saju Life & Decision Reflection Dossier* 备用位。
- **严格禁词与合规措辞**：
  - 全站与所有 JS 数据字典严禁出现：`fortune telling`、`fortune-telling`、`predict the future`、`Eastern Chronobiology`、`100% accurate guarantee`、`lucky money`、`avoid disaster`、`here will drain your life`、`window.alert`、`window.confirm`、`window.prompt`。
  - 统一对外口径：`Traditional Korean Saju & Classic I Ching Interpretation for Self-Reflection (AI-assisted draft, personally checked and edited by Soren before delivery)`。

### 3.2 四档创始早鸟 SKU、按劳限流护栏与追问规则（基于实证市场调研）

> 定价原则：在目前 `1 USD ≈ 6.67 CNY` 汇率环境下，既比竞品 `korean-saju.com`（\$29）与 Etsy 主流定制（\$15–\$30）具备 30%–50% 价格优势，又通过**严格按档限制简报字数与是否含前事校盘**，死守每单有效时薪并杜绝低价套利。购买卡支持展示创始早鸟价与原锚价对比（例如 `\$14.90` *Launch · Reg. \$24*）。

| SKU ID | 面向用户的英文定价名 | 创始早鸟价 *(标准锚价)* | 客户提交规范与上限（由前后端按档严格校验） | 交付内容与门户自动追踪规则 | 交付时效承诺 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `single_brief` | **Single Question Quick Brief (+1 Clarification)** | **\$7.90** *(Reg. \$12)* | 自动或手填生辰城市 / 排盘或卦象码 + **1 个聚焦问题** + **严格限 300 词以内简报**（**不含过往年份定盘校时服务**，专接 `/oracle/` 轻问与单点抉择） | 1–1.5 页直答精简报告 + 可打印 A4 PDF + **1 次澄清追问**（交付起 **7 个自然日**内有效，限 **150 词**） | 核实付款及资料齐备后 **2 个工作日内** |
| `city_dossier` | **Saju Decision & City Comparison Dossier (+2 Clarifications)** *(主力爆款)* | **\$14.90** *(Reg. \$24)* | 自动/手填生辰城市 + **2 座候选城市 / 2 条职业路线对比** + **最高 800 词完整背景与现实约束** + **1–2 条过往里程碑年份（包含人工前事校盘）** | 2–3 页深度对比全案（显式结合八字喜忌、Soren 校盘断语与客户现实约束） + **2 次澄清追问**（交付起 **14 天**内有效，每次限 **250 词**） | 核实付款及资料齐备后 **2 个工作日内** |
| `synastry_strategy` | **Synastry / Annual Strategy Dossier (+2 Clarifications)** | **\$24.90** *(Reg. \$35)* | **Person A + Person B 双人生辰与合盘码**（或全年多季度策略规划） + **最高 800 词深度背景** + **过往验证年份（双盘人工校验）** | 3 页双人关系/合伙动态或全年决策策略报告 + **2 次澄清追问**（交付起 **21 天**内有效，每次限 **250 词**） | 核实付款及资料齐备后 **2 个工作日内** |
| `followup_pack` | **+2 Clarification Rounds Add-On** | **\$6.90** | 已有工单归零/将过期时，直接在 `/my-reading/` 内点击支付并**就地提交新结账 `Order ID`** | 调用 `POST /api/tickets/request-addon` 记入时间线并推流提醒站长；Soren 后台 1 键 `Approve Add-On (+2 Rounds, +14d)` 自动叠加并发邮件通知 | 核销后即时激活追问表单 |

---

## 4. 全站页面路由与 100% 详尽交互规格（`src/pages/`）

| 路由 | 源码路径 | Robots 策略 | 页面核心职责与必选消费者体验 |
| :--- | :--- | :--- | :--- |
| `/` | `src/pages/index.html` | `index, follow` | **Korean Saju 免费排盘 + 双人合盘 + 购买转化主页** |
| `/relocation/` | `src/pages/relocation.html` | `index, follow` | **真实矢量世界地图大圆航线投影 + City A vs. B 对比** |
| `/oracle/` | `src/pages/oracle.html` | `index, follow` | **沉浸式 3D 古铜钱六爻抛掷台 & 可摇动木质御神签梅花台** |
| `/sample/` | `src/pages/sample.html` | `index, follow` | **经历法精确验证的 3 页虚构决策样稿（可打印 A4 PDF）** |
| `/submit-brief/` | `src/pages/submit-brief.html` | `index, follow` | **零阻力提交简报页（含合盘双人动态表单 + 4 步进度指引）** |
| `/my-reading/` | `src/pages/my-reading.html` | `noindex, nofollow` | **客户专属报告门户、追问计次器、A4 导出、邮箱找回 & \$6.90 续费登记** |
| `/admin/` | `src/pages/admin.html` | `noindex, nofollow` | **Fail-Closed 私密命理 CRM、人工校盘重算持久化台、中文断语注入与 CSV 导出** |
| `/terms/` | `src/pages/legal/terms.html` | `index, follow` | **9 大章节商业级英文服务条款（支付风控过审级）** |
| `/privacy/` | `src/pages/legal/privacy.html` | `index, follow` | **9 大章节商业级隐私与 90 天脱敏清理政策** |
| `/refund/` | `src/pages/legal/refund.html` | `index, follow` | **8 大章节退款、算盘纠错保障、追问边界与拒付前置沟通条款** |

### 4.1 首页 `/` (`src/pages/index.html`) 详尽规格
1. **Hero 首屏信任矩阵**：明确承诺 Zero Email Wall、展示合规身份披露胶囊，放置 3 张高质感简介卡片及一键直达 `/sample/` 样稿的按钮。
2. **出生城市与自定义坐标（解决消费者找不到家乡城市的痛点）**：
   - 城市下拉按大洲 `<optgroup label="North America / Europe / Asia / Middle East, Oceania & Latin America">` 分组展示 60 座核心城市；
   - 提供 **`My birth city isn't listed (Custom Coordinates)`** 复选框/切换：勾选后允许修改自定义城市名、经度 `lng`、标准时区 `UTC offset` 与夏令时地区 advisory，不再强迫美国中西小城用户只能选芝加哥。
3. **四柱揭晓、真太阳时与 Pillar Inspector**：
   - 自动弹出美国/欧洲/澳洲历史夏令时提醒条（支持 `-1h / 0h / +1h` 一键核对）；
   - 结果区展示：**阶梯动画四柱卡片** + **点击任一柱展开的白话 Pillar Inspector** + **从 0% 丝滑生长的五行条** + **2026 丙午 / 2027 丁未 流年节奏卡片** + **十年大运 Daeun 时间轴**。
4. **双人合盘 Tab (`Dual-Chart Synastry`)**：
   - 仅保留 2 组明确标注 `(Fictional)` 的成年人虚构示例，严禁未核实名人或未成年人；
   - 同屏输出：**Structural Resonance Score**、天干五合（`甲己` 等）与日支关系（`六合/六冲/自刑`）分析、**双人五行互补列表（如 A 缺水而 B 盘水旺 32%）**、Person A 与 Person B 的四柱与五行对比卡；
   - 点击 `Order Synastry Dossier ($24.90) ->` 必须将 **Person A + Person B 完整对象 (`type: 'synastry'`)** 编入 `?c=SAJU1-...` 并带入 `/submit-brief/`。
5. **购买转化区（消除“点完付款按钮去哪儿”的焦虑）**：
   - 在价格卡片上方渲染可视化的 **「What Happens After Clicking Pay? (4-Step Timeline)」** 横向步骤条；
   - 3 档定价卡（`$7.90 / $14.90 / $24.90`，含原锚价对比及各自字数/校盘边界）直连 `checkoutConfig.js`，按钮统一呈现干净品牌动作词（`Order Brief — $7.90` 等，不露出 Ko-fi/Dodo 等通道词）+ 底部公开澄清边界原文 + `/my-reading/` 与 `$6.90` 续问提示；**全页零 `<input type="email">`**。

### 4.2 城市对比页 `/relocation/` (`src/pages/relocation.html`) 真实世界地图与大圆航线规格
1. **禁止两个空白同心圆！必须实现真正的矢量世界地图 (`viewBox="0 0 1000 500"`)**：
   - 地图底图使用**内联多边形 SVG 大陆轮廓**（严格覆盖：**北美格陵兰/阿拉斯加/美国/墨西哥、南美、欧洲+英国爱尔兰、非洲+马达加斯加、中东+印度半岛、东亚中国+朝鲜半岛+日本列岛、东南亚与印尼、澳大利亚+新西兰**），配合经度 `30°` / 纬度 `30°` 精细网格线与突出显示的赤道 (`0°`) 虚线；
   - 标准等距圆柱投影公式：`x = ((lng + 180) / 360) * 1000`，`y = ((90 - lat) / 180) * 500`；
   - 地图上以小淡点渲染全部 60 座内置城市（鼠标悬停显示城市名称，**点击地图上的城市小点还可直接设为 City A 或 City B，或支持搜索过滤**！）；
   - 支持 **Custom Coordinates** 开关输入未收录的候选城市。
2. **真实球面大圆航线与跨日界线（太平洋航线）处理（`cityCompareEngine.js` 提供 `computeGreatCirclePoints`）**：
   - 从 `Origin -> City A` 与 `Origin -> City B` 计算真实球面插值（Slerp）28 个航点：当相邻两点经度差 `|Δlng| > 180°`（例如 `Seoul 127°E` 飞往 `Chicago 87.6°W` 跨太平洋最近航线）时，算法自动按 `+/-180°` 国际日界线边缘拆分两段 `<path>`，**绝不允许线条像 Bug 一样从日本横穿欧洲和非洲才连到美国**（同时在图例提示是极地/大圆最短航线，或旁侧保留九宫方位罗盘直观展现指南针方位角！）；
   - 两条大圆航线均具备：**底层发光轨道线 + 上层流动虚线动画 (`@keyframes arcDashFlow`)**，起点、City A（朱砂 `#A63D2D`）与 City B（青瓷 `#2D6351`）均带有 **双层扩散脉冲信标 (`@keyframes beaconPulse`) + 悬浮城市名与复合得分胶囊**。
3. **双栏对比卡片与公式透明度**：
   - 并列展示 **Lo Shu 九星方位罗盘**（标注当年的 `五黄煞 Goou-Satsu`、`暗剑煞 Anken-Satsu`、`本命星 Honmeisatsu` 与喜用方）与 **City A vs. City B 得分卡片**；
   - 内置折叠式 `<details> How is this 60/40 Cultural Score Calculated?</details>` 透明展示：五行补益公式权重、`2026 vs 2027` 年度切换对比，及显眼的免责声明条（*to be weighed alongside your rent, job offer, and family ties*）；**零 `<input type="email">`**。

### 4.3 双模式算卦工作室 `/oracle/` (`src/pages/oracle.html`) 3D 铜钱与御神签规格
1. **顶部问题引导**：提供问题输入框 + 4 枚一键填入的「优质自省问题芯片（Good Question Prompts）」，引导海外用户从现实困境与行动取舍出发提问（如 *"What trade-off am I overlooking between Role A and Role B?"*）。
2. **Tab A：I Ching 3-Coin Toss (`Classical Najia Liuyao 六爻`) —— 必须做出真正仪式感**：
   - **主舞台为「天圆地方古铜钱抛掷盘（Casting Tray）」**：渲染 **3 枚细腻 SVG 古铜钱（外圆内方孔、仿唐/韩常平通宝字体刻纹的阳面 Heads `3` 与简约纹饰阴面 Tails `2`）**；
   - **3D 物理翻转动画**：每次点击抛掷，3 枚铜钱分别以交错延时（`0ms, 60ms, 120ms`）与随机微倾角执行 `rotateX(1080deg) rotateY(720deg)` 3D 翻转（CSS `perspective: 900px`）并落定正反面，当场算出并播报本次铜钱组合（例如 `Two Heads (3+3) + One Tail (2) = 8 · Young Yin Static`）；
   - **双操作模式**：
     - **`Toss Next Line (1/6 → 6/6)`**：支持消费者带着静心默念亲手一爻一爻点出全部六爻！右侧「卦象构建台」从下往上（Line 1 初爻 → Line 6 上爻）每抛一爻便平滑滑入亮起一条阴/阳爻（`6` 老阴标蓝/紫 `×` 脉动、`9` 老阳标朱砂 `○` 脉动），第 6 爻落定后自动触发完整排盘与八宫揭晓；
     - **`Auto-Cast All 6 Lines`**：以每次 `260ms` 的节奏自动连续抛掷展示完 6 爻动画，兼顾效率与仪式感；
     - **`Reset Cast`**：一键清盘重占；
   - **折叠的物理铜钱手工录入抽屉 (`<details>`)**：将 6 个阴/阳/老阴/老阳下拉选择框整齐折叠在 `<details> Already tossed physical coins on your desk? Enter lines manually</details>` 中，既保留了传统手摇用户的兼容，又不破坏主界面高级感；
   - **结果区**：本卦 vs 变卦 SVG、八宫与世应徽章、六爻详表（初爻至上爻 / 自下而上清晰排列含纳甲地支五行/六亲/六神/世应标识）+ 可展开的 **Beginner Field Guide**（简明解释世爻、应爻与动爻怎么看）+ 直达 `/submit-brief/?tier=single_brief&c=...`（`Ask Soren to Review This Cast ($7.90) ->`）。
3. **Tab B：Meihua Number & Omikuji Wooden Cylinder (`梅花易数 & 御神签`)**：
   - **可点击交互的柏木御神签筒 SVG (`Cedar Omikuji Cylinder`)**：点击 **`Shake Cylinder & Draw Stick`** 后，木筒执行真实的摇晃物理动画（`@keyframes omikujiShake`），随即从筒口抽出一根带刻度汉字的竹签（`@keyframes stickSlideUp`）并填入 3 个正整数 `(N1, N2, N3)`（用户也可以直接手工输入自己想到的三个心念数字再点 `Compute Meihua Cast`）；
   - **和纸御神签结果卡（Washi Fortune Slip）**：带朱砂竖版印章 `大吉 Daikichi / 中吉 Chukichi / 吉 Kichi / 小吉 Shokichi / 末吉 Suekichi`，透明列出 `N1 % 8`、`N2 % 8`、`(N1+N2+N3) % 6` 每步算式，图示 **体卦（Ti · Host）vs 用卦（Yong · External）** 五行生克关系，并列展示 **本卦 (Base) · 互卦 (Nuclear Process) · 变卦 (Changed Shift)** 三联卡；
   - 一键带走完整梅花参数到 `/submit-brief/`；**零 `<input type="email">`**。

### 4.4 经历法真实验证的 3 页示例档案 `/sample/` (`src/pages/sample.html` & `src/data/sampleDossiers.js`)
- **必须修复 V1 的历法穿帮细节**：虚构主角 **Elena** 设定为 **`Born March 21, 1994 at 20:00 Local Clock (Age 32 in 2026)`**，其真实八字已在 `lunar.js` 中严密验算完全匹配 **`甲戌 · 丁卯 · 丙午 · 戊戌`**（日主丙火坐午刃、两戌库干燥，2026 丙午流年火炎土燥，喜水 `壬/癸` 调候与金 `庚/辛` 疏通）。
- **过往验证里程碑必须与真实干支一致**：
  - `2020 (庚子 · Gyeong-Ja · Metal over Water)`：调换到轨道交通便利的团队后工作平稳晋升——实证命局**极喜金水调候清凉**；
  - `2023 (癸卯 · Gye-Myo · Wood feeding Fire)`：多项目叠加上下班界限模糊导致过劳——实证**木火过旺及高通勤消耗极易引发透支**。
- **3 页完整结构清晰标注**：Page 1 直答结论与 3 条现实硬约束（`$2,100` 房租上限、奥斯汀 4 天高温自驾通勤 vs 芝加哥 2 天轨交混合办公、伊利诺伊州年迈父母 45 分钟车程看护）→ Page 2 验盘与 4 维度矩阵对比表 → Page 3 三条可自行核实的具体签约与谈薪行动动作 + 澄清追问范围提示。支持 A4 打印 CSS。

### 4.5 买后简报提交页 `/submit-brief/` (`src/pages/submit-brief.html`) 详尽规格
1. **顶部 4 步支付→提交→交付指引条** + 一键呼出结账链接 (`checkoutConfig.js`) + 样稿/合规规则提示。
2. **智能识别 `?c=SAJU1-...` 与预填状态徽章**：
   - 自动解码并展示蓝色/青瓷色**「已绑定上下文横幅」**（例如 *"Prefilled from your City A vs. B Calculator: Seoul -> Chicago vs. Austin (2026)"* 或 *"Attached Oracle Cast: I Ching Hexagram #1 Qian -> #44 Gou"*）；
   - 若为 `relocation`：自动将 `Option A` 填为 City A 名称、`Option B` 填为 City B 名称；
   - 若为 `synastry`：自动选中 `synastry_strategy`、展开 Person B 栏位并将 Person A 与 Person B 全套生辰填入！
3. **随套餐动态变形的表单结构**：
   - 当 **`tier === 'synastry_strategy'`** 时：平滑展开 **Person B Birth Details（Partner / Co-Founder）** 区块（Birth Date、Birth Time、Time Unknown 复选框、Birth City / Custom Coords、Gender），并在提交时随 `personA` 一并封装入 `raw_birth_json` 与 `reading_code`；
   - 任何时候都支持用户在表单内**顺手重填或修改生辰资料**，并支持 **Custom unlisted city coordinates**。
4. **内容上限随套餐自动联动与防错提示**：
   - **动态背景字数进度条**：切换套餐时自动切换上限校验与计数器——选择 `single_brief (\$7.90)` 时显示 **`Words: XXX / 300 (Quick Brief limit)`**，并友好提示“需要 800 词深谈与过往校盘可切换 \$14.90 主力档”；选择 `city_dossier (\$14.90)` 或 `synastry_strategy (\$24.90)` 时显示 **`Words: XXX / 800`**，超限阻止提交并弹出 Toast 提示；
   - **1–2 个过往关键年份事件框**：标注 *“Included in \$14.90 & \$24.90 tiers for manual hour/element calibration”*（选 `single_brief` 时隐藏或标明仅高阶档提供校盘）；
   - 隐私最小化红线提醒 + `18+` 与条款/退款政策知情确认勾选框。

### 4.6 客户专属门户与邮箱找回页 `/my-reading/` (`src/pages/my-reading.html`) 详尽规格
1. **门户找回 / 登录视图**：
   - `Checkout Email + Order ID`：精确匹配则直接跳转 `/my-reading/?ticket=...&token=...`（若同一邮箱+单号有记录也列出列表）；
   - 仅输入 `Checkout Email` 留空 `Order ID`：HTTP 响应**永远返回统一的防枚举提示文案**（绝不泄漏该邮箱下有几单或任意 Token），后端通过 Resend 安全发送其名下所有有效私有链接至该邮箱！
2. **报告门户全视图**：
   - **5 阶段实时状态进度条**（`Brief Received` → `Payment Verified & Calibrating` → `Dossier Delivered` → `Clarification Active` → `Completed / Refunded`）；
   - **已校准的四柱/合盘/卦象卡片**：严格读取 Soren 在后台保存校准后的 `raw_birth_json` 与 `reading_code` 渲染（如果客户当初不确定时辰，而 Soren 在后台通过前事定盘反推出 `戊戌` 时并保存，客户门户此处**必须同步展示 Soren 校准后的完整四柱**；如果是合盘工单，同屏显示 Person A 与 Person B 双盘；如果是六爻/梅花工单，展示本卦与变卦卡！）；
   - **报告正文与 A4 打印排版**：安全支持 `#`、`##`、`###`、有序/无序列表、Markdown 表格、`>` 引用块、分隔线、行内加粗/斜体/代码（严格经过 `UI.esc()` 转义防 XSS），右上角 `Download A4 PDF`（触发优化过的 `@media print` 样式）；
   - **追问计数器 & 到期倒计时**：醒目展示 `Clarification Rounds Remaining: X / Y (Expires YYYY-MM-DD · N days left)`，下方列出完整对话时间线与动态限词追问输入框（`single_brief` 限 `150` 词，`city_dossier`/`synastry_strategy` 限 `250` 词，带确认消耗 1 次额度的内联确认条）；
   - **闭环 `$6.90` 加购恢复流（补齐 V1 断点）**：当额度耗尽或过期、表单锁定时，不仅给出 `$6.90` 结账按钮，下方紧跟 **「Already paid the \$6.90 Add-On? Submit your new Order ID to unlock +2 rounds」** 内联表单，客户填入新的 `addon_order_ref` 后调用 `POST /api/tickets/request-addon`，立刻在工单留痕并实时推送微信/QQ 通知 Soren 核销！

### 4.7 轻量命理 CRM 与校盘发单后台 `/admin/` (`src/pages/admin.html`) 详尽规格 —— **【全中文界面硬要求】**
> **语言隔离原则**：面向海外买家的公开站与 `/my-reading/` 保持纯正地道英文；但 `/admin/` 仅供站长本人使用且 `noindex, nofollow`，**因此 `/admin/` 页面必须采用 `<html lang="zh-CN">`，从登录框、顶部导航、漏斗看板、订单列表、按钮、状态徽标、Toast 提示、十神藏干排盘预览到校盘面板，100% 使用全简体中文显示**（内部发给 AI 用来生成客户报告的 Master Prompt 输出要求保持英文成稿）。

1. **全中文登录鉴权与锁屏**：登录页显示「Soren 命理 CRM 与校盘工作台」，仅存 `sessionStorage`，401 即跳回登录卡并弹出中文 Toast 错误；支持一键「锁屏退出」。
2. **CRM 队列、买家历史聚合与 CSV 财务对账**：
   - 左侧列表使用中文状态徽标（`待核实付款` / `待精批分析` / `客户发起追问` / `已交付` / `已关闭` / `已退款`），并显示同邮箱累计历史订单数徽章 **`历史订单: N 单`**；
   - 点击任意工单上方的 **`只看该买家全部订单`** 可一键筛选该买家的所有历史上下文；
   - 顶部工具栏提供 **1 键 `导出对账 CSV` 按钮**：导为干净财务 CSV（列含 `ticket_id, created_at, tier, payment_provider, order_ref, payment_verified, customer_email, status, rounds_used, rounds_total, expires_at, updated_at`），并对所有单元格做 RFC 4180 引号转义及 **CSV 公式注入防护**（以 `=`, `+`, `-`, `@`, `\t`, `\r` 开头的文本前缀单引号 `'`）。
3. **核对收款与 `$6.90` 加次核销**：
   - 1 键 `核实已收款`；
   - 针对 `$6.90` 加购申请，提供 1 键 **`核销加购 (+2 轮追问 / +14 天)`** 快捷按钮及自定义额度框；
   - 提供带内联中文确认条的 `关闭工单` 与 `标记已退款（硬锁追问）` 按钮。
4. **全中文全能人工校盘台（修复 V1 全部 2 处校盘 Bug）**：
   - 后台盘面预览**直接渲染中文命理术语**：完整显示四柱干支、纯中文十神（`偏财 / 正官 / 伤官 / 日主` 等，不要只显示英文）、十二地支中文藏干与五行百分比；
   - 同时支持中文控件切换：`真太阳时修正`、`夏令时校准 (-1h / 0h / +1h)`、`23:00 早晚子时分界（晚子同日 / 23点提前换日）`，以及直接修正客户填错的 `出生日期 / 钟表时间 / 出生城市 / 时辰未知`；
   - 提供 **`年 / 月 / 日 / 时` 四柱手工干支覆盖输入框**：
     - **未知时辰反推救援规则**：哪怕原工单标记了 `unknownTime: true`，只要 Soren 在 `手工覆盖时柱` 输入有效两字干支（如 `戊戌`），引擎**立刻将该时柱激活为已知校准时柱**（标注“已由主理人通过过往事件校定时辰”）；
     - **完整联动重算规则**：覆盖任意柱之后，`sajuEngine.js` 必须按照新的 `Day Stem` 与各柱新干支**重新查询十二地支藏干 (`hiddenStems`)，全部重算天干十神与藏干十神 (`tenGod` / `hiddenTenGods`)，并重新汇总五行分布与日主强弱平衡**！
   - 若工单为 **Synastry 合盘** 或 **Oracle 六爻/梅花**，后台同屏用中文完整解码展示 Person B 盘面与合盘互动，或六爻/梅花本卦/互卦/变卦、世应与体用生克！
5. **校盘持久化与中文断语注入（防脱敏泄露）**：
   - 点击 `保存校准与断语` 或 `发布报告并邮件通知客户` 时，**自动将当前校准开关 + 手工覆盖四柱 + 校正后生辰写回数据库 `raw_birth_json`**，让客户英文门户 `/my-reading/` 看到的盘面与你完全一致！
   - 明确区分两个中文输入框：
     - **`主理人中文核心断语（自动注入 AI 脱敏提示词，不出客户界面）`**：填入你的核心命理/塔罗断语，**会注入脱敏 Master Prompt**；
     - **`CRM 内部私有备注（仅管理员可见，绝不进提示词或客户接口）`**：纯私有客户记录（如对账备注）；
   - 点击 `一键复制已脱敏 AI 英文成稿提示词` 时自动经由 `promptRedactor.js` 剥离全部邮箱、单号、电话、7位以上数字编号、网址 Token 及用户选填人名，保留 4 位年份、`$2,100` 等预算数字及 Soren 的中文断语，复制到剪贴板并弹中文 Toast。
6. **内置全中文转化漏斗与自我访问过滤看板（顶部可折叠看板）**：
   - 在 `/admin/` 顶部呈现 **`访客转化漏斗与瓶颈诊断`** 看板（支持切换 `今日 / 近 7 天 / 近 30 天`），全中文展示 6 级漏斗数据与转化百分比：`进站会话` → `有效停留≥10s` → `实际排盘/摇卦（分四柱/合盘/城市/六爻/梅花明细）` → `看过样稿/定价卡` → `点击付款跳转（分$7.90/$14.90/$24.90明细）` → `成功提交工单`；
   - 显示由系统自动用中文高亮的**最大掉队瓶颈建议**（例如：若 `点击付款` 到 `提交工单` 掉单超过 65%，提示立刻检查 Ko-fi / PayPal Guest 结账引导）；
   - 提供 **1 键开关「在本浏览器屏蔽我自己的访问统计 (`localStorage.soren_ignore_track = '1'`)」**，防止站长自己在电脑/手机上调试或日常打开后台看单时污染访客数据！

### 4.8 转化追踪架构（自建无隐私 D1 漏斗 + GSC + 隔离式可选 Microsoft Clarity）
1. **第一方抗拦截无隐私漏斗（主力定量引擎）**：
   - **零 Cookie、零 IP、零个人隐私数据、不被 uBlock/Brave 拦截**：全部公共页面引入极轻量埋点助手 `SorenUI.trackEvent(event, page, meta)`（写入 `saju.sorencraft.com/api/track`），使用 `navigator.sendBeacon`（降级 `fetch(..., { keepalive: true })`）保证出站跳转不丢包，并用浏览器单标签 `sessionStorage` 去重（每个会话每页每事件仅计 1 次，确保转化率永远真实可控在 `0%–100%`）；若 `localStorage.soren_ignore_track === '1'` 或处于本地测试且未显式开启则静默跳过。
   - **必埋 7 类核心诊断事件（`event` 与允许值白名单由后端强校验，非白名单事件一律返回 HTTP `400` 拒收防脏数据）**：
     - `visit_session`（`meta`: 来源桶 `google | reddit | x | internal | other`，绝不存完整带参 URL）；
     - `engaged_10s`（停留满 10 秒或有效滚动 >= 25%，精准剥离误触秒关流）；
     - `tool_computed`（`meta`: `'saju' | 'synastry' | 'relocation' | 'iching_coin' | 'iching_auto' | 'meihua_shaker' | 'meihua_manual'`，统计“进站后到底有没有真正排盘/摇卦”）；
     - `pillar_inspected` / `chart_link_copied`（衡量结果深度互动）；
     - `sample_viewed` / `sample_completed`（`IntersectionObserver` 监测看 `/sample/` Page 1 并滚动至 Page 3 行动区，诊断样稿说服力）；
     - `pricing_viewed`（`IntersectionObserver` 监测 `#pricing` 真正进入视口，避免误把“用户没往下滑”当成“价格太贵”）；
     - `cta_to_brief_clicked` / `checkout_clicked`（记录具体 `tier`，点击外链结账时 `sendBeacon` 上报）+ 服务端成功建单自动记入 `brief_submitted`。
2. **可选 Microsoft Clarity 公开页定性录屏开关（严格脱敏隔离）**：
   - 在 `src/data/checkoutConfig.js` 中预留 `ANALYTICS_CONFIG = { clarityId: '' }`（默认空值不加载外部脚本；当站长后续填入 Clarity Project ID 时按以下安全硬规范动态注入）：
   - **硬隔离禁令（`check-kismet.py` 强制审计）**：Clarity 脚本**绝对禁止出现在 `/admin/` 与 `/my-reading/`**，否则会把付费报告和买家隐私故事录进第三方云端！仅允许在公共页（`/`、`/relocation/`, `/oracle/`, `/sample/`, `/submit-brief/`）触发，且所有输入表单外层容器必须带 `data-clarity-mask="true"` 并在说明文档提示后台开启 Strict Masking 与 EU Consent Mode。
3. **搜索曝光（"搜到但没点开"）**：在 Google Search Console（已验证 `sorencraft.com` 域）绑定并提交 `https://saju.sorencraft.com/sitemap.xml`，通过 Impressions vs. CTR 直接排查曝光但未点击关键词。

### 4.9 支付风控过审级商业法律页 (`/terms/`, `/privacy/`, `/refund/`)
> **严格禁止 30 行的敷衍占位页面！** 每个页面必须由真实、严谨、易于阅读的英文商业法律文本构成，**每页至少 8 个完整编号章节（>= 650 英文词）**，确保 Dodo Payments / Creem.io / PayPal / Ko-fi 人工审单员零挑刺通过：

1. **`/terms/` — Terms of Service（必须覆盖 9 章）**：
   - `1. Service Identity & Reflective Nature`（明确自称传统东方文化自省与个人决策辅助读解，AI 辅助起草 + Soren 人工校盘审阅）；
   - `2. Eligibility (18+ Age Gate)`；
   - `3. Scope of Practice & Non-Advisory Disclaimer`（非医疗/心理/法律/税务/移民/投资专业建议，客户需独立承担决策责任）；
   - `4. One-Time Dossiers, Turnaround & Customer Cooperation`（明确 2 个工作日自付款核实且简报齐备时起算，7 天未补全可申请退回）；
   - `5. Clarification Window & Fair Scope`（`single_brief`: 1 轮 7 天内限 150 词；`city_dossier`: 2 轮 14 天内每轮 250 词；`synastry_strategy`: 2 轮 21 天内每轮 250 词；换人换题需另购）；
   - `6. Client Privacy Responsibilities`（禁止提交他人隐私姓名、身份证件与住址）；
   - `7. Intellectual Property & Personal License`（交付报告仅供买家个人阅读与打印留存，禁商用转售与再分发；工具与文章版权归 Soren Saju & Oracle Lab）；
   - `8. Limitation of Liability & Chargebacks Pre-Notice`；
   - `9. Modifications & Contact`（唯一官方联系邮箱 `soren@sorencraft.com`）。
2. **`/privacy/` — Privacy Policy（必须覆盖 9 章）**：
   - `1. Zero-Account, Zero-Email Free Calculators`（声明 `/`, `/relocation/`, `/oracle/` 100% 本地浏览器运算）；
   - `2. Information Collected for Paid Dossiers`（精确列出 `raw_birth_json`、邮箱、单号、简报与里程碑文字、追问纪录）；
   - `3. Automatic PII Redaction Prior to AI Assistance`（写明进入 AI 辅助润色前通过 `promptRedactor.js` 正则剥离邮箱、订单号、人名与电话为 `[REDACTED]`）；
   - `4. Legal Bases & Consent (GDPR / International Visitors)`；
   - `5. Infrastructure & Sub-Processors`（如实披露 Cloudflare Pages & D1 存储、Resend 邮件投递、以及第三方结账平台 Ko-fi / PayPal / Dodo Payments / Creem 独立处理支付卡信息，本站不触碰信用卡号）；
   - `6. Cookies, Anonymous Aggregate Funnel & Optional Clarity`（如实声明：本站主漏斗仅在自有服务器对 `page + event + UTC date` 做纯数字匿名累加计数，不设广告追踪 Cookie、不存 IP/UA/生辰；仅 `/admin/` 使用 `sessionStorage` 存放短期登录凭据；若开启可选公开页 UX 热力图 Microsoft Clarity，明确说明仅限公开工具页、开启 Strict Masking 且严禁加载于 `/my-reading/` 与 `/admin/`，欧洲/英国访客受 Consent 信号控制）；
   - `7. Retention & 90-Day Automatic Deletion Commitment`（结案追问期满后 90 天内清除或匿名化敏感简报数据）；
   - `8. Your Rights (Access, Export, Correction, Immediate Erasure via soren@sorencraft.com)`；
   - `9. Children's Privacy & Policy Updates`。
3. **`/refund/` — Refund & Clarification Policy（必须覆盖 8 章）**：
   - `1. Unconditional Pre-Drafting Cancellation & Full Refund`（报告尚未开始制作与发单前随时全额退）；
   - `2. Late Delivery Guarantee`（逾期未在 2 个工作日交付可选择改期或全额退）；
   - `3. Free Chart Recalculation & Material Error Remedy`（若四柱排盘/真太阳时经度/基础算法出错或内容与订单实质不符，免费重做；实质无法修正则退款）；
   - `4. Non-Refundability of Bespoke Delivered Work`（一经实质性人工精批交付，非计算错误外不支持无理由退货，并说明原因）；
   - `5. Detailed Clarification Window Rules`（7/14/21 天窗口、1 轮 = 1 个聚焦问题、按套餐限 `150 / 250` 词、多问题合一封邮件时引导挑选其一再扣次、未过期加购 `\$6.90` 规则）；
   - `6. Add-On Clarification Pack ($6.90) Policy`；
   - `7. Payment Processor Fees & Currency Settlement Notes`；
   - `8. Friendly Dispute Resolution Before Chargeback`（请先发邮件到 `soren@sorencraft.com` 提供 `Ticket ID` 与 `Order ID`，48 小时内优先协商退补，避免银行拒付争议）。

---

## 5. 数据库 Schema（`schema.sql`）与全量 9 个后端接口（`functions/api/` + `scripts/local_server.py`）

### 5.1 `schema.sql`（严格同时兼容 Cloudflare D1 与 Python SQLite3）
1. **`tickets` 表**：保持 `ticket_id`, `access_token`, `tier`, `payment_provider`, `order_ref`, `payment_verified`, `customer_email`, `reading_code`, `raw_birth_json`, `question`, `option_a`, `option_b`, `background_context`, `past_milestones`, `practitioner_notes`, `status`, `rounds_total`, `rounds_used`, `expires_at`, `delivered_report_md`, `created_at`, `updated_at`。
   - **重要扩展**：`raw_birth_json` 存储结构化 JSON：
     `{ "birth": {...}, "personB": {... | null}, "calibration": { "useTrueSolar": true, "dstOffsetHours": 0, "ratHourSect": 2, "manualOverrides": {...}, "calibratedPillars": "...", "unknownTimeRescued": false } }`
   - 保持 `idx_tickets_order_ref_unique`（忽略空字符串）。
2. **`ticket_messages` 表**：
   - `sender_role` CHECK 约束扩展为：`('customer_brief', 'admin_report', 'customer_followup', 'customer_addon', 'admin_reply')`。
3. **`funnel_daily` 表（纯匿名聚合漏斗统计表，绝不存 PII）**：
   ```sql
   CREATE TABLE IF NOT EXISTS funnel_daily (
     day TEXT NOT NULL,
     event TEXT NOT NULL,
     page TEXT NOT NULL,
     meta TEXT NOT NULL DEFAULT '',
     hits INTEGER NOT NULL DEFAULT 0,
     updated_at TEXT NOT NULL,
     PRIMARY KEY (day, event, page, meta)
   );
   ```

### 5.2 安全红线与 9 个 API 接口全规格（Cloudflare Pages Functions 100% 镜像至 `scripts/local_server.py`）
- **【安全红线 · Fail-Closed】**：`functions/api/_lib/utils.js` 中的 `verifyAdminBearer(request, env)` **严禁包含任何硬编码默认密码（如 `'soren-admin-dev'`）**！必须严格检查：
  ```js
  export function verifyAdminBearer(request, env) {
    const expected = env && env.ADMIN_PASSWORD ? String(env.ADMIN_PASSWORD).trim() : '';
    if (!expected) return false; // Fail-Closed in production if secret missing
    ...
  }
  ```
  （仅允许 `scripts/local_server.py` 在本地无环境变量启动时打印清晰提示并使用本地测试口令，生产代码绝对不允许后门）。
- **接口清单**：
  1. **`POST /api/tickets/submit`**：按 `TIER_CONFIG[tier]` 校验 `customer_email`、`question`（<= 600 chars）、`background_context`（必填，按档位强制校验字数上限：**`single_brief <= 300 words`**，**`city_dossier` / `synastry_strategy <= 800 words`**，超限返回 HTTP `400`）、`order_ref` 防重（重复返回 `409`）。生成 `ticket_id` 与 32 位 `access_token`，写入初始 `rounds_total`（`1 / 2 / 2`），存入 `raw_birth_json`（兼容单人与合盘 `personB`），自动补齐 `reading_code`。非阻塞派发 **PushPlus/ServerChan 微信新单提醒** + **Resend 站长 QQ 邮箱留底 + 客户确认回执**。返回 `201 { ok: true, ticket_id, access_token, portal_url, rounds_total }`。
  2. **`GET /api/tickets/view?ticket=...&token=...`**：严格校验 `token`；**绝对禁止**向前端吐出 `practitioner_notes`（支持可选的 `internal_notes` 与 `practitioner_notes` 均不出客户端，用静态/后端校验断言零泄露）。计算并返回 `can_followup`、`is_expired`、`rounds_remaining`、`max_followup_words`（150/250）与全量 `messages`。
  3. **`POST /api/tickets/lookup-by-email`**：
     - 带 `email + order_ref`：精确核对后返回直接 `portal_url`（或 `404`）；
     - 仅带 `email`：无论是否存在均返回 **统一 HTTP `200` 文案（零 Token、零状态暴露）**，后台悄悄把有效门户链接列表通过 Resend 发往该邮箱。
  4. **`POST /api/tickets/followup`**：校验 `token`、`body` 非空且 **<= `TIER_CONFIG[tier].maxFollowupWords`**（`single_brief` 为 `150` 词，`city_dossier`/`synastry_strategy` 为 `250` 词）、状态为 `delivered` 或 `followup_pending`、未过期；执行原子条件更新 `WHERE ticket_id = ? AND access_token = ? AND rounds_used < rounds_total AND ...`（affected rows == 0 则返回 HTTP `409`）；写入 `customer_followup` 并实时推流 **微信 + QQ 邮箱“客户追问通知”**。
  5. **`POST /api/tickets/request-addon`** *(新增闭环接口)*：校验 `ticket_id + token` 及 `addon_order_ref`（必填，去重防误点），写入一条 `sender_role = 'customer_addon'` 消息（内容含新单号与支付渠道），并立刻触发 **微信 PushPlus + QQ 邮箱“客户加购 \$6.90 追问包待核销”提醒**！返回 `200 { ok: true }`。
  6. **`POST /api/admin/tickets`**：Bearer 鉴权（未授权/空密钥一律 `401`），按创建时间倒序返回全部工单、每单 `email_order_count` 同邮箱订单总数及完整消息。
  7. **`POST /api/admin/action`**：Bearer 鉴权，支持 5 个 `action`：
     - `verify_payment`：置 `payment_verified = 1`，推进状态并支持调整 `rounds_total` / `extend_days` / `practitioner_notes`；
     - `approve_addon` *(新增)*：一键 `payment_verified = 1` + `rounds_total = rounds_total + 2` + `expires_at` 在当前时间或原到期日较晚者上顺延 `14` 天 + 若状态为 `closed` 则重新激活为 `delivered`，并自动邮件通知客户追问额度已到账！
     - `save_notes`（或 `save_calibration`）：同时更新 `practitioner_notes` 与校准后的 `raw_birth_json`（确保客户门户与后台盘面实时同步）；
     - `publish_report`：首次发布写入 `delivered_report_md` 并按套餐计算 `expires_at`（`single_brief`: `+7` 天，`city_dossier`: `+14` 天，`synastry_strategy`: `+21` 天）；追问回复写入 `admin_reply`；同时**保存校准后的 `raw_birth_json` 与 `practitioner_notes`**，并自动发 Resend 邮件告知客户前往 `/my-reading/` 查看（附摘录与链接）；
     - `close_or_refund`：置为 `closed` 或 `refunded`，立刻锁死追问与加购提交。
  8. **`POST /api/track`** *(新增匿名漏斗接口)*：接收 `sendBeacon` / `fetch` 发来的 `{ event, page, meta }`，严格核对 `event` 白名单（`visit_session`, `engaged_10s`, `tool_computed`, `pillar_inspected`, `chart_link_copied`, `sample_viewed`, `sample_completed`, `pricing_viewed`, `cta_to_brief_clicked`, `checkout_clicked`, `brief_started`）与允许公开页面白名单（严禁 `/admin/` 与 `/my-reading/`），清洗截断 `meta`（禁止传入任何 `@` 邮箱或超 40 字符字符串），以当日 UTC `YYYY-MM-DD` 执行 UPSERT 累加 `hits = hits + 1`。同时在 `POST /api/tickets/submit` 建单成功时服务端自动记一条 `brief_submitted`！
  9. **`POST /api/admin/funnel`** *(新增，或合并至 `POST /api/admin/tickets` 返回)*：Bearer 鉴权（未授权 `401`），按传入 `days`（默认 `7` / `30` / `1`）聚合返回 `funnel_daily` 分事件与分页面汇总统计，供 `/admin/` 漏斗诊断看板直接绘图。

---

## 6. 核心 JS 数学、历法、地图几何与校盘重算引擎（`src/engine/`）

1. **`trueSolarTime.js`**：
   - `4 * (lng - tz * 15) + EquationOfTime(dayOfYear) + dstOffsetHours * 60`；
   - `unknownTime: true` 时强制禁止用 12:00 计算时柱，保留 `clockDate` 供年月日三柱交节计算，返回 `unknownTime disclaimer`。
2. **`sajuEngine.js`（关键修复点）**：
   - 基于本地 `src/vendor/lunar.js` + `eightChar.setSect(2)`（支持动态切换 Sect 1）；
   - **手工改柱与十神藏干全重算 (`applyManualOverrides`)**：
     - 维护完整的 `HIDDEN_STEMS_BY_BRANCH`（十二地支标准本气/中气/余气藏干表）与基于五行阴阳生克的 **`computeTenGod(dayStem, targetStem)`** 函数；
     - **当 `overrides.hour` 为合法两字干支（例如 `戊戌`）时**：即使输入为 `unknownTime: true`，也**强制生效该时柱并标记 `effectiveUnknownTime = false`、`unknownTimeRescuedByOverride = true`**！
     - 当任意一柱（含日柱本身）被手动修改后，**必须以最终确定的日干 (`finalDayStem`) 为基准，全部重算年/月/日/时四柱的天干十神与地支全部藏干十神**，随后重新调用 `computeFiveElements` 与 `assessDayMasterBalance`，绝不允许残留旧柱十神或旧五行权重！
   - 保留 `compareCharts(chartA, chartB)` 用于双人合盘天干五合、日支关系与五行互补计算。
3. **`nineStarKiEngine.js`**：
   - 严格按 `lunar.js` 精确立春 (`立春`) 秒级时间确定九星本命年；实现洛书飞星、五黄煞、暗剑煞与本命的杀/本命杀判定。
4. **`cityCompareEngine.js`**：
   - Haversine 球面距离 + 大圆初始方位角 + 方位象限映射（`< 35 km` 判为 `Center / Local Baseline`）；
   - **新增 `computeGreatCirclePoints(lat1, lng1, lat2, lng2, steps)`**：返回按国际日界线（`|Δlng| > 180°`）自动拆分为 1 或 2 条干净连续经纬度折线段的球面大圆路径点数组，供 `/relocation/` 矢量世界地图直接投影渲染平滑航线！
   - 保持 `Saju 60% / Nine Star Ki 40%` 透明可追溯评分。
5. **`oracleEngine.js` & `src/data/hexagrams64.js`**：
   - Mode A（`castIChingCoins`）：6 次 `[6,7,8,9]` 铜钱，八宫纳甲世应六亲六神装卦；
   - Mode B（`castMeihuaOmikuji`）：`(N1, N2, N3)` 先天数与本/互/变卦及体用生克、御神签吉凶阶评；
   - 全套 64 卦均使用原创现代英文自省短文。
6. **`readingCode.js`**：纯 JS UTF-8 + Base64URL (`SAJU1-...`)，同时支持 `saju`、`relocation`、`synastry`、`iching`、`meihua` 五类结构无损编解码。
7. **`promptRedactor.js`**：内置 `practitionerVerdict`（入 Prompt）与管理员备忘隔离，严格正则清洗邮箱、电话、7位以上数字、订单号与可选客户名。
8. **`uiHelpers.js`**：零原生弹窗 Toast (`SorenUI.showToast`)、内联确认框助手 (`SorenUI.askInlineConfirm`)、按钮复制到剪贴板带态切换 (`SorenUI.copyWithFeedback`)、支持表格与引用块的防 XSS Markdown 渲染 (`renderMarkdownSafe`)、带五行颜色与点击高亮回调的 `renderFourPillarsHtml`、动态生长的 `renderElementsHtml`。

---

## 7. 双重强制验收体系：自动化脚本 + 真实浏览器渲染验收

### 7.1 `scripts/check-kismet.py` 自动化验证全清单（必须全绿）
1. **JS 数学、历法、世界地图几何与校准重算测试（`node` 优先，macOS 回退 `jsc`）**：
   - 立春交节（`2026-02-03 18:00` 乙巳 / 二黑 vs `2026-02-05 10:00` 丙午 / 一白）；
   - 真太阳时子时跨日（`1998-05-15 23:15` 乌鲁木齐 亥时 vs 东京 Sect 2 `壬戌` / Sect 1 `癸亥`）；
   - 未知时辰诚实省略时柱；
   - **【新增必测】`manualOverrides` 救援与十神重算测试**：对 `unknownTime: true` 输入传入 `manualOverrides: { day: '甲子', hour: '戊戌' }` → 断言 `pillars.hour.ganZhi === '戊戌'`、`pillars.hour !== null`、`pillars.hour.tenGod === '偏财'`（相对新日干甲木）、且 `戊戌` 藏干十神按甲木日主重算为 `戊(偏财)/辛(正官)/丁(伤官)`；
   - City A vs City B 对比与 `computeGreatCirclePoints` 跨太平洋日界线（Seoul -> Chicago）分段输出不穿帮且无 `NaN`；
   - 梅花易数（`10, 15, 8` → 兑上艮下 3 爻动，用生体）与纳甲六爻（全 7 乾世六应三 + `[9,7,7,7,7,7]` 变姤卦）；
   - ReadingCode 往返校验（含双人 Synastry）与 PII 脱敏校验。
2. **全栈后端 + SQLite + Fail-Closed 安全校验**：
   - `single_brief` 提交 350 词被拒绝 `400`、`city_dossier` 提交 850 词拒绝 `400`、600 词成功 `201`、`order_ref` 重复拦截 `409`、仅邮箱找回零 Token 泄露、邮箱+订单号精准跳转、后台未授权 `401`；
   - `publish_report`（含校准 `raw_birth_json` 持久化写回并校验 `/api/tickets/view` 读到更新后的校准参数且零泄露 `practitioner_notes`）；
   - 追问字数限制（`single_brief > 150` 词拒收 `400`）及原子扣减（`0->1->2`，第 3 次返回 `409`）；
   - **【新增必测】`$6.90` 加购申请与审批全闭环**：调用 `POST /api/tickets/request-addon` 报告新单号 → 管理员调用 `approve_addon` → 断言 `rounds_total` 从 `2` 变 `4`、`expires_at` 顺延，客户端再次发起第 3 次追问返回 `200 OK`！
   - `close_or_refund` 退款锁定后续追问与加购返回 `409`；
   - **【新增必测】匿名漏斗计数与隐私安全校验**：调用 `POST /api/track` 写入合法 `visit_session` / `tool_computed` / `checkout_clicked` 后，验证带 `@` 邮箱或非法事件名（如 `fake_event` / `/admin/`）均被 `400` 拒绝；随后用管理员 Bearer 令牌读取漏斗汇总，确认与 `tickets` 自动累加的 `brief_submitted` 计数精确一致（未授权访问返回 `401`）；
   - **静态安全、Clarity 隔离与按钮洁净审计**：扫描 `functions/` 下所有 `.js` 文件，断言绝不含 `'soren-admin-dev'` 硬编码密码字符串；扫描 `dist/index.html` 与 `dist/submit-brief/index.html` 的购买按钮文本，断言绝不露出 `(Ko-fi` / `(Dodo` / `(Creem` 等后台渠道字样；断言 `dist/admin/index.html` 与 `dist/my-reading/index.html` 绝不含 `clarity.ms`。
3. **`./dist/` 静态合规、交互元素存在性与法务深度审计**：
   - 全站 HTML 零死链、零外部 CDN（含零 Google Fonts 外部链接）；
   - 自由页 `/`, `/relocation/`, `/oracle/` 内部零 `input[type="email"]`；
   - `/admin/` 与 `/my-reading/` 含 `noindex, nofollow` 且 `robots.txt` Disallow；
   - **禁用词与低质弹窗扫描**：全站 HTML 与第一方 JS 零禁用营销词，且 **零 `alert(` / `window.alert(` / `confirm(`**（允许变量名外，无原生弹窗调用）；
   - **V2 品质硬件存在性扫描**：
     - `dist/relocation/index.html` 必须包含大洲 SVG 矢量路径（`>= 5` 条主要大陆 `<path>` / `<polygon>`），严禁只有 2 个圈；
     - `dist/oracle/index.html` 必须包含 3 枚铜钱 SVG 与 Omikuji 摇签筒组件；
     - `dist/submit-brief/index.html` 必须包含合盘 `Person B` 输入字段；
     - `dist/sample/index.html` 与 `sampleDossiers.js` 必须为 `Age 32` / `March 21, 1994`（严禁出现过时的 `Age 34` 穿帮）；
     - `dist/admin/index.html` 必须为 `<html lang="zh-CN">` 且包含核心简体中文工作台元素（严禁甩英文管理页给站长）；
     - `dist/terms/index.html`、`dist/privacy/index.html`、`dist/refund/index.html` 每页可见英文正文字数必须 **`>= 600 words`**！

### 7.2 强制真实浏览器渲染与端到端实测门禁（开发 AI 交付前必跑）
1. 启动本地全栈服务：`ADMIN_PASSWORD=demo-pass python3 scripts/local_server.py`（后台监听 `http://127.0.0.1:8787`）。
2. 使用本地无头浏览器（Playwright / Puppeteer / Chrome DevTools）实际访问所有页面，分别在 **桌面端 `1280×800`** 与 **手机端 `390×844`** 视口下完成交互实测与控制台监测：
   - **零报错断言**：全流程 Zero `pageerror`、Zero `console.error`、Zero `4xx/5xx` 非预期静态资源请求，Zero 水平滚动条（`document.documentElement.scrollWidth <= window.innerWidth`）；
   - **`/`**：点击 Calculate 触发四柱揭晓 + 点击某个柱展开 Pillar Inspector + 点击 Copy Link 弹出右上角 Toast + 切换 Synastry Tab 加载预设并点击 Order Synastry；
   - **`/relocation/`**：验证矢量世界地图含大陆轮廓与 2 条大圆弧线，切换城市（如 Seoul Origin → Chicago vs. Austin）核对地图弧线与分数联动刷新；
   - **`/oracle/`**：在 Tab A 连续点击 `Toss Next Line` 至 6/6 揭晓结果，再切 Tab B 点击 `Shake Cylinder & Draw Stick` 核对签文；
   - **`/submit-brief/` & `/my-reading/` & `/admin/` 实操闭环**：选 `synastry_strategy` 确认出现 Person B 栏位并提交真实工单 → 登录 `/admin/`（输入 `demo-pass`）校验订单、`Override Hour` 校盘保存、复制脱敏 Prompt、发布报告、导出 CSV → 切回 `/my-reading/` 确认显示校准后盘面与报告、发起 1 次追问、测试 `$6.90` Add-On 申请。
3. 交付给用户前必须清理调试留下的测试库 `data/local_kismet.db`、`__pycache__` 并确保最终 `./dist/` 是通过 `python build.py` 新构建的。
