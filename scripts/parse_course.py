#!/usr/bin/env python3
"""Parse the AI PM 8-week course markdown file and generate SQL insert statements."""

import re
import json

def read_file(path):
    with open(path, 'r', encoding='utf-8') as f:
        return f.read()

def parse_courses(content):
    """Parse the markdown content and extract all 56 days of course content."""
    
    # Match both day header formats:
    # #### Day{N}：{title} (Day 1-21)
    # ### 📅 Day{N}：{title} (Day 22-56)
    day_pattern = re.compile(
        r'(?:^#### Day(\d+)[：:]\s*(.+?)$|^### 📅 Day(\d+)[：:]\s*(.+?)$)',
        re.MULTILINE
    )
    
    # Find all day headers with their positions
    days = []
    for match in day_pattern.finditer(content):
        day_num = int(match.group(1) or match.group(3))
        title = (match.group(2) or match.group(4)).strip()
        start_pos = match.start()
        days.append({
            'day_number': day_num,
            'title': title,
            'start': start_pos,
        })
    
    # Determine the end position for each day
    for i in range(len(days)):
        if i + 1 < len(days):
            days[i]['end'] = days[i + 1]['start']
        else:
            days[i]['end'] = len(content)
    
    # Extract content for each day
    courses = []
    for day in days:
        day_content = content[day['start']:day['end']]
        week_number = (day['day_number'] - 1) // 7 + 1
        
        parsed = {
            'day_number': day['day_number'],
            'week_number': week_number,
            'title': day['title'],
            'review_content': '',
            'lesson_content': '',
            'practice_content': '',
            'quiz_content': '',
            'estimated_minutes': 210,
        }
        
        # ===== Format 1 (Day 1-21): ##### level headers =====
        # 📚 昨日复习
        review_match = re.search(r'#####\s*📚\s*昨日复习[^\n]*\n(.*?)(?=#####\s*[🎯🔧✅]|$)', day_content, re.DOTALL)
        if review_match:
            parsed['review_content'] = review_match.group(1).strip()
        
        # 🎯 新课讲义
        lesson_match = re.search(r'#####\s*🎯\s*新课讲义[^\n]*\n(.*?)(?=#####\s*[🔧✅📚]|$)', day_content, re.DOTALL)
        if lesson_match:
            parsed['lesson_content'] = lesson_match.group(1).strip()
        
        # 🔧 实操指导
        practice_match = re.search(r'#####\s*🔧\s*实操指导[^\n]*\n(.*?)(?=#####\s*[✅📚🎯]|$)', day_content, re.DOTALL)
        if practice_match:
            parsed['practice_content'] = practice_match.group(1).strip()
        
        # ✅ 当日小测
        quiz_match = re.search(r'#####\s*✅\s*当日小测[^\n]*\n(.*?)(?=#####\s*[📚🎯🔧]|^###|^####|$)', day_content, re.DOTALL)
        if quiz_match:
            parsed['quiz_content'] = quiz_match.group(1).strip()
        
        # ===== Format 2 (Day 22-56): #### level headers =====
        # 🔄 昨日复习
        if not parsed['review_content']:
            review_match2 = re.search(r'####\s*🔄\s*昨日复习[^\n]*\n(.*?)(?=####\s*[📖🛠️📝]|^###|^####\s*Day|$)', day_content, re.DOTALL)
            if review_match2:
                parsed['review_content'] = review_match2.group(1).strip()
        
        # 📖 新课讲义
        if not parsed['lesson_content']:
            lesson_match2 = re.search(r'####\s*📖\s*新课讲义[^\n]*\n(.*?)(?=####\s*[🛠️📝🔄]|^###|^####\s*Day|$)', day_content, re.DOTALL)
            if lesson_match2:
                parsed['lesson_content'] = lesson_match2.group(1).strip()
        
        # 🛠️ 实操指导
        if not parsed['practice_content']:
            practice_match2 = re.search(r'####\s*🛠️\s*实操指导[^\n]*\n(.*?)(?=####\s*[📝🔄📖]|^###|^####\s*Day|$)', day_content, re.DOTALL)
            if practice_match2:
                parsed['practice_content'] = practice_match2.group(1).strip()
        
        # 📝 当日小测
        if not parsed['quiz_content']:
            quiz_match2 = re.search(r'####\s*📝\s*当日小测[^\n]*\n(.*?)(?=####\s*[🔄📖🛠️]|^###|^####\s*Day|$)', day_content, re.DOTALL)
            if quiz_match2:
                parsed['quiz_content'] = quiz_match2.group(1).strip()
        
        # ===== Week summary days (Day 7, 14, 21, 28, 35, 42, 49) =====
        # These have different section structures
        if not parsed['review_content']:
            alt_review = re.search(r'#####\s*📚\s*本周知识框架[^\n]*\n(.*?)(?=#####\s*[🎯🔧✅📝💪🎤]|$)', day_content, re.DOTALL)
            if alt_review:
                parsed['review_content'] = alt_review.group(1).strip()
        
        if not parsed['lesson_content']:
            alt_lesson = re.search(r'#####\s*🎯\s*核心知识点清单[^\n]*\n(.*?)(?=#####\s*[🔧✅📚📝💪🎤]|$)', day_content, re.DOTALL)
            if alt_lesson:
                parsed['lesson_content'] = alt_lesson.group(1).strip()
        
        if not parsed['practice_content']:
            alt_practice = re.search(r'#####\s*🔍\s*易混淆概念对比[^\n]*\n(.*?)(?=#####\s*[✅📚🎯💪📝🎤]|$)', day_content, re.DOTALL)
            if alt_practice:
                parsed['practice_content'] = alt_practice.group(1).strip()
        
        if not parsed['quiz_content']:
            alt_quiz = re.search(r'#####\s*📝\s*周考[^\n]*\n(.*?)(?=#####\s*[📚🎯🔧💪🎤]|^###|^####|$)', day_content, re.DOTALL)
            if alt_quiz:
                parsed['quiz_content'] = alt_quiz.group(1).strip()
            elif not parsed['quiz_content']:
                alt_quiz2 = re.search(r'#####\s*💪\s*本周技能清单[^\n]*\n(.*?)(?=#####\s*[📚🎯🔧✅📝🎤]|^###|^####|$)', day_content, re.DOTALL)
                if alt_quiz2:
                    parsed['quiz_content'] = alt_quiz2.group(1).strip()
        
        # ===== Week summary for Day 28+ (different format with #### level headers) =====
        # These days have: 📊 本周知识框架图, 📋 核心知识点清单, ⚖️ 易混淆概念对比,
        # 🛠️ 本周技能清单, 🎯 常见面试题及参考答案, 📝 周考
        
        # For summary days, combine sections into the 4 modules
        if not parsed['review_content']:
            # Try 📊 本周知识框架图 or 📊 周总结
            alt_review2 = re.search(r'####\s*📊\s*(?:本周知识框架图|周总结)[^\n]*\n(.*?)(?=####\s*[📋⚖️🛠️🎯📝]|^###|^####\s*Day|$)', day_content, re.DOTALL)
            if alt_review2:
                review_text = alt_review2.group(1).strip()
                # Also include 📋 核心知识点清单 or ##### 二、核心知识点清单
                knowledge_match = re.search(r'(?:####\s*📋\s*核心知识点清单|#####\s*二、核心知识点清单)[^\n]*\n(.*?)(?=####\s*[⚖️🛠️🎯📝]|#####\s*三|^###|^####\s*Day|$)', day_content, re.DOTALL)
                if knowledge_match:
                    review_text += '\n\n' + knowledge_match.group(1).strip()
                parsed['review_content'] = review_text
        
        if not parsed['lesson_content']:
            # Try ⚖️ 易混淆概念对比 + 🛠️ 本周技能清单 + 🎯 常见面试题
            lesson_parts = []
            
            compare_match = re.search(r'(?:####\s*⚖️\s*易混淆概念对比|#####\s*三、易混淆概念对比)[^\n]*\n(.*?)(?=####\s*[🛠️🎯📝]|#####\s*四|^###|^####\s*Day|$)', day_content, re.DOTALL)
            if compare_match:
                lesson_parts.append(compare_match.group(1).strip())
            
            skills_match = re.search(r'(?:####\s*🛠️\s*本周技能清单|#####\s*四、本周技能清单)[^\n]*\n(.*?)(?=####\s*[🎯📝]|#####\s*五|^###|^####\s*Day|$)', day_content, re.DOTALL)
            if skills_match:
                lesson_parts.append(skills_match.group(1).strip())
            
            interview_match = re.search(r'(?:####\s*🎯\s*常见面试题及参考答案|#####\s*五、常见面试题)[^\n]*\n(.*?)(?=####\s*[📝]|^###|^####\s*Day|$)', day_content, re.DOTALL)
            if interview_match:
                lesson_parts.append(interview_match.group(1).strip())
            
            if lesson_parts:
                parsed['lesson_content'] = '\n\n---\n\n'.join(lesson_parts)
        
        if not parsed['practice_content']:
            # For summary days, practice can be the interview questions or skills checklist
            pass  # Leave empty for summary days, content is in lesson_content
        
        if not parsed['quiz_content']:
            alt_quiz3 = re.search(r'####\s*📝\s*周考[^\n]*\n(.*?)(?=####\s*[🔄📖🛠️💪]|^###|^####\s*Day|$)', day_content, re.DOTALL)
            if alt_quiz3:
                parsed['quiz_content'] = alt_quiz3.group(1).strip()
        
        courses.append(parsed)
    
    return courses

