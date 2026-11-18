# Kismet Lab (`kismet.sorencraft.com`) — V1.0 Complete Production PRD for Hydrogen (`hy`)

> **给 Gemini 4 Hydrogen 新窗口的一键开工提示词（直接复制下面整段发送）：**
> `请读取 /Users/vincent/Desktop/赚钱/给Hydrogen的Kismet独立站制作PRD.md ，在 /Users/vincent/Desktop/赚钱/soren-kismet 目录下按 PRD 完整实现 Kismet Lab V1.0 全部前端页面、四套精确历法/卦象引擎、60 城数据库、/studio-desk/ 解码发单台与自动化校验脚本，并跑通全部验证。`

---

## 0. 运行环境与工程铁律（必读，避免踩空）

1. **本机环境实况**：本台 Mac 未安装 `node` / `npm` / `npx` / `brew`，但自带 **`/usr/bin/python3`（Python 3.9.6）** 以及 macOS 系统自带 JS 引擎 **`/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc`**。
2. **零 Node 依赖方案**：
   - 严禁依赖 Vite / Webpack / Next.js / `node_modules` 构建。
   - **必须先将官方 `lunar-javascript@1.7.8` 本地化打包进 `src/vendor/lunar.js`**，命令如下（无需 `npm`）：
     ```bash
     curl -sL https://registry.npmjs.org/lunar-javascript/-/lunar-javascript-1.7.8.tgz -o /tmp/lunar.tgz
     tar -xzf /tmp/lunar.tgz -C /tmp package/lunar.js
     cp /tmp/package/lunar.js /Users/vincent/Desktop/赚钱/soren-kismet/src/vendor/lunar.js
     ```
   - 所有 JS 模块使用标准浏览器可运行的代码（IIFE 命名空间 `window.Kismet.*` 或兼容 `jsc` + 浏览器的 UMD 写法，确保同一份 `src/engine/*.js` **既能在浏览器直接跑，又能被 `/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc` 加载跑单元测试**）。
   - 用 `python3 build.py` 将页面模板、样式、数据和 JS 引擎打包输出到 `./dist/`，同时顺手在项目根目录保留或生成 `dist.zip`（方便在 Cloudflare Pages Dashboard 上传 ZIP 或连接 Git CI 自动构建）。
3. **绝对隔离原则**：禁止修改 `/Users/vincent/Desktop/赚钱/soren-studio` 与 `/Users/vincent/Desktop/赚钱/xhs-products` 内的任何文件。

---

## 1. 产品定位、商业模式与合规红线

### 1.1 品牌与域名
- **产品名称**：**Kismet Lab**（副标题：`Eastern Chronobiology, Korean Saju & Spatial Clarity`）
- **正式部署域名**：`https://kismet.sorencraft.com`（所有 `canonical`、`og:url`、`sitemap.xml`、`JSON-LD` 必须严格指向 `https://kismet.sorencraft.com`）

### 1.2 核心防流失原则（解决用户“看到要邮箱/等人工邮件就走开”的痛点）
1. **100% Zero Email Wall（全站免费区严禁出现邮箱输入框）**：
   - 首页计算器、合盘测试、即时占卜页面的主提交按钮下方，**必须显著展示信任徽章**：
     `✦ 100% Free Instant Chart · No Email · No Sign-Up Required`
   - 算完盘后自动生成带参数分享短链 `?c=KISMET1-...` 与一键复制按钮，用户不用注册也能保存或分享给朋友/发到 Reddit。
2. **Paid Instant On-Screen Unlock + 1-Click Print PDF（付费后 0 秒网页即时解锁 + 原生精美 A4 PDF 导出）**：
   - 付款后用户无需苦等人工发邮件！站点内置前端深度合成引擎 **`src/engine/synthesisEngine.js`**，一旦用户从 Gumroad / Creem 付款跳转回 `/unlock-success/`（或输入专属通行码 `KMPASS-...`），浏览器的加密区域**立刻在 0 秒内去模糊全量解锁**，并亮出 **`Download Printable A4 Blueprint PDF`** 按钮（调用干净的 `@media print` 排版样式表 `window.print()` 直接导出像 \$19 独立出版手册一样精致的 PDF）。
   - 同时保留**可选 VIP 人工精批入口**：仅作为 Tier 3 权益与进阶彩蛋，用户自愿复制自己的 `Reading Code` 粘贴发邮件或表单给站长做深度人工补充。

