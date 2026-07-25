export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
}

export interface CourseDay {
  day_number: number;
  week_number: number;
  title: string;
  theme: string;
  review_content: string;
  lecture_content: string;
  practice_guide: string;
  quiz: QuizQuestion[];
  estimated_minutes: number;
}

export interface WeekInfo {
  week_number: number;
  title: string;
  theme: string;
  description: string;
}

export const weeks: WeekInfo[] = [
  { week_number: 1, title: "产品经理基础", theme: "foundation", description: "产品经理角色认知、核心能力模型、需求分析方法论" },
  { week_number: 2, title: "AI技术基础", theme: "ai-basics", description: "机器学习原理、深度学习框架、NLP基础概念" },
  { week_number: 3, title: "Prompt工程", theme: "prompt", description: "Prompt设计原则、高级技巧、Few-shot/CoT策略" },
  { week_number: 4, title: "RAG与知识库", theme: "rag", description: "检索增强生成、向量数据库、知识库架构设计" },
  { week_number: 5, title: "Agent与工作流", theme: "agent", description: "AI Agent架构、工具调用、多Agent协作" },
  { week_number: 6, title: "AI产品评估体系", theme: "evaluation", description: "模型评估指标、A/B测试、产品质量度量" },
  { week_number: 7, title: "项目实战：智能客服", theme: "project", description: "需求分析、架构设计、原型开发全流程" },
  { week_number: 8, title: "面试冲刺", theme: "interview", description: "高频面试题、案例分析、作品集打磨" },
];

