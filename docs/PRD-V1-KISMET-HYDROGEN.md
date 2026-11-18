> **[已由 V2.0 取代] 请勿再使用本 V1.0 文档执行开发。请改为读取完整零省略升级版：[PRD-V2-SOREN-SAJU-HYDROGEN.md](./PRD-V2-SOREN-SAJU-HYDROGEN.md)。**

# Soren Saju & Oracle Lab (`saju.sorencraft.com`) — V1.0 完整生产与后端工单 PRD（已废弃，请看 V2.0）

> **给 Gemini 4 Hydrogen 新窗口的一键开工提示词（直接复制下面整段发送）：**
> `请读取 /Users/vincent/Desktop/赚钱/给Hydrogen的Kismet独立站制作PRD.md ，在 /Users/vincent/Desktop/赚钱/soren-kismet 目录下按 PRD 完整实现 Soren Saju & Oracle Lab V1.0 全部前端页面（/、/relocation/、/oracle/、/sample/、/submit-brief/、/my-reading/、/admin/ 及合规页）、精确历法与卦象引擎、Cloudflare Pages Functions + D1 后端工单与 QQ/微信推送接口、本地 Python SQLite 模拟服务 scripts/local_server.py，以及自动化校验脚本 scripts/check-kismet.py，并跑通全部验证。`

---

## 0. 双端开发与运行环境（兼容你的 Windows 主力机 + Mac 测试）

1. **开发机兼容性**：你可以直接在**环境正常的 Windows 电脑（天选 4）**开发并用 `npx wrangler pages dev dist --d1 DB=...` 联调与部署 Cloudflare；同时保证**Mac 无 Node/Wrangler 环境也能零报错跑通**：
   - 前端静态构建保持 **Zero-Node (`python3 build.py` -> `dist/`)**，自带官方本地化的 `src/vendor/lunar.js`（`lunar-javascript@1.7.8`）：
     ```bash
     curl -sL https://registry.npmjs.org/lunar-javascript/-/lunar-javascript-1.7.8.tgz -o /tmp/lunar.tgz
     tar -xzf /tmp/lunar.tgz -C /tmp package/lunar.js
     cp /tmp/package/lunar.js /Users/vincent/Desktop/赚钱/soren-kismet/src/vendor/lunar.js
     ```
   - 所有 `src/engine/*.js` 同时兼容浏览器全局挂载、`node` 与 macOS `/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc`；
   - 提供跨平台（Windows / Mac 通用）的 Python 3 标准库服务 **`scripts/local_server.py`**（监听 `http://127.0.0.1:8787`，内置 `sqlite3` 加载 `schema.sql` 镜像全部 `/api/*` 路由），无论哪台电脑无需额外装数据库即可完整验收下单建单、CRM `/admin/` 校盘发单、QQ/微信推送模拟、`/my-reading/` 邮箱找回与自动扣减追问次数的全流程！
2. **绝对隔离原则**：严禁改动 `/Users/vincent/Desktop/赚钱/soren-studio` 与 `/Users/vincent/Desktop/赚钱/xhs-products`。

---

## 1. 品牌纠偏、商业闭环与审计修正清单

### 1.1 品牌与域名修正（规避重名撞车）
- 经过市场排查，`Kismet K` 已被 `korean-saju.com` 占用，因此本项目定名为 **Soren Saju & Oracle Lab**。
- 正式部署域名：**`https://saju.sorencraft.com`**（与 `sorencraft.com` 主站、`quiz.sorencraft.com` 完全隔离）。