### 1.3 4 档单次买断与次卡定价体系（解决即时算卦高频复购痛点，坚决不做自动续费月卡）
顶部导航栏右侧常驻 **Oracle Credits 状态胶囊**：
- 未充值显示：`0 Deep Casts · Get 3-Cast Pass ($2.90)`
- 已解锁显示：`✦ 5 Deep Casts Left`（或 `Blueprint Active · 5 Casts`）

| 档位 ID | 面向用户的英文定价名 | 一口价 | 解锁权益与复购设计 |
| :--- | :--- | :--- | :--- |
| `free` | **Free Explorer** | **\$0**（免邮箱） | 无限次韩系 Saju 四柱 + 日本九星本命星 + **全球/北美 Rank #1 与 #2 最旺城市全解析** + 无限次情侣/爱豆合盘总分 + 无限次即时抽签/铜钱摇卦（展示完整卦象 + 吉凶定性 + 3 句核心结论） |
| `oracle3` | **Oracle 3-Cast Pass** | **\$2.90**（一次性次卡） | **专治“问完一个还想再追问”的高频冲动**：解锁 **3 次** 即时问卦深度报告（含精准应期推演 `应期`、体用/动爻/六亲隐藏障碍剖析、3 条可执行动作与避坑清单 + 单卦 PDF 导出）。平均每问不到 \$1！ |
| `blueprint` | **Full Life & City Blueprint + 5 Oracle Casts** *(Most Popular 主打爆款)* | **\$7.90**（一次性买断） | **最主力锚点**：全部 15 节个人四柱九星长篇指南 + **Top 20 宜居城市 & 2 座高消耗避坑城市全解锁** + 2026–2027 12 个月关键转折月历 + 双人/爱豆深度合盘解锁 + **额外赠送 5 次即时问卦深度次数** + 全套 A4 PDF 导出 |
| `allaccess` | **All-Access 30-Cast Pass & Unlimited Blueprints** | **\$14.90**（一次性买断） | 解锁 **30 次** 即时问卦深度次数 + 无限次单人/合盘报告及 PDF 导出（适合频繁测爱豆/朋友/每日决策的深度用户）+ 附赠 **1 次可选 VIP Reading Code 人工定制深度复核** |

### 1.4 MoR 支付与合规文案红线（Gumroad + Creem.io 过审保障）
- **全站禁止出现的词**：`fortune telling`、`fortune-telling`、`predict the future`、`guaranteed wealth/love prediction`、`medical diagnosis`、`financial advice`。
- **统一替代合规词汇**：
  - `Eastern Chronobiology` / `Korean Saju Archetype` / `Nine Star Ki Directional Compass` / `I Ching Reflection & Decision Framework` / `Spatial Aesthetics & Relocation Guide` / `Self-Discovery & Cultural Exploration`。
- **所有页面页脚及 `/terms/` 必须包含免责原文**（对标 `definedself.com` 与 `destinymatrixai.com` 过审句式）：
  > *"Kismet Lab is an interpretive self-reflection and cultural exploration framework — not a diagnosis, prediction, or substitute for licensed medical, psychological, legal, or financial advice. Offered for personal insight and entertainment."*

---

## 2. 视觉系统与交互审美规范

### 2.1 色彩系统（韩系编辑部暗夜玄墨 × 和纸暖白）
- **背景主色（Dark Obsidian Paper）**：`#0B0C10`（页面底）、`#12141C`（卡片面）、`#191C27`（高亮容器）
- **文字与线条**：主文本 `#F4F0EA`（韩纸暖白）、次文本 `#A6A29A`（石板灰）、细边框 `rgba(244, 240, 234, 0.12)`
- **五行微光点缀色（Ohaeng Accents）**：
  - Wood 木 `#4E9F76` / Fire 火 `#E06346` / Earth 土 `#D49B54` / Metal 金 `#B8C1D1` / Water 水 `#4A8FE7`
