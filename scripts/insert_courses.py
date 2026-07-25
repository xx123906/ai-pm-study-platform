#!/usr/bin/env python3
"""Insert course data into Supabase database."""

import json
import os
import sys
from supabase import create_client, Client

def main():
    # Get Supabase credentials from environment
    url = os.environ.get('COZE_SUPABASE_URL')
    service_key = os.environ.get('COZE_SUPABASE_SERVICE_ROLE_KEY')
    
    if not url or not service_key:
        print("ERROR: Missing Supabase credentials in environment")
        sys.exit(1)
    
    # Create Supabase client with service role key (bypasses RLS)
    supabase: Client = create_client(url, service_key)
    
    # Read the parsed course data
    # Re-parse from the markdown file
    md_path = '/workspace/projects/assets/AI产品经理8周学习计划_详细讲义版.md'
    with open(md_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Import the parse function
    sys.path.insert(0, '/workspace/projects/scripts')
    from parse_course import parse_courses
    
    courses = parse_courses(content)
    
    print(f"Parsed {len(courses)} courses")
    
    # First, delete existing course data
    print("Deleting existing course data...")
    result = supabase.table('courses').delete().neq('day_number', 0).execute()
    print(f"Deleted existing records")
    
    # Insert courses in batches
    batch_size = 10
    total_inserted = 0
    
    for i in range(0, len(courses), batch_size):
        batch = courses[i:i+batch_size]
        
        # Prepare data for insertion
        insert_data = []
        for c in batch:
            insert_data.append({
                'day_number': c['day_number'],
                'week_number': c['week_number'],
                'title': c['title'],
                'review_content': c['review_content'] if c['review_content'] else None,
                'lecture_content': c['lesson_content'] if c['lesson_content'] else None,
                'practice_guide': c['practice_content'] if c['practice_content'] else None,
                'quiz': c['quiz_content'] if c['quiz_content'] else None,
                'estimated_minutes': c['estimated_minutes'],
            })
        
        try:
            result = supabase.table('courses').insert(insert_data).execute()
            total_inserted += len(batch)
            print(f"Inserted batch {i//batch_size + 1}: Days {batch[0]['day_number']}-{batch[-1]['day_number']} ({len(batch)} records)")
        except Exception as e:
            print(f"ERROR inserting batch {i//batch_size + 1}: {e}")
            # Try inserting one by one to identify problematic records
            for c in insert_data:
                try:
                    supabase.table('courses').insert(c).execute()
                    total_inserted += 1
                    print(f"  Inserted Day {c['day_number']} individually")
                except Exception as e2:
                    print(f"  ERROR inserting Day {c['day_number']}: {e2}")
    
    print(f"\nTotal inserted: {total_inserted} records")
    
    # Verify by reading back
    print("\nVerifying data...")
    result = supabase.table('courses').select('day_number, week_number, title').order('day_number').execute()
    print(f"Total records in database: {len(result.data)}")
    
    for row in result.data:
        print(f"  Day {row['day_number']:2d} (Week {row['week_number']}): {row['title']}")

if __name__ == '__main__':
    main()