### 1.2 核心商业闭环：零 API 费用 + 后端工单库 + 手机实时提醒 + 人工加餐精批
1. **免费层 100% Zero Email Wall**：所有免费计算器（`/`、`/relocation/`、`/oracle/`）无需填邮箱、无需登录，直接在浏览器端用 `lunar-javascript` 秒算结果并支持 `?c=SAJU1-...` 网址分享。
2. **高信任样本前置（Public Fictional Sample Dossier）**：付款按钮旁直接链接并嵌有完整 2–3 页虚构示例读解（`/sample/`），用具体现实案例（如 *Chicago vs. Austin Career Decision*）演示客户提供的预算限制、家庭照护、办公室出勤天数如何实际改变报告推理，彻底打消“不知道值不值得等 2 个工作日”的疑虑。
3. **多通道可切换收款架构（支持测试 Creem.io + 稳妥双备胎 Dodo / Ko-fi）**：
   - 全站结账链接统一收敛在 `src/data/checkoutConfig.js` 中按套餐配置（可随时切换主力链接）：
     - **`Ko-fi Commissions`**（配合实名 PayPal + 官方人民币结算，或直接收取支持定制委托）；
     - **`Dodo Payments`**（可接 Payoneer 收美元并申领万事达卡直接消费）；
     - **`Creem.io` 测试通道**：按 *Personalized Saju Life & Decision Reflection Dossier (Written Report)* 中性文案预留独立可配置链接位，支持实际送审实测是否能过（若过则支付宝提现最省事，不过 1 分钟切换为 Ko-fi / Dodo 零损失）。
   - 支付后通过跳转 `/submit-brief/?tier=...` 关联订单号，后台人工核对对应平台交易号（`Order ID`）为准。
4. **“工单后台 `/admin/` + 手机实时推流 + 客户追问门户 `/my-reading/`”全自动化管线**：
   - 不调付费大模型 API 自动写文（**\$0 API 消耗、0 Key 泄露风险**），仍由文灿使用已有的 **ChatGPT Plus / Gemini Pro** 把关精批；
   - **但所有通知、建档、去隐私打底提示词、回邮交付、追问次数自动扣减与过期锁定全部由程序自动完成**！

---

## 2. 商品定价、追问规则与合规文案红线

### 2.1 SKU 与追问额度表（全部采用结构化一次性购买，无自动续费）

| SKU ID | 面向用户的英文定价名 | 价格 | 客户可提交内容上限 | 交付内容与自动计次追问规则 | 承诺交付时效 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `single_brief` | **Single Question Brief (+1 Clarification)** | **\$9.90** | 自动/手填生辰城市 + 当前排盘码 + **1 个明确问题** + 最多 2 个选项 + **800 词以内完整背景** + **1–2 条过往重要年份事件（用于前事校盘）** | 2 页定制 PDF 级网页档案 + 可打印 A4 PDF + **1 次澄清追问**（交付后 14 个自然日内有效，限 250 词） | 资料齐备后 **2 个工作日内** |
| `city_dossier` | **Saju Decision & City Comparison Dossier (+2 Clarifications)** *(主打爆款)* | **\$19.00** | 自动/手填生辰城市 + 排盘码 + **2 座候选城市 / 2 条路线对比** + **800 词以内背景与现实约束** + **过往转折年份（用于定喜忌神/校对时辰）** | 2–3 页深度对比报告（显式结合八字喜忌、你的亲自校盘断语与客户现实约束） + **2 次澄清追问**（14 天内有效，每次限 250 词） | 资料齐备后 **2 个工作日内** |
| `synastry_strategy` | **Synastry / Annual Strategy Dossier (+4 Clarifications)** | **\$29.00** | 双人生辰/合盘码（或全年决策规划） + **800 词以内故事背景** + **过往验证事件** | 3 页双人关系动态 / 全年节奏策略报告 + **4 次澄清追问**（交付后 30 个自然日内有效，每次限 250 词） | 资料齐备后 **2 个工作日内** |
| `followup_pack` | **+2 Clarification Rounds Add-On** | **\$6.90** | 填入已有订单的 `Ticket ID`（或购单邮箱找回）+ 新结账交易号 | 原工单审核通过后自动追加 `+2` 次澄清额度并顺延 14 天 | 后台一键核销追加 |