- **禁止要素**：严禁红色闪烁按钮、廉价金色八卦旋转图、大段 AI 宣传套话。所有数据表格使用 `font-variant-numeric: tabular-nums`。

### 2.2 字体与排版
- 英文展示标题使用优雅高对比衬线字体栈（`Cormorant Garamond`, `Playfair Display`, Georgia, serif，Google Fonts `<link>` 带 `display=swap` 及本地系统衬线兜底）；
- 正文与表单使用干净无衬线字体栈（`Inter`, `Pretendard`, `-apple-system`, `sans-serif`）；
- 中韩日干支与汉字印章角标（如 `갑목 · 甲木`、`九紫火星`、`大吉`）使用细线印章框（Seal Badge）作为美学点缀，绝不过度堆砌汉字，保持英语阅读流丝滑。
- **打印专属 CSS（`@media print`）**：打印/导出 PDF 时自动切换为**白底黑字出版级排版**（背景 `#FFFFFF`、正文 `#111111`、隐藏顶栏/输入框/未解锁升级卡片/页脚导航），页眉显示 `KISMET LAB · PERSONAL CHRONOBIOLOGY & RELOCATION DOSSIER` 与用户的 `Reading Code`。

---

## 3. 完整页面路由与功能清单

必须生成以下 7 类页面及根文件到 `dist/`：

1. **`/` (`dist/index.html`) — 首页：韩系 Saju × 日本九星 × 全球 60 城择城地图 + 双人合盘**
   - Hero 区紧凑有力，首屏直接展示交互卡片（Tab 切换：**`Personal Blueprint & City Map`** vs **`Couple & K-Pop Synastry`**）。
   - **Tab A（单人命盘与全球择城）**：
     - 表单字段：Name（可选，默认 `Seeker`）、Birth Date（公历年/月/日）、Birth Time（时:分，附带勾选框 `Birth time unknown (Use Solar Noon)`）、Gender/Polarity（`Yin / Feminine` | `Yang / Masculine` | `Neutral`，说明仅用于推导大运顺逆流向）、Birth City（带搜索自动联想的 120+ 全球出生城市下拉框，同时保留 `Custom Lat/Lng/UTC Offset` 折叠兜底，选好城市后页面实时提示 `True Solar Time Offset` 分钟数）+ **1 键试算示例按钮（`Try Sample Chart`）**。
     - 输出 5 个结构化结果区：
       1. **Reading Code 工具条**：展示 `KISMET1-...` 编码 + `Copy Permalink (?c=...)` + `Print / Save PDF` 按钮。
       2. **Korean Saju Four Pillars (`사주팔자`)**：四柱卡片表（年/月/日/时柱干支、韩文罗马音+谚文+五行徽章、十神 `Sipsin`、地支藏干 `Jijanggan`、日主强弱指数、五行比例条形图 & SVG 五边形能量雷达图、核心用神 `Balancing Elements`）。
       3. **Japanese Nine Star Ki (`九星気学`) & Directional Compass**：展示本命星（如 `9 Purple Fire`）、月命星、2026 与 2027 年洛书流年九宫 SVG 罗盘（清晰标注年度大吉方位与五黄杀 `Go-Ou` / 暗剑杀 `Anken` 避开方位）。
       4. **Interactive Relocation Map（全球/北美 SVG 互动择城地图）**：
          - 自研轻量世界地图简化陆地轮廓 SVG（含北美/欧洲/亚洲/大洋洲精确经纬度投影公式 `(lon + 180) * w / 360`, `(90 - lat) * h / 180`，零外部瓦片 API 依赖！），并支持 **Global View / North America View 一键缩放切换**。
          - 地图上画从出生城市出发的柔和弧线连接至 **Top 5 天命之城** 与 **2 座能量消耗之城**。
          - **免费可见**：#1 与 #2 城市完整显示城市名、总分、事业/正缘/宜居三维打分条与两句解读。
          - **付费锁区（未解锁时加 `filter: blur(6px)` 叠加清晰升级浮层）**：#3~#5 神秘城市名称与详细解析、完整 Top 20 城市排行表、#59/#60 消耗预警城、2026–2027 12 个月流月关键月历与 15 节深度长文报告。解锁后 0 秒完全清晰展示。
   - **Tab B（双人/爱豆宿命合盘）**：
     - Person A 与 Person B 双表单 + **6 个一键填充 K-Pop 顶流与名人预设按钮**：
       - `Jungkook (1997-09-01)`、`Karina (2000-04-11)`、`V / Taehyung (1995-12-30)`、`Jennie (1996-01-16)`、`Felix (2000-09-15)`、`Cha Eun-woo (1997-03-30)`。
     - **免费输出**：合盘总分（0–100）、引力原型标签（如 `Solar-Lunar Magnetic Mirror`）、天干合化/地支六合六冲检测、九星相生相克。
     - **付费锁区**：关系潜在摩擦引爆点、未来 12 个月最佳升温窗口、合盘深度报告。

