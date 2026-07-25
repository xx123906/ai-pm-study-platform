/**
 * Quiz content parser - extracts structured quiz data from Markdown format
 * 
 * Handles two formats:
 * 1. Regular days: Multiple choice + Short answer + Answer section
 * 2. Week summary days: Open-ended questions only (fallback to markdown)
 */

export interface ChoiceQuestion {
  type: 'choice';
  id: number;
  question: string;
  options: { label: string; text: string }[];
}

export interface ShortQuestion {
  type: 'short';
  id: number;
  question: string;
}

export interface QuizAnswer {
  questionId: number;
  type: 'choice' | 'short';
  correctAnswer?: string; // For choice: "A", "B", etc.
  explanation: string;
}

export interface ParsedQuiz {
  questions: (ChoiceQuestion | ShortQuestion)[];
  answers: QuizAnswer[];
  hasStructuredData: boolean; // false if parsing failed, use markdown fallback
  rawMarkdown?: string; // For fallback rendering
}

/**
 * Parse quiz markdown content into structured data
 */
export function parseQuizContent(markdown: string): ParsedQuiz {
  if (!markdown || markdown.trim().length === 0) {
    return { questions: [], answers: [], hasStructuredData: false, rawMarkdown: markdown };
  }

  // Try to split into questions section and answers section
  const answerSectionMarkers = [
    '**📝 答案与解析**',
    '**📝 参考答案**',
    '**参考答案**',
    '**答案与解析**',
    '**答案**',
    '## 📝 答案',
    '### 📝 答案',
    '---\n\n**答案',
  ];

  let questionsSection = markdown;
  let answersSection = '';

  for (const marker of answerSectionMarkers) {
    const idx = markdown.indexOf(marker);
    if (idx !== -1) {
      questionsSection = markdown.substring(0, idx);
      answersSection = markdown.substring(idx);
      break;
    }
  }

  // Try to parse choice questions
  const choiceQuestions = parseChoiceQuestions(questionsSection);
  // Try to parse short answer questions
  const shortQuestions = parseShortQuestions(questionsSection);
  // Parse answers
  const answers = parseAnswers(answersSection);

  const hasStructuredData = choiceQuestions.length > 0 || shortQuestions.length > 0;

  if (!hasStructuredData) {
    // Fallback: return raw markdown for rendering
    return {
      questions: [],
      answers: [],
      hasStructuredData: false,
      rawMarkdown: markdown,
    };
  }

  // Merge questions in order
  const allQuestions: (ChoiceQuestion | ShortQuestion)[] = [
    ...choiceQuestions,
    ...shortQuestions,
  ].sort((a, b) => a.id - b.id);

  return {
    questions: allQuestions,
    answers,
    hasStructuredData: true,
  };
}

/**
 * Parse multiple choice questions from markdown
 * Format: 
 *   1. Question text
 *      - A. Option A
 *      - B. Option B
 *      - C. Option C
 *      - D. Option D
 */
function parseChoiceQuestions(section: string): ChoiceQuestion[] {
  const questions: ChoiceQuestion[] = [];
  
  // Match pattern: number. question text followed by options
  // The question starts with a number and period, options start with "- A." etc.
  const questionRegex = /(?:^|\n)\s*(\d+)\.\s+(.+?)(?=\n\s*-\s*A\.)/g;
  
  let match;
  while ((match = questionRegex.exec(section)) !== null) {
    const id = parseInt(match[1]);
    const questionText = match[2].replace(/\*\*/g, '').trim();
    
    // Find options after this match
    const afterQuestion = section.substring(match.index + match[0].length);
    const optionRegex = /-\s*([A-D])\.\s*([\s\S]+?)(?=\n\s*-\s*[A-D]\.|$)/g;
    
    const options: { label: string; text: string }[] = [];
    let optMatch;
    while ((optMatch = optionRegex.exec(afterQuestion)) !== null) {
      // Stop if we hit another question number
      if (optMatch.index > 500) break; // Options should be close to the question
      options.push({
        label: optMatch[1],
        text: optMatch[2].replace(/\*\*/g, '').trim(),
      });
    }
    
    if (options.length >= 2) { // At least 2 options to be a valid choice question
      questions.push({
        type: 'choice',
        id,
        question: questionText,
        options,
      });
    }
  }
  
  return questions;
}

/**
 * Parse short answer questions from markdown
 * These are numbered questions that don't have A/B/C/D options
 */
function parseShortQuestions(section: string): ShortQuestion[] {
  const questions: ShortQuestion[] = [];
  
  // Find the short answer section marker
  const shortSectionMarkers = [
    '**二、简答题',
    '二、简答题',
    '**简答题',
    '**二、论述题',
    '**二、案例分析题',
    '**实操题',
    '**理论题',
  ];
  
  let shortSection = section;
  for (const marker of shortSectionMarkers) {
    const idx = section.indexOf(marker);
    if (idx !== -1) {
      shortSection = section.substring(idx);
      break;
    }
  }
  
  // Match numbered questions (without options following)
  const lines = shortSection.split('\n');
  let currentQuestion = '';
  let currentId = 0;
  
  for (const line of lines) {
    // Check if line starts with a number (question)
    const questionMatch = line.match(/^\s*(\d+)\.\s+(.+)/);
    if (questionMatch) {
      // Save previous question if exists
      if (currentQuestion && currentId > 0) {
        questions.push({
          type: 'short',
          id: currentId,
          question: currentQuestion.replace(/\*\*/g, '').trim(),
        });
      }
      currentId = parseInt(questionMatch[1]);
      currentQuestion = questionMatch[2];
    } else if (currentQuestion && line.trim() && !line.startsWith('-') && !line.startsWith('#')) {
      // Continuation of current question
      currentQuestion += ' ' + line.trim();
    }
  }
  
  // Don't forget the last question
  if (currentQuestion && currentId > 0) {
    questions.push({
      type: 'short',
      id: currentId,
      question: currentQuestion.replace(/\*\*/g, '').trim(),
    });
  }
  
  // Re-number short questions to avoid ID conflicts with choice questions
  // We'll use a separate numbering scheme
  return questions;
}

/**
 * Parse answers section
 * Format:
 *   1. **C** —— explanation
 *   or
 *   1. **答题要点**：explanation
 */
function parseAnswers(section: string): QuizAnswer[] {
  const answers: QuizAnswer[] = [];
  if (!section) return answers;
  
  // Parse choice answers: "1. **C** —— explanation" or "1. C —— explanation"
  const choiceAnswerRegex = /(\d+)\.\s*\*?([A-D])\*?\s*[—\-]+\s*([\s\S]+?)(?=\n\d+\.|$)/g;
  let match;
  while ((match = choiceAnswerRegex.exec(section)) !== null) {
    answers.push({
      questionId: parseInt(match[1]),
      type: 'choice',
      correctAnswer: match[2],
      explanation: match[3].replace(/\*\*/g, '').trim(),
    });
  }
  
  // Parse short answer explanations: "1. **答题要点**：explanation"
  const shortAnswerRegex = /(\d+)\.\s*\*?\s*(?:答题要点|参考答案|参考思路|参考答题)[：:]\s*\*?\s*([\s\S]+?)(?=\n\d+\.|$)/g;
  while ((match = shortAnswerRegex.exec(section)) !== null) {
    answers.push({
      questionId: parseInt(match[1]),
      type: 'short',
      explanation: match[2].replace(/\*\*/g, '').trim(),
    });
  }
  
  return answers;
}