### 2.2 全站合规与去虚构词红线（强制执行）
- **严禁出现以下词汇**：
  - `fortune telling` / `fortune-telling` / `predict the future`
  - `Eastern Chronobiology`（避免无客观实证的科学/医学暗示）
  - `100% accurate guarantee` / `lucky money` / `avoid disaster` / `here will drain your life`
- **统一真实、克制、诚实的新合规文案**：
  - 统一自称：`Traditional Korean Saju & Classic I Ching Interpretation for Self-Reflection (AI-assisted draft, personally checked and edited by Soren before delivery)`
  - 首页购买卡片与 `/submit-brief/` 直接使用清晰透明的文案：
    > *"A Saju reading for one decision you're weighing. Tell me the decision, up to two options, and the real-world constraints that make it hard. I verify your chart details, draft and personally edit your 2–3 page PDF reading within two business days of receiving a completed brief, and include email/portal clarification rounds."*
  - **澄清规则公开展示（付款前可见，`/my-reading/` 与交付邮件置顶显示）**：
    > *"Your initial brief accepts up to 800 words plus 1–2 past milestone years for chart calibration. After delivery, each clarification round covers 1 focused follow-up question (up to 250 words) about your delivered reading within the validity window. Introducing a new person, city, or unrelated decision requires a separate reading. Calculation errors are always corrected free of charge."*
  - **隐私最小化提示**：表单提交区明确写明 *“Please omit sensitive IDs, street addresses, or full legal names of third parties. Before drafting, identifying details (name, email, order ID) are automatically stripped from the analysis prompt.”*

---

## 3. 完整页面路由与静态/动态功能规格

### 3.1 页面路由矩阵