2. **`/oracle/` (`dist/oracle/index.html`) — 次页：双模即时问卦（日本御神签梅花数 × 易经三枚铜钱六爻）**
   - 顶部显眼展示当前剩余 **Deep Oracle Credits**（未购买时按钮为 `Unlock 3-Cast Pass · $2.90`）。
   - 支持用户输入任意想问的问题（预设 4 个快捷示例问题一键填入：*Should I accept this job offer?* / *Will we reconnect this month?* / *Is relocating now the right move?* / *Should I launch this side project?*）。
   - **Mode 1 — `Omikuji & Intuitive Number Cast`（梅花易数）**：用户输入 3 个数字（1–999，或点 `Shake Sacred Numbers` 自动摇签）→ 动画（1.2s，支持立刻跳过）→ 展示日系御神签等级签牌（`Daikichi 大吉` 至 `Kyo 凶`）+ 本卦/互卦/变卦六画图 + 体用五行关系 + 免费 3 句核心断语。
   - **Mode 2 — `I Ching 3-Coin Toss`（纳甲六爻）**：支持 `Toss Next Line (1/6 → 6/6)` 逐爻手抛 3 枚仿古铜钱（亦提供 `Fast Cast All 6 Lines` 一键快摇防不耐烦），逐行从下往上生长出阳爻/阴爻及老阴`⚋✕`、老阳`⚊◯`动爻标记 → 自动排出八宫、世爻 `Shi`、应爻 `Ying`、六亲、六神、日辰/月建与免费核心断语。
   - **付费锁区（消耗 1 个 Oracle Credit 立刻原地解封）**：
     - 若有剩余 Credit：按钮文案为 **`Reveal Deep Timing & Action Plan (Uses 1 Credit)`**，点击即刻扣 1 次并在原页面秒开深层剖析（精确应期时间窗口 + 世应/体用关键阻力来源 + 3 条具体行动指令与 1 条禁忌 + 单卦 PDF 导出）。
     - 若为 `0 Credits`：提供 **2 个明确按钮** 并列展示价格锚点：
       - **`Get 3-Cast Pass — $2.90`**（推荐用于多问题追问）
       - **`Get Full Blueprint + 5 Casts — $7.90`**（超值全包）

3. **`/unlock-success/` (`dist/unlock-success/index.html`) — 支付回跳秒解锁页**
   - 支持两种极简丝滑解锁方式：
     1. **支付平台成功回跳 URL 自动发权**：支持 `?tier=oracle3|blueprint|allaccess&confirm=gumroad` 或 `?tier=...&sig=...`（在页内清楚说明在 Gumroad / Creem 商品设置 Redirect URL 时填入此链接即可自动充入对应次数及终身/本机 Blueprint 权限，并用 `localStorage` 幂等防止重复刷新刷次数，同时生成一份可保存的 **`Pass Recovery Key (KMPASS-...)`**）；
     2. **手动输入通行码 / 恢复码框**：用户输入站长发放的 `KMPASS-...`（由固定盐值+校验位生成的离线可校验码）即可跨设备恢复或开启权益。
   - 权益到账后，检测 `localStorage.getItem('kismet_last_chart_url')` 或 `kismet_last_oracle_url`，立刻提供超大跳转按钮：**`Return to Your Unlocked Report & Download PDF →`**。

