export interface CourseDay {
  day_number: number;
  week_number: number;
  title: string;
  theme: string;
  review_content: string;
  lecture_content: string;
  practice_guide: string;
  quiz: string;
  quiz_answers: string;
  estimated_minutes: number;
}

export interface CourseDaySummary {
  day_number: number;
  week_number: number;
  title: string;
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

export async function fetchAllCourses(): Promise<CourseDaySummary[]> {
  const res = await fetch('/api/courses');
  if (!res.ok) throw new Error('Failed to fetch courses');
  const data = await res.json();
  return data.courses;
}

export async function fetchCourseDay(dayNumber: number): Promise<CourseDay | null> {
  const res = await fetch(`/api/courses/${dayNumber}`);
  if (!res.ok) return null;
  const data = await res.json();
  return data.course;
}

export function getWeekCoursesFromList(courses: CourseDaySummary[], weekNumber: number): CourseDaySummary[] {
  return courses.filter(c => c.week_number === weekNumber);
}