function generateDayContent(day: number, week: number): CourseDay {
  const weekData = weeks[week - 1];
  const dayInWeek = ((day - 1) % 7) + 1;

  const dayTitles: Record<number, string[]> = {
    1: ["产品经理的角色与职责", "产品思维与用户思维", "需求收集的方法与渠道", "需求分析与优先级排序", "PRD文档撰写实战", "竞品分析框架与实操", "本周复盘与知识串联"],
    2: ["AI发展简史与核心概念", "机器学习基础：监督学习", "机器学习基础：无监督学习", "深度学习与神经网络入门", "自然语言处理(NLP)基础", "大语言模型(LLM)原理", "本周复盘：AI技术全景图"],
    3: ["Prompt工程概述与基本原理", "Prompt设计六大原则", "Few-shot Learning实战", "Chain-of-Thought推理链", "Prompt模板设计与复用", "Prompt优化与评估方法", "本周复盘：构建Prompt工具箱"],
    4: ["RAG技术原理与架构", "文本向量化与Embedding", "向量数据库选型与使用", "文档解析与分块策略", "检索策略与重排序", "RAG系统优化与评估", "本周复盘：搭建知识库原型"],
    5: ["AI Agent概念与架构", "Function Calling工具调用", "ReAct推理框架", "多Agent协作模式", "工作流编排与自动化", "Agent记忆与上下文管理", "本周复盘：设计Agent系统"],
    6: ["AI产品质量评估框架", "模型性能指标详解", "用户体验评估方法", "A/B测试在AI产品中的应用", "成本效益分析与ROI", "安全合规与伦理评估", "本周复盘：建立评估体系"],
    7: ["项目启动：需求分析与规划", "智能客服架构设计", "知识库搭建实战", "对话流程设计", "Agent集成与工具调用", "前端界面开发与联调", "项目总结与答辩准备"],
    8: ["AI产品经理核心能力复盘", "高频面试题解析(上)", "高频面试题解析(下)", "案例分析：需求分析题", "案例分析：产品设计题", "作品集打磨与简历优化", "模拟面试与最终冲刺"],
  };

  const title = dayTitles[week]?.[dayInWeek - 1] || `Day ${day} 学习内容`;

  return {
    day_number: day,
    week_number: week,
    title,
    theme: weekData.theme,
    review_content: `## 昨日复习\n\n在开始今天的学习之前，让我们先回顾一下昨天的核心知识点：\n\n1. **核心概念回顾**：复习昨天学习的关键概念和定义\n2. **知识图谱连接**：思考昨天的内容如何与今天的学习目标相关联\n3. **实践反思**：回顾昨天的实操练习，思考遇到的问题和解决方案\n\n> 💡 建议花5-10分钟快速浏览昨天的笔记，确保基础知识扎实后再进入新内容。`,
    lecture_content: `## ${title}\n\n### 学习目标\n\n通过今天的学习，你将能够：\n- 理解${weekData.title}的核心概念\n- 掌握${title}的关键方法论\n- 能够独立完成相关实操练习\n\n### 核心知识点\n\n#### 1. 理论基础\n\n${weekData.description}是本阶段的核心内容。在这一天，我们将深入探讨${title}的方方面面。\n\n**关键概念：**\n- 概念A：理解基本定义和应用场景\n- 概念B：掌握核心原理和实施方法\n- 概念C：了解最佳实践和常见陷阱\n\n#### 2. 实战案例\n\n让我们通过一个实际案例来理解这些概念的应用：\n\n> **案例背景**：某科技公司需要优化其AI产品策略\n> \n> **挑战**：如何在有限资源下最大化产品价值\n> \n> **解决方案**：运用今天学到的方法论进行系统分析和决策\n\n#### 3. 方法论总结\n\n| 步骤 | 方法 | 产出物 |\n|------|------|--------|\n| 第一步 | 需求调研 | 用户画像 |\n| 第二步 | 方案设计 | 解决方案 |\n| 第三步 | 实施验证 | MVP原型 |\n| 第四步 | 迭代优化 | 最终产品 |\n\n### 拓展阅读\n\n- 推荐阅读相关领域的经典文章和案例\n- 关注行业最新动态和趋势`,
    practice_guide: `## 实操指导\n\n### 练习1：基础练习\n\n**目标**：巩固今天学习的核心概念\n\n**步骤**：\n1. 选择一个你熟悉的场景\n2. 运用今天学到的方法论进行分析\n3. 产出一份简要分析报告\n\n**预期产出**：一份500字左右的分析文档\n\n### 练习2：进阶挑战\n\n**目标**：将理论知识应用到实际问题中\n\n**步骤**：\n1. 找到一个真实的AI产品案例\n2. 用今天的框架进行完整分析\n3. 提出你的优化建议\n\n**预期产出**：一份包含分析和建议的完整报告\n\n### 练习3：团队讨论\n\n**目标**：通过交流碰撞出更多灵感\n\n**步骤**：\n1. 与学习伙伴分享你的练习成果\n2. 听取他人的观点和建议\n3. 完善你的分析方案`,
    quiz: [
      {
        id: 1,
        question: `关于「${title}」，以下哪个说法最准确？`,
        options: [
          "这是一个纯理论概念，没有实际应用",
          "它是${weekData.title}的核心组成部分，有广泛的实际应用",
          "它只适用于特定行业，不具有通用性",
          "它是一个过时的概念，已被新技术取代"
        ],
        correct_answer: 1,
        explanation: `${title}是${weekData.title}的核心组成部分，在实际产品工作中有广泛的应用。理解这个概念对于AI产品经理来说至关重要。`
      },
      {
        id: 2,
        question: `在实际工作中应用今天学到的方法时，最重要的第一步是什么？`,
        options: [
          "直接开始编写PRD文档",
          "深入理解用户需求和业务场景",
          "选择最流行的技术方案",
          "参考竞品的实现方式"
        ],
        correct_answer: 1,
        explanation: `无论应用什么方法论，深入理解用户需求和业务场景始终是第一步。只有真正理解了问题，才能找到正确的解决方案。`
      },
      {
        id: 3,
        question: `以下哪项不是今天学习内容的关键要素？`,
        options: [
          "系统性思维",
          "数据驱动决策",
          "完全依赖直觉判断",
          "迭代优化方法"
        ],
        correct_answer: 2,
        explanation: `完全依赖直觉判断不是科学的工作方法。AI产品经理应该结合数据分析、系统性思维和迭代优化来做出决策。`
      }
    ],
    estimated_minutes: 60 + (dayInWeek === 7 ? 30 : 0),
  };
}

export function getCourseDay(dayNumber: number): CourseDay | null {
  if (dayNumber < 1 || dayNumber > 56) return null;
  const week = Math.ceil(dayNumber / 7);
  return generateDayContent(dayNumber, week);
}

export function getWeekCourses(weekNumber: number): CourseDay[] {
  if (weekNumber < 1 || weekNumber > 8) return [];
  const startDay = (weekNumber - 1) * 7 + 1;
  return Array.from({ length: 7 }, (_, i) => getCourseDay(startDay + i)!);
}

export function getAllCourses(): CourseDay[] {
  return Array.from({ length: 56 }, (_, i) => getCourseDay(i + 1)!);
}