4. **`/studio-desk/` (`dist/studio-desk/index.html`) — 站长私有发单与测试台（含 `noindex, nofollow`）**
   - 输入任意客户邮件里的 `Reading Code`（`KISMET1-...`）→ **1 秒解码出完整客户输入、中文+英文精确四柱八字、九星流年、Top 20 城市打分或六爻/梅花全盘面**；
   - **1-Click Copy Master AI Prompt**：根据 Reading Code 类型自动拼出带全部真实排盘数据的中文推演+英文大师报告生成 Prompt，粘进 GPT Plus / Gemini Pro 即可生成高质量定制加餐回复；
   - **A4 PDF Editorial Renderer**：把 AI 产出的 Markdown/分段文案粘入文本框 → 实时渲染出精美印章排版预览 → 点击导出 PDF 发客户；
   - **Pass Code Generator**：一键生成任意档位（`oracle3` / `blueprint` / `allaccess`）的有效 `KMPASS-...` 通行码（与 `passManager.js` 同源校验逻辑），方便客户丢记录或测试验收时使用。

5. **合规页面与 SEO 基础设施**
   - `/terms/index.html`（Terms of Use）
   - `/privacy/index.html`（Privacy Policy — 重点强调不设账号体系、生辰编码在本地浏览器/URL 参数处理、无邮箱墙）
   - `/refund/index.html`（Refund Policy — 明确一次性数字报告解锁后即刻交付，一般不可退，技术问题包补发/全退，大幅降低 Chargeback 拒付风险）
   - `robots.txt`（Allow `/`, Disallow `/studio-desk/`）与 `sitemap.xml`（列出 `/`, `/oracle/`, `/terms/`, `/privacy/`, `/refund/`）。

---

## 4. 四大精确算法引擎规范（全在 `src/engine/` 实现，全覆盖单元测试）

### 4.1 `src/engine/trueSolarTime.js` + `src/data/citiesBirth120.js`
- `citiesBirth120.js`：内置至少 **120 座常见全球与北美出生城市**（含纽约、洛杉矶、芝加哥、旧金山、多伦多、温哥华、伦敦、巴黎、首尔、釜山、东京、大阪、新加坡、吉隆坡、悉尼、墨尔本、北京、上海、香港、台北等），每座城市含 `{ id, name, country, lat, lng, tzOffsetHours }`（以及近似经度修正）。
- 计算公式：
  - `solarOffsetMinutes = (birthLng - standardMeridianLng) * 4 + equationOfTimeMinutes(dayOfYear)`
  - `standardMeridianLng = tzOffsetHours * 15`
  - 使用均时差公式（`B = 2π(N - 81)/365`, `EoT = 9.87*sin(2B) - 7.53*cos(B) - 1.5*sin(B)`）计算真太阳时修正后的本地精确 `SolarDate`，专门解决晚间 22:30–23:30 跨越子时（`23:00` 换日柱与时柱）时的真实排盘切换！
- 若用户勾选 `Birth time unknown`，固定用 `12:00`（不施加子时跳跃），并在前端标注 `Hour Pillar Estimated (Solar Noon Mode)`。

