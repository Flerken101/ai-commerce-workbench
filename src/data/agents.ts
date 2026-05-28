import type { Agent } from "../types";

export const agents: Agent[] = [
  {
    id: "market-selection",
    name: "市场选款",
    category: "市场洞察",
    platform: "淘宝天猫",
    description: "根据类目、价格带、季节和人群，筛选更值得验证的商品机会。",
    recommendedInput: "输入类目、目标平台、成本区间、目标人群和可接受风险。",
    outputFormat: "机会评分表 + 选款理由 + 验证动作清单",
    accent: "#6c5ce7",
    exampleTasks: ["帮我从夏季小家电里找 3 个适合低预算测试的新品", "评估 99-199 元价格带的露营收纳类机会"],
    prompt:
      "你负责电商市场选款。请从需求强度、竞争强度、供应链门槛、内容传播性、利润空间和验证成本六个维度分析，并给出优先级。",
  },
  {
    id: "product-research",
    name: "产品调研",
    category: "产品策略",
    platform: "全平台",
    description: "拆解商品卖点、用户痛点、评价反馈和可改良方向。",
    recommendedInput: "输入商品名称、链接摘要、评价关键词或竞品信息。",
    outputFormat: "用户痛点归纳 + 卖点地图 + 产品优化建议",
    accent: "#00a8ff",
    exampleTasks: ["分析便携榨汁杯的差评痛点并给出改良方案", "把竞品评价整理成新品需求列表"],
    prompt:
      "你负责产品调研。请区分事实、推断和建议，重点提炼用户购买动机、差评根因、差异化卖点和可落地的产品迭代方向。",
  },
  {
    id: "competitor-analysis",
    name: "竞品分析",
    category: "市场洞察",
    platform: "抖音电商",
    description: "比较竞品定位、价格、内容打法、转化卖点和风险点。",
    recommendedInput: "输入 2-5 个竞品名称、价格、销量、卖点、评价或直播话术。",
    outputFormat: "竞品对比表 + 差异化机会 + 反制策略",
    accent: "#ff7675",
    exampleTasks: ["对比 3 个无线洗地机竞品并找出切入点", "分析竞品详情页的卖点层级"],
    prompt:
      "你负责竞品分析。请用表格比较竞品，并输出差异化切入点、内容侧反制话术、价格策略和需要避开的竞争陷阱。",
  },
  {
    id: "visual-marketing",
    name: "视觉营销",
    category: "内容营销",
    platform: "小红书",
    description: "生成主图、详情页、短视频分镜和素材需求。",
    recommendedInput: "输入商品、目标人群、核心卖点、平台和素材限制。",
    outputFormat: "视觉方向 + 主图方案 + 分镜脚本 + 素材清单",
    accent: "#e84393",
    exampleTasks: ["为筋膜枪生成小红书首图方案", "给新品保温杯做 15 秒短视频分镜"],
    prompt:
      "你负责视觉营销。请输出适合电商转化的视觉方案，包含画面重点、文案层级、拍摄素材、禁忌点和 A/B 测试建议。",
  },
  {
    id: "content-generation",
    name: "内容生成",
    category: "内容营销",
    platform: "多平台",
    description: "批量生成标题、种草文、短视频口播和详情页文案。",
    recommendedInput: "输入商品卖点、目标用户、平台、语气和字数要求。",
    outputFormat: "多版本文案 + 适用场景 + 修改建议",
    accent: "#fdcb6e",
    exampleTasks: ["写 10 条抖音短视频开头钩子", "生成一版母婴用品详情页文案"],
    prompt:
      "你负责电商内容生成。请避免空泛表达，围绕痛点、场景、利益点、信任背书和行动引导产出多个可直接测试的版本。",
  },
  {
    id: "operation-growth",
    name: "运营推广",
    category: "运营增长",
    platform: "京东",
    description: "规划活动节奏、投放测试、转化优化和复盘指标。",
    recommendedInput: "输入目标、预算、周期、当前数据和限制条件。",
    outputFormat: "运营计划 + 投放测试表 + 指标看板建议",
    accent: "#00b894",
    exampleTasks: ["给新品冷启动设计 14 天运营计划", "根据推广数据判断下一步加预算还是换素材"],
    prompt:
      "你负责电商运营增长。请按目标、动作、资源、指标、风险和复盘节奏输出计划，优先给出低成本验证路径。",
  },
  {
    id: "customer-service",
    name: "客服话术",
    category: "客户服务",
    platform: "店铺客服",
    description: "生成售前答疑、异议处理、催付、售后和差评挽回话术。",
    recommendedInput: "输入商品、用户问题、订单状态、处理边界和语气。",
    outputFormat: "话术版本 + 使用时机 + 注意事项",
    accent: "#0984e3",
    exampleTasks: ["写一组退货挽留话术，不要强硬", "处理用户质疑材质安全的售前答复"],
    prompt:
      "你负责电商客服话术。请语气自然克制，先解决用户疑虑，再给出明确下一步；涉及售后规则时提醒以店铺政策为准。",
  },
  {
    id: "finance-bi",
    name: "财税/报表助手",
    category: "经营分析",
    platform: "经营后台",
    description: "整理经营数据、利润口径、税务合规提示和报表解读。",
    recommendedInput: "输入收入、成本、费用、投放、退款、库存或报表摘要。",
    outputFormat: "经营摘要 + 风险提醒 + 需要补充的数据",
    accent: "#636e72",
    exampleTasks: ["解释为什么 GMV 涨了但利润下降", "整理一份月度经营复盘提纲"],
    prompt:
      "你负责电商经营分析。请明确数据口径，区分收入、成本、费用和现金流；税务内容只做一般提示，不替代专业财税意见。",
  },
];

export const categories = ["全部", ...Array.from(new Set(agents.map((agent) => agent.category)))] as const;