def escape_sql_string(s):
    """Escape single quotes for SQL."""
    return s.replace("'", "''")

def generate_sql(courses):
    """Generate SQL INSERT statements."""
    lines = []
    lines.append("-- Clear existing course data")
    lines.append("DELETE FROM courses;")
    lines.append("")
    lines.append("-- Insert course data (56 days)")
    
    for c in courses:
        title = escape_sql_string(c['title'])
        review = escape_sql_string(c['review_content'])
        lesson = escape_sql_string(c['lesson_content'])
        practice = escape_sql_string(c['practice_content'])
        quiz = escape_sql_string(c['quiz_content'])
        
        lines.append(
            f"INSERT INTO courses (day_number, week_number, title, review_content, lesson_content, practice_content, quiz_content, estimated_minutes) "
            f"VALUES ({c['day_number']}, {c['week_number']}, '{title}', '{review}', '{lesson}', '{practice}', '{quiz}', {c['estimated_minutes']});"
        )
    
    return '\n'.join(lines)

def main():
    md_path = '/workspace/projects/assets/AI产品经理8周学习计划_详细讲义版.md'
    content = read_file(md_path)
    
    courses = parse_courses(content)
    
    print(f"Total days parsed: {len(courses)}")
    empty_count = 0
    for c in courses:
        total = len(c['review_content']) + len(c['lesson_content']) + len(c['practice_content']) + len(c['quiz_content'])
        status = "OK" if total > 0 else "EMPTY"
        if total == 0:
            empty_count += 1
        print(f"  Day {c['day_number']:2d} (Week {c['week_number']}) [{status}]: {c['title']}")
        print(f"    review: {len(c['review_content'])} chars, lesson: {len(c['lesson_content'])} chars, "
              f"practice: {len(c['practice_content'])} chars, quiz: {len(c['quiz_content'])} chars")
    
    print(f"\nEmpty days: {empty_count}")
    
    # Generate SQL
    sql = generate_sql(courses)
    
    sql_path = '/workspace/projects/scripts/insert_courses.sql'
    with open(sql_path, 'w', encoding='utf-8') as f:
        f.write(sql)
    
    print(f"\nSQL file written to: {sql_path}")
    print(f"Total SQL statements: {len(courses)} INSERT + 1 DELETE")
    
    # Also output a summary JSON for verification
    summary = []
    for c in courses:
        summary.append({
            'day': c['day_number'],
            'week': c['week_number'],
            'title': c['title'],
            'review_len': len(c['review_content']),
            'lesson_len': len(c['lesson_content']),
            'practice_len': len(c['practice_content']),
            'quiz_len': len(c['quiz_content']),
        })
    
    summary_path = '/workspace/projects/scripts/course_summary.json'
    with open(summary_path, 'w', encoding='utf-8') as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)
    
    print(f"Summary written to: {summary_path}")

if __name__ == '__main__':
    main()