### 4.2 `src/engine/sajuEngine.js`（依赖本地 `lunar.js`）
- 调用 `Solar.fromYmdHms(solarYear, solarMonth, solarDay, solarHour, solarMinute, 0).getLunar().getEightChar()`：
  - 严守 **`LunarUtil` 与节气交节时刻换年换月**（`eightChar.setSect(2)` 或明确处理 23:00 晚子时换日），**绝不能按农历正月初一或公历 1 月 1 日换年柱**！
  - 提取：年柱、月柱、日柱、时柱的干支、十神（`getYearShiShenGan()` 等）、地支藏干（`getYearHideGan()` 等）、大运起运岁数及前 6 步大运。
  - **五行（Ohaeng）权重与日主强弱量化模型（确定性打分，方便渲染图表与城市算法）**：
    - 四柱天干与地支本气按位置赋权：月令（月支）得令占 `35%` 权重，日支 `15%`，月干/时干/时支各 `12%`，年干 `8%`，年支 `6%`（藏干按主中余气按 `0.6 / 0.3 / 0.1` 分配至各五行）；
    - 计算同党（比劫+印枭）与异党（食伤+财星+官杀）比例，判定日主状态（`Strong 身旺`、`Balanced 中和`、`Weak 身弱`），精确导出 **1~2 个最喜补救五行 `favorableElements`（用神/喜神）** 与 **1 个最忌过度五行 `challengingElement`（忌神）**。
  - 全部天干地支映射完整英文原型 + 韩文谚文/罗马音表，例如：
    - 甲木：`Gap-Mok (갑목) · Yang Wood · The Pioneer Oak`
    - 丙火：`Byeong-Hwa (병화) · Yang Fire · The Radiant Sun`
    - （十天干 + 十二地支完整双语字典全内置，绝不漏翻译）。

### 4.3 `src/engine/nineStarKiEngine.js`（严守立春分界）
- **核心纠偏**：九星气学的岁星切换点是**立春（约每年 2 月 4 日精确交节时刻，直接通过 `lunar-javascript` 获取当年 `立春` 精确 `Solar` 时间对比出生真太阳时！）**，凡出生在当年立春时刻之前的，必须归入**上一年九星周期**！
- 本命星（Principal Star `1–9`）：按传统九星逆飞法，取交节定年后计算 `sumDigits` 归元数字（阳/阴统一按经典 `11 - reducedSum`，归为 1..9，例如 1990 年立春后为一白水星，2000 年立春后为九紫火星；必须把经典表写死单元测试交叉核对！）。
- 月命星（Month Star `1–9`）：根据立春后所处节气月索引与本命星所属组别（`1/4/7`、`2/5/8`、`3/6/9` 三组对应顺推查找表）算出。
- **2026 & 2027 流年洛书九宫飞星方位盘**：
  - 2026 年（丙午年，立春后中宫入 **一白水星 `1 White Water`**）与 2027 年（丁未年，立春后中宫入 **九紫火星 `9 Purple Fire`**），按洛书飞星轨迹 `中 -> 西北 -> 西 -> 东北 -> 南 -> 北 -> 西南 -> 东 -> 东南` 自动落入 8 方位；
  - 精准标出用户的 **大吉方（生旺方）** 与 **三大凶方（五黄杀方位、暗剑杀对冲方位、本命星所落对冲之本命杀/岁破方位）**。

### 4.4 `src/engine/relocationEngine.js` + `src/data/citiesRelocation60.js`
- `citiesRelocation60.js`：内置 **60 座精选全球与北美宜居/事业/创意热门城市**（如 New York, Austin, Miami, Seattle, San Francisco, Los Angeles, Chicago, Denver, Boston, Honolulu, Vancouver, Toronto, London, Lisbon, Berlin, Amsterdam, Zurich, Seoul, Busan, Tokyo, Kyoto, Fukuoka, Taipei, Singapore, Bangkok, Bali/Denpasar, Melbourne, Sydney 等），每座城市含精准 `{ id, name, country, region, lat, lng, dominantElements: {Wood, Fire, Earth, Metal, Water}, careerVibe, loveVibe, lifestyleNote }`。
- **双因子可复现打分（0–99 分）**：
  - `Element Match (60% 权重)`：城市五行标签与用户 Saju 喜用神 `favorableElements` 的点积匹配度（遇用户忌神降权）；
  - `Nine Star Bearing (40% 权重)`：计算从出生城市到目标城市的真实球面大圆方位角 `azimuth`（映射至 `N/NE/E/SE/S/SW/W/NW` 8 方位），若落入用户 2026–2027 本命生旺吉方直接加高分，若落入五黄杀/暗剑杀凶方则压低分并将其纳入 `Caution Cities`。
  - 排序产出完整的 Top 60 列表，保证免费看 #1/#2、解锁看 Top 20 + #59/#60 避坑城。