| 路由 | 文件 | 收录策略 | 核心功能职责 |
| :--- | :--- | :--- | :--- |
| `/` | `src/pages/index.html` | `index, follow` | **Korean Saju 免费排盘 + 合盘首页**。含出生资料输入（支持未出生时刻标记，**严禁设为正午还报错“100% 精确”**）、真实真太阳时换算、四柱表、十神/五行分布图、伴侣/双人合盘对比（**移除未经核实的爱豆与未成年人样例，保留 2 组清晰虚拟双人示例**），底部直通 `/sample/` 样稿预览与付费委托入口 |
| `/relocation/` | `src/pages/relocation.html` | `index, follow` | **Saju-Based City A vs. City B Comparison**。诚实标注这是*基于八字五行喜用（60%）+ 九星方位（40%）的东方对比模型，非西方占星 Astrocartography*。让用户从 60 座全球城市（或手动经纬度）中**挑选最多 2 座他真正在犹豫的城市（如 Chicago vs. Austin）**，同屏对比两城五行契合度与方位走势，配合交互 SVG 连线图 |
| `/oracle/` | `src/pages/oracle.html` | `index, follow` | **Dual-Method Instant Reflection Oracle**。明确分为两个互不混淆的独立 Tab：**Tab A：I Ching 3-Coin Toss（六爻三枚铜钱起卦）** 与 **Tab B：Meihua Number & Omikuji Cast（梅花易数先天数 / 日本抽签体用框架）**，清楚写出每步出处与计算规则；卦辞使用原创现代英文反思短文，严禁盗用受版权保护译本，严禁给未来下绝对保证 |
| `/sample/` | `src/pages/sample.html` | `index, follow` | **完整 3 页虚构示例档案页**。全文展示虚构案例 *"Chicago vs. Austin Job Offer — Byeong-Hwa (丙火) Chart Weighing $2,100 Rent Cap, 4-Day Office Commute, and Elderly Parent Care"*，清晰示范第 1 页直答问题、第 2 页盘面与现实假设对照、第 3 页可核实行动问题 |
| `/submit-brief/` | `src/pages/submit-brief.html` | `index, follow` | **买后提交详细简报（支持自动预填 + 顺手手填生辰）**。选套餐、填结账 `Order ID` 与收件邮箱，页面既可自动带入 `?c=SAJU1-...` 排盘码，也支持用户**顺手直接在此重填出生日期、时间、城市、性别**；支持 **1 个问题 + 选项 A/B + 800 词以内详细背景 + 可选 1–2 个过往关键年份事件（供定盘校时辰用）**。提交调用 `POST /api/tickets/submit` 建单并跳至专属 `/my-reading/` |
| `/my-reading/` | `src/pages/my-reading.html` | `noindex, nofollow` | **客户专属报告、追问门户 & 邮箱一键找回**。① 直接通过 `?ticket=TK-...&token=...` 访问，或 **输入购单邮箱 + 订单号（或申请把全部历史链接重发到邮箱）** 一键找回所有历史报告与剩余追问额度；② 展示完整排盘卡片、交付正文（含 **`Download A4 PDF` (`window.print()`)**）、醒目的 **`Clarification Rounds Remaining: X / Y (Expires YYYY-MM-DD)`**，及 **250 词追问表单**（提交调 `POST /api/tickets/followup` 自动扣 1 次额度，归零或过期自动锁止并展示 `$6.90` 加购入口） |
| `/admin/` | `src/pages/admin.html` | `noindex, nofollow` | **轻量级命理 CRM 与私有校盘发单台**（Bearer Password 鉴权）。具备：① **CRM 客户档案视图**：按**客户邮箱聚合同一买家的所有历史订单与追问纪录**，完整展示原始填报的出生年月日时地、性别、800 词背景故事与过往验盘事件；② **人工校盘与防算错面板**：支持实时切换**真太阳时 / 钟表时间、夏令时 `DST (-1h/0h/+1h)`、早晚子时 `23:00` 换日**及手动微调四柱/卦爻复核；③ **主理人断语注入框（支持输入中文实战判断，如“身弱财旺、2026 忌火官”），1-Click 复制「已脱敏 Master Prompt」**（自动剥离买家邮箱/真实姓名/订单号）；④ 粘贴润色后的报告或追问回复 → 点 **`Publish & Notify Customer`** 存库并自动发邮件给客户 |
| `/terms/` `/privacy/` `/refund/` | `legal/*.html` | `index, follow` | **合规三件套**：含 18+ 年龄限制、AI 辅助 + 人工审校透明披露、数据脱敏与 90 天清理承诺、数字定制服务退款与澄清边界规则 |
| `/robots.txt` `/sitemap.xml` | 根目录输出 | SEO 必备 | `robots.txt` Allow `/` 公开页，**明确 Disallow `/admin/`、`/my-reading/`、`/api/`**；`sitemap.xml` 仅含 `/`, `/relocation/`, `/oracle/`, `/sample/`, `/submit-brief/`, `/terms/`, `/privacy/`, `/refund/` |

---

## 4. 数据库与后端接口规格（Cloudflare Pages Functions + D1，及本地 `local_server.py`）

### 4.1 数据库表设计（`/Users/vincent/Desktop/赚钱/soren-kismet/schema.sql`）
1. `tickets` 表：
   - `ticket_id TEXT PRIMARY KEY`（例如 `TK-20261118-8A3F`）
   - `access_token TEXT NOT NULL`（32 位随机访问密钥，保护客户隐私页面不被人枚举遍历）
   - `tier TEXT NOT NULL`（`single_brief` / `city_dossier` / `synastry_strategy`）
   - `payment_provider TEXT`（`kofi` / `dodo` / `creem` / `manual`）
   - `order_ref TEXT`（客户填写或核对后的交易单号，带 UNIQUE 或防重校验）
   - `payment_verified INTEGER DEFAULT 0`（0=待站长后台对账确认，1=已核实收款）
   - `customer_email TEXT NOT NULL`
   - `reading_code TEXT NOT NULL`（可逆编码 `SAJU1-...`，含生辰/城市/卦象原始数据）
   - `raw_birth_json TEXT`（JSON 存储客户原始出生年/月/日/时/城市/性别，便于 `/admin/` 一眼核查与手动改盘校准）
   - `question TEXT NOT NULL`
   - `option_a TEXT`
   - `option_b TEXT`
   - `background_context TEXT NOT NULL`（初始简报上限 **800 词**）
   - `past_milestones TEXT`（可选 1–2 个过往年份与大事，用于人工前事验盘与校对时辰）
   - `practitioner_notes TEXT`（仅管理员可见的 CRM 内部备注与手工断语记录，严禁对客户接口返回）
   - `status TEXT NOT NULL DEFAULT 'pending_verification'`（`pending_verification` / `awaiting_analysis` / `delivered` / `followup_pending` / `closed` / `refunded`）
   - `rounds_total INTEGER NOT NULL`
   - `rounds_used INTEGER NOT NULL DEFAULT 0`
   - `expires_at TEXT`（交付后按 UTC 计算 `14` 天或 `30` 天，ISO 8601）
   - `delivered_report_md TEXT`（已交付的报告正文）
   - `created_at TEXT NOT NULL`
   - `updated_at TEXT NOT NULL`
