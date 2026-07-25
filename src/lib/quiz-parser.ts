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
 * Parse multiple choice questions using line-by-line approach
 * This is more robust than regex-based parsing
 */
function parseChoiceQuestions(section: string): ChoiceQuestion[] {
  const questions: ChoiceQuestion[] = [];
  const lines = section.split('\n');
  
  let currentQuestion: ChoiceQuestion | null = null;
  let inOptions = false;
  
  // Regex patterns
  const questionStartRegex = /^\s*(\d+)\.\s+(.+)/;
  const optionRegex = /^\s*-\s*([A-D])\.\s*(.+)/;
  const shortAnswerMarkerRegex = /简答题|论述题|案例分析题|实操题|理论题/;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();
    
    // Skip empty lines and section headers
    if (!trimmedLine || trimmedLine.startsWith('#') || trimmedLine.startsWith('**一、') || trimmedLine.startsWith('---')) {
      continue;
    }
    
    // Check if we hit the short answer section
    if (shortAnswerMarkerRegex.test(trimmedLine)) {
      // Save current question if exists
      if (currentQuestion && currentQuestion.options.length >= 2) {
        questions.push(currentQuestion);
      }
      currentQuestion = null;
      inOptions = false;
      continue;
    }
    
    // Check if this is a new question
    const questionMatch = line.match(questionStartRegex);
    if (questionMatch) {
      // Save previous question if exists
      if (currentQuestion && currentQuestion.options.length >= 2) {
        questions.push(currentQuestion);
      }
      
      const id = parseInt(questionMatch[1]);
      const questionText = questionMatch[2].replace(/\*\*/g, '').trim();
      
      currentQuestion = {
        type: 'choice',
        id,
        question: questionText,
        options: [],
      };
      inOptions = false;
      continue;
    }
    
    // Check if this is an option
    const optionMatch = line.match(optionRegex);
    if (optionMatch && currentQuestion) {
      const label = optionMatch[1];
      const text = optionMatch[2].replace(/\*\*/g, '').trim();
      currentQuestion.options.push({ label, text });
      inOptions = true;
      continue;
    }
    
    // If we're in options and hit a non-option line, we might be done with this question
    if (inOptions && trimmedLine && !trimmedLine.startsWith('-')) {
      // This could be the start of a new question or something else
      // The next iteration will handle it
    }
  }
  
  // Don't forget the last question
  if (currentQuestion && currentQuestion.options.length >= 2) {
    questions.push(currentQuestion);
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
  
  return questions;
}

/**
 * Parse answers section
 */
function parseAnswers(section: string): QuizAnswer[] {
  const answers: QuizAnswer[] = [];
  
  if (!section) return answers;
  
  // Parse choice answers: "1. **A** —— explanation" or "1. **A** - explanation"
  const choiceAnswerRegex = /(\d+)\.\s*\*\*([A-D])\*\*\s*[——\-]+\s*([\s\S]+?)(?=\d+\.\s*\*\*[A-D]\*\*|$)/g;
  let match;
  
  while ((match = choiceAnswerRegex.exec(section)) !== null) {
    const questionId = parseInt(match[1]);
    const correctAnswer = match[2];
    const explanation = match[3].replace(/\*\*/g, '').trim();
    
    answers.push({
      questionId,
      type: 'choice',
      correctAnswer,
      explanation,
    });
  }
  
  // Parse short answers: "1. **答题要点**：explanation" or "1. **参考答案**：explanation"
  const shortAnswerRegex = /(\d+)\.\s*\*\*(?:答题要点|参考答案|参考思路)[^*]*\*\*[：:]\s*([\s\S]+?)(?=\d+\.\s*\*\*(?:答题要点|参考答案|参考思路)|$)/g;
  
  while ((match = shortAnswerRegex.exec(section)) !== null) {
    const questionId = parseInt(match[1]);
    const explanation = match[2].replace(/\*\*/g, '').trim();
    
    answers.push({
      questionId,
      type: 'short',
      explanation,
    });
  }
  
  return answers;
}