### 4.5 `src/engine/oracleEngine.js` + `src/data/hexagrams64.js`
- `hexagrams64.js`：完整内置 **周易六十四卦静态词典（1 乾 ~ 64 末济）**，每卦包含 `{ num, pinyin, chinese, englishTitle, upperTrigram, lowerTrigram, palace, palaceElement, shiLine (1..6), yingLine (1..6), omikujiHint, coreVerdict, careerSummary, loveSummary, timingHint, actionAdvice }`（无任何占位符！全部 64 卦写完整）。
- **Mode 1 — 梅花易数（`Omikuji & Synchronicity Numbers`）**：
  - 用户输入 `N1, N2, N3`（1..999）或自动摇签：
    - `upperIdx = N1 % 8 || 8`（1 乾金、2 兑金、3 离火、4 震木、5 巽木、6 坎水、7 艮土、8 坤土）
    - `lowerIdx = N2 % 8 || 8`
    - `movingLine = (N1 + N2 + N3) % 6 || 6`（1 为初爻最底，6 为上爻最顶）
  - 自动推导出 **本卦、互卦（二三四爻为下卦，三四五爻为上卦）、变卦（动爻阴阳翻转）**；
  - **体用判定铁律**：动爻所在的半卦为**用卦（`Yong`）**，不动的那一半卦为**体卦（`Ti`）**！结合当前排盘月建五行（通过 `lunar.js` 获取当下真月支五行 `春木/夏火/四季土/秋金/冬水`），算出 5 级吉凶生克矩阵与日系御神签映射：
    - 用生体 → `Daikichi 大吉`（助力主动送上门）
    - 体用比和 → `Chukichi 中吉`（顺水推舟，合伙同频）
    - 体克用 → `Shokichi 小吉`（可成但需自己亲力推进、有耗时）
    - 体生用 → `Suekichi 末吉`（精力或钱财损耗多，谨慎投入）
    - 用克体 → `Kyo 凶`（外阻强或时机未熟，先停看避险）
- **Mode 2 — 纳甲六爻（`I Ching 3-Coin Toss`）**：
  - 6 次抛 3 枚铜钱得到数组 `lines[0..5]`（每个值 `6=老阴动, 7=少阳静, 8=少阴静, 9=老阳动`）；
  - 确定本卦、变卦、八宫归属、世爻与应爻位置，装出各爻地支、**六亲（以卦宫五行为“我”，推父母/兄弟/子孙/妻财/官鬼）** 与 **六神（依据当日天干 via `lunar.js`，甲乙起青龙、丙丁起朱雀、戊起勾陈、己起腾蛇、庚辛起白虎、壬癸起玄武，从初爻向上排）**；
  - 若有动爻则标出回头生/克关系，并按动爻数字、卦数与日辰合冲规律确定性推算出 **`Exact Timing Window（应期天数/月份提示）`**。

### 4.6 `src/engine/readingCodeCodec.js` & `src/engine/passManager.js`
- `readingCodeCodec.js`：把用户的输入 JSON 压缩为轻量 URL-safe Base64URL 字符串加上 4 位校验前缀（如 `KISMET1-...`），确保 `?c=KISMET1-...` 能无损跨设备还原出个人出生数据、双人合盘或即时问卦全部输入，且支持在 `/studio-desk/` 1 秒解码。
- `passManager.js`：
  - 管理 `localStorage` 状态 `{ blueprintUnlocked: boolean, coupleUnlocked: boolean, oracleCredits: number, redeemedTxIds: string[], passCode: string }`；
  - 支持确定性 **Pass Recovery Code (`KMPASS-<TIER>-<SALT>-<CHECKSUM>`)**：使用纯 JS 确定性校验和算法（例如 `Fnv1a / CRC32` 混合固定前端校验码规则），使得 `/studio-desk/` 生成的任何 `KMPASS-...` 均可在任意设备通过 `/unlock-success/` 离线校验通过并立即恢复对应权益！
  - 确保消耗 1 次 `oracleCredits` 仅对该次特定的 `Reading Code` 扣减（把已解锁过的具体问卦 `Reading Code` 存入 `unlockedOracleCodes[]`，用户刷新页面重看同一卦绝不重复扣次数！）。