2. `ticket_messages` 表：
   - `id INTEGER PRIMARY KEY AUTOINCREMENT`
   - `ticket_id TEXT NOT NULL`
   - `sender_role TEXT NOT NULL`（`customer_brief` / `admin_report` / `customer_followup` / `admin_reply`）
   - `body TEXT NOT NULL`
   - `created_at TEXT NOT NULL`

### 4.2 后端 API 清单（`functions/api/` 下独立文件，同时完整镜像到 `scripts/local_server.py`）

1. **`POST /api/tickets/submit`**（公开接口，含字段长度、**初始简报 800 词上限**、基础邮箱格式校验与重复 `order_ref` 检测，支持无前置算盘码时从表单内直填生辰自动编码保存）：
   - 生成 `ticket_id` 与 `access_token`，按套餐写入初始 `rounds_total`（1 / 2 / 4），插入 `tickets` 与初始 `ticket_messages`。
   - **触发非阻塞实时通知（即使通知服务失败也不阻塞前端返回成功！）**：
     - **微信实时推送**：若环境变量配了 `PUSHPLUS_TOKEN`（推荐免费微信推流 `https://www.pushplus.plus/send`）或 `SERVERCHAN_KEY`，立刻把 `新订单提醒 [${tier}] - ${ticket_id} - 问题摘要` 推到文灿微信；
     - **QQ 邮箱实时提醒 + 客户回执**：若配了 `RESEND_API_KEY`，给 `OWNER_QQ_EMAIL`（文灿 QQ 邮箱）发一封新单提醒，同时给 `customer_email` 发确认回执含 `/my-reading/?ticket=...&token=...`。
   - 返回 `{ ok: true, ticket_id, portal_url }`。
2. **`GET /api/tickets/view?ticket=...&token=...`**（客户门户拉取工单与报告，必须严格校验 `token` 一致；返回结构中**绝对禁止返回 `practitioner_notes` 等管理员私有字段**）。
3. **`POST /api/tickets/lookup-by-email`**（老客户通过邮箱找回个人报告与追问入口）：
   - 用户输入购单时的 `email`（可选填最近一次 `order_ref` 直接验证并返回列表，或仅填 `email` 时向该邮箱通过 Resend 自动重发其名下全部有效 `/my-reading/?ticket=...&token=...` 门户链接；若完全匹配 `email + order_ref` 则当场返回匹配工单的 `portal_url` 跳转！绝不允许仅靠输入一个邮箱就直接无验证返回别人隐私报告正文！）。
4. **`POST /api/tickets/followup`**（客户提交追问）：
   - 校验 `token`、`status`（必须已交付未关闭）、`expires_at`（未过期）、字数（**<= 250 词**）；
   - 使用 SQL 原子更新条件 `WHERE ticket_id = ? AND access_token = ? AND rounds_used < rounds_total`：
     ```sql
     UPDATE tickets
     SET rounds_used = rounds_used + 1, status = 'followup_pending', updated_at = ?
     WHERE ticket_id = ? AND access_token = ? AND rounds_used < rounds_total;
     ```
   - 若影响行数为 0，返回 HTTP `409` `{ error: "No clarification rounds remaining or ticket expired" }`；
   - 成功后写入 `ticket_messages`（`sender_role = 'customer_followup'`），**立刻向文灿微信 & QQ 邮箱发送“客户发起追问通知”**！
5. **`POST /api/admin/tickets`** / **`POST /api/admin/action`**（所有 `/api/admin/*` 接口必须在 Header 校验 `Authorization: Bearer <ADMIN_PASSWORD>`，密码错误返回 `401`）：
   - `list`：列出全部工单、历史同邮箱客户汇总计数（`email_order_count`）及全部对话消息，附带倒计时状态；
   - `verify_payment`：手动核对收款后台后将 `payment_verified = 1` 并推进状态至 `awaiting_analysis`（亦支持手动调整 `rounds_total` 用于 `$6.90` 续费包加次及保存 `practitioner_notes`！）；
   - `publish_report`：保存主报告（首次发布自动写入 `delivered_report_md`、置 `status = 'delivered'` 并从此时起算 `expires_at = +14天/+30天`）或追问回复（置回 `delivered`）→ 触发 **Resend 自动邮件通知客户**含报告全文要点与专属链接！
   - `close_or_refund`：标记 `refunded` 或 `closed`，自动锁死后续追问提交。

### 4.3 `/admin/` CRM 脱敏 Master Prompt 与主理人人工断语注入规则（硬性要求）
在 `/admin/` 前端页面点击 `Copy De-Identified AI Prompt` 时，JS 必须执行两件事：
1. **自动清洗脱敏**：严禁放入 `customer_email`、`order_ref`、用户选填姓名（统一替换为 `Client [Ticket ID]`）、任何含 `@` 或电话数字的字符串（用正则自动脱敏替换成 `[REDACTED]`）。
2. **注入精确校盘结果 + 文灿的中文核心断语**：把你用界面校盘开关（真太阳时/夏令时/早晚子时/手工改柱）确认后的精确盘面 + 你填在 `Practitioner Verdict` 输入框里的**中文专业判断（例如：“日主偏弱喜土金印比，用神选西南/本地，2026流年冲克需缓行，切忌盲目大额举债”）** + 客户的 800 词背景与过往验盘年合并进 Prompt，让 ChatGPT Plus / Gemini Pro **严格围绕你的核心命理判断展开专业、温柔、结构化的英文成稿**，而不是模型自己瞎断！

---

## 5. 四套精确核心 JS 引擎升级规范（`src/engine/`）

保留并强化全部精确数学逻辑（与前版要求一致，新增以下严谨性修正）：
1. **`trueSolarTime.js` & 时区规则**：
   - 严守真实经度修正 `4 * (lng - tz * 15)` + 均时差公式；
   - 当用户勾选 **`Birth time unknown`**：Saju 四柱的时柱明确展示为 **`Unknown (Hour Pillar Omitted)`**，在五行统计与前端说明中诚实标注“缺乏时柱精度，部分依赖时辰的喜忌需结合个人过往验证”，**严禁默默按中午 12:00 算还谎称 100% 精确**！
   - 提供常用美国历史夏令时提醒（如 Birth City 选美国/欧洲时提示核对出生证是否已按当地夏令时记录，并提供手动 +/- 1 小时校验开关以防边界错误）。
2. **`sajuEngine.js` & `nineStarKiEngine.js`（依赖本地 `src/vendor/lunar.js`）**：
   - 严守 `lunar-javascript` 二十四节气换年换月（立春精确交节秒数区分）；
   - 严格通过 `eightChar.setSect(2)` 与 23:00 晚子时换日校验。