---

## 5. `scripts/check-kismet.py` 自动化验证铁律（Hydrogen 交工前必须全绿）

Hydrogen 实现完毕后，必须先运行 `python3 build.py`，随后运行 `python3 scripts/check-kismet.py`，并且**必须包含且通过以下全部真实测试，不允许跳过或放水**：

1. **JS 引擎单元测试（通过 `subprocess` 调用 macOS `/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc` 加载 `vendor/lunar.js` 与 `src/engine/*.js` 实测）**：
   - **立春边界校验**：对比 `2026-02-03 18:00`（立春前）与 `2026-02-05 10:00`（立春后），必须验证 Saju 年柱从乙巳切换至丙午，且九星本命星正确按立春切换。
   - **真太阳时子时边界校验**：同一北京时间 `1998-05-15 23:15` 在乌鲁木齐（经度偏移约 `-130` 分钟，回落至当日 21:00 亥时）与在东京/延吉（正偏超 23:00 进次日早子时），验证两个地点排出的时柱/日柱存在正确差异。
   - **梅花易数算术校验**：输入 `N1=10, N2=15, N3=8` → `upper = 10%8 = 2(兑)`, `lower = 15%8 = 7(艮)`, `moving = (10+15+8)%6 = 3`，验证下卦 3 爻动、体卦为上兑金、用卦为下艮土、土生金为“用生体（大吉）”。
   - **纳甲六爻校验**：验证全阳 `7,7,7,7,7,7`（乾为天，六宫之首，世在六爻，应在三爻）及带有 `6/9` 动爻时的变卦翻转与六神起始天干正确。
   - **60 城择城算法校验**：给定喜水木样本生辰，验证榜单排名前列的城市五行标签中包含水/木且高分合理；给定喜火燥样本，榜单显著变化，禁止返回空城市或 `NaN`。
   - **Reading Code & Pass Code 编解码闭环测试**：编码 → 解码 100% 无损一致；错误校验和 Pass Code 必须被拒绝。
   - **Synthesis Report 非空校验**：三类主报告生成结果字数达标、无 `undefined` / `NaN` / 违禁词（`fortune telling` 等）。
2. **静态站点完整性与 SEO 校验（`dist/` 遍历检查）**：
   - 验证 `/`, `/oracle/`, `/unlock-success/`, `/studio-desk/`, `/terms/`, `/privacy/`, `/refund/`, `/robots.txt`, `/sitemap.xml` 全部存在且非空；
   - 验证 `/studio-desk/` 含有 `<meta name="robots" content="noindex, nofollow">` 且被 `robots.txt` Disallow；
   - 验证所有公开页仅有 1 个 `<h1>`、含完整 `canonical`、`meta description`、`JSON-LD`，且**全站 `dist/` 内所有本地 `href`/`src` 链接指向真实文件、零死链、零 CDN 外部 `lunar.js` 依赖（100% 本地 `vendor/lunar.js`）**。
   - 检查自由区页面无任何 `input[type="email"]`！

---

## 6. 交工输出清单

Hydrogen 完成实现并自测通过后，需向文灿汇报：
1. `python3 build.py` 与 `python3 scripts/check-kismet.py` 的完整真实终端通过结果；
2. 本地预览启动方式（`python3 -m http.server 8787 --directory dist`）；
3. 提醒配置 `src/data/checkoutConfig.js` 中的 Gumroad / Creem 真实商品链接与 Redirect URL 后，即可推送 GitHub 并上传至 Cloudflare Pages 绑定 `kismet.sorencraft.com`。