3. **`cityCompareEngine.js`（取代虚浮的“60 城排名榜”）**：
   - 底层依然保有 **`src/data/citiesRelocation60.js`**（60 座全球与北美核心城市真实经纬度与五行行业气候权重）；
   - 但在 `/relocation/` 页面强制用户选择他**真正在权衡对比的两座城市（City A vs. City B）**，同屏对比两城的：① 相对出生地的大圆方位角与 2026–2027 九星吉凶方位、② 五行平衡补救贡献度、③ 明确写明 *“Saju 60% / Nine Star Ki 40% is our interpretive cultural weighting, to be weighed alongside your rent, job offer, and family ties”*。
4. **`oracleEngine.js`（双方法独立、清晰标注出处）**：
   - Mode A：`I Ching 3-Coin Toss (Classical Najia Liuyao)` —— 6 次 `6/7/8/9` 抛铜钱，装八宫、世应、六亲、六神；
   - Mode B：`Meihua & Omikuji Number Cast` —— `(N1, N2, N3)` 取余数装本/互/变卦与体用生克；
   - 64 卦静态词典（`src/data/hexagrams64.js`）全部使用原创现代英文反思释义。

---

## 6. `scripts/check-kismet.py` 自动化验证全清单（Hydrogen 必须跑通全绿）

1. **JS 数学与历法测试（调用 macOS `/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc` 加载 `src/vendor/lunar.js` + `src/engine/*.js`）**：
   - 立春交节前后对比（`2026-02-03 18:00` vs `2026-02-05 10:00`）：验证年柱干支切换及九星本命星切换；
   - 真太阳时子时跨日校验（`1998-05-15 23:15` 乌鲁木齐 vs 东京）；
   - 未知出生时间校验（勾选 Unknown 时柱返回 `null` / `Unknown` 标记而非假装完整四柱）；
   - City A vs City B（Chicago vs Austin）对比输出结构、大圆方位角与分值非 `NaN`；
   - 梅花易数（`N1=10, N2=15, N3=8` -> `兑上艮下 3 爻动`, 用生体）与纳甲六爻（`7,7,7,7,7,7` 乾为天世六应三 + 动爻变化）数学校验；
   - Reading Code 编码解码无损往返校验 + `/admin/` 脱敏清洗正则校验（确保含邮箱/电话的字符串被彻底剥离为 `[REDACTED]`）。
2. **全栈本地后端 + 数据库生命周期闭环测试（临时 SQLite + `scripts/local_server.py` 模块测试）**：
   - 模拟客户通过 `POST /api/tickets/submit` 提交 600 词简报成功，提交超 **850 词**被拒绝（HTTP `400`）→ 验证生成 `ticket_id` 和 `access_token` 及入库 `raw_birth_json`；
   - 模拟 `POST /api/tickets/lookup-by-email` 用错订单号拒绝、用正确 `email + order_ref` 成功找回门户链接；
   - 模拟未授权访问 `POST /api/admin/tickets` 返回 HTTP `401`；
   - 模拟管理员带上 `ADMIN_PASSWORD` 核验订单并调用 `publish_report`（`tier = city_dossier` 含 2 次追问额度）→ 验证写入报告与 14 天到期日；
   - 模拟客户调用 `POST /api/tickets/followup` 提交第 1 次追问 → `rounds_used` 从 `0` 变 `1`；提交第 2 次 → 变 `2`；尝试提交第 3 次追问 → 返回 HTTP `409` 被后端硬拦截！
   - 模拟 `close_or_refund` 退款锁定后再次追问 → 同样返回 `409`。
3. **静态站点与合规 SEO 审计（遍历 `./dist/`）**：
   - 全站 HTML 零死链、零外部 CDN `lunar.js` 依赖（100% 本地 `/vendor/lunar.js`）；
   - 自由排盘页 `/`, `/relocation/`, `/oracle/` 内部零 `input[type="email"]`；
   - `/admin/` 与 `/my-reading/` 含 `<meta name="robots" content="noindex, nofollow">` 且被 `robots.txt` Disallow；
   - 全站零禁用营销词（严格检查不含 `fortune telling`、`predict the future`、`Eastern Chronobiology`）。
