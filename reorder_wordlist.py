#!/usr/bin/env python3
"""
Reorder the TypeScript word list based on corpus-based frequency analysis
"""

import re
from typing import List, Dict, Tuple

def load_corpus_frequencies(corpus_file: str) -> Dict[str, float]:
    """
    Load word frequencies from corpus analysis results.
    """
    print(f"📊 Loading corpus frequencies from {corpus_file}...")
    
    frequencies = {}
    
    try:
        with open(corpus_file, 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                
                # Skip comments and empty lines
                if line.startswith('#') or not line:
                    continue
                
                # Parse format: word (score)
                match = re.match(r'^(\w+)\s+\(([0-9.]+)\)$', line)
                if match:
                    word = match.group(1).lower()
                    score = float(match.group(2))
                    frequencies[word] = score
    
    except FileNotFoundError:
        print(f"❌ Corpus file not found: {corpus_file}")
        return {}
    except Exception as e:
        print(f"❌ Error loading corpus frequencies: {e}")
        return {}
    
    print(f"✅ Loaded {len(frequencies)} word frequencies")
    return frequencies

def extract_words_from_typescript(ts_file: str) -> List[str]:
    """
    Extract words from TypeScript word list file.
    """
    print(f"📝 Extracting words from {ts_file}...")
    
    try:
        with open(ts_file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Extract content between backticks
        match = re.search(r'`\s*(.*?)\s*`', content, re.DOTALL)
        if not match:
            raise ValueError("Could not find word list in TypeScript file")
        
        words_text = match.group(1)
        words = [word.strip() for word in words_text.split('\n') if word.strip()]
        
        print(f"✅ Extracted {len(words)} words from TypeScript file")
        return words
        
    except Exception as e:
        print(f"❌ Error extracting words: {e}")
        return []

def sort_words_by_frequency(words: List[str], frequencies: Dict[str, float]) -> List[Tuple[str, float]]:
    """
    Sort words by their corpus-based frequency scores.
    """
    print("🔄 Sorting words by frequency...")
    
    word_scores = []
    
    for word in words:
        word_lower = word.lower()
        score = frequencies.get(word_lower, 0.0)  # Default to 0 if not found
        word_scores.append((word, score))
    
    # Sort by score (highest first)
    word_scores.sort(key=lambda x: x[1], reverse=True)
    
    # Statistics
    found_words = sum(1 for _, score in word_scores if score > 0)
    highest_score = max(score for _, score in word_scores) if word_scores else 0
    lowest_score = min(score for _, score in word_scores) if word_scores else 0
    
    print(f"📈 Sorting complete:")
    print(f"   Words with corpus data: {found_words}/{len(words)} ({found_words/len(words)*100:.1f}%)")
    print(f"   Highest score: {highest_score:.2f}")
    print(f"   Lowest score: {lowest_score:.2f}")
    
    return word_scores

def update_typescript_file(ts_file: str, sorted_words: List[Tuple[str, float]]) -> None:
    """
    Update the TypeScript file with reordered words.
    """
    print(f"💾 Updating {ts_file} with sorted words...")
    
    try:
        # Read original file to preserve structure
        with open(ts_file, 'r', encoding='utf-8') as f:
            original_content = f.read()
        
        # Extract the header comments and export statement
        lines = original_content.split('\n')
        header_lines = []
        
        for line in lines:
            if line.strip().startswith('//') or line.strip().startswith('export'):
                header_lines.append(line)
            elif line.strip() == '`':
                header_lines.append(line)
                break
        
        # Create new content with sorted words
        new_content_lines = header_lines.copy()
        
        # Add sorted words
        for word, score in sorted_words:
            new_content_lines.append(word)
        
        # Add closing backtick and semicolon
        new_content_lines.append('`;')
        
        # Write updated file
        new_content = '\n'.join(new_content_lines)
        
        with open(ts_file, 'w', encoding='utf-8') as f:
            f.write(new_content)
        
        print(f"✅ Successfully updated {ts_file}")
        
    except Exception as e:
        print(f"❌ Error updating TypeScript file: {e}")

def create_reorder_report(sorted_words: List[Tuple[str, float]], output_file: str) -> None:
    """
    Create a report showing the reordering results.
    """
    print(f"📋 Creating reorder report: {output_file}")
    
    try:
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write("# Word List Reordering Report\n")
            f.write("# Based on Corpus-Based Frequency Analysis\n\n")
            
            # Statistics
            total_words = len(sorted_words)
            words_with_scores = sum(1 for _, score in sorted_words if score > 0)
            words_without_scores = total_words - words_with_scores
            
            f.write(f"## Summary\n")
            f.write(f"- Total words: {total_words}\n")
            f.write(f"- Words with corpus data: {words_with_scores} ({words_with_scores/total_words*100:.1f}%)\n")
            f.write(f"- Words without corpus data: {words_without_scores} ({words_without_scores/total_words*100:.1f}%)\n\n")
            
            # Top 50 most frequent words
            f.write("## Top 50 Most Frequent Words\n")
            f.write("| Rank | Word | Score | Status |\n")
            f.write("|------|------|-------|--------|\n")
            
            for i, (word, score) in enumerate(sorted_words[:50]):
                status = "✅ In Corpus" if score > 0 else "⚪ Heuristic Only"
                f.write(f"| {i+1:2d} | {word:<8} | {score:.2f} | {status} |\n")
            
            f.write("\n")
            
            # Bottom 20 least frequent words
            f.write("## Bottom 20 Least Frequent Words\n")
            f.write("| Rank | Word | Score | Status |\n")
            f.write("|------|------|-------|--------|\n")
            
            for i, (word, score) in enumerate(sorted_words[-20:]):
                rank = total_words - 19 + i
                status = "❌ Not in Corpus" if score == 0 else "⚪ Low Frequency"
                f.write(f"| {rank:2d} | {word:<8} | {score:.2f} | {status} |\n")
            
            f.write("\n")
            
            # Score distribution
            f.write("## Score Distribution\n")
            high_freq = sum(1 for _, score in sorted_words if score >= 3.0)
            med_freq = sum(1 for _, score in sorted_words if 1.0 <= score < 3.0)
            low_freq = sum(1 for _, score in sorted_words if 0.1 <= score < 1.0)
            no_freq = sum(1 for _, score in sorted_words if score == 0.0)
            
            f.write(f"- High frequency (≥3.0): {high_freq} words ({high_freq/total_words*100:.1f}%)\n")
            f.write(f"- Medium frequency (1.0-2.9): {med_freq} words ({med_freq/total_words*100:.1f}%)\n")
            f.write(f"- Low frequency (0.1-0.9): {low_freq} words ({low_freq/total_words*100:.1f}%)\n")
            f.write(f"- No corpus data (0.0): {no_freq} words ({no_freq/total_words*100:.1f}%)\n")
            
        print(f"✅ Report saved to {output_file}")
        
    except Exception as e:
        print(f"❌ Error creating report: {e}")

def main():
    """
    Main function to reorder the word list.
    """
    print("🔄 Reordering Word List Based on Corpus Analysis")
    print("="*60)
    
    # File paths
    corpus_file = "words_corpus_sorted.txt"
    ts_file = "src/woordeLys.ts"
    report_file = "word_reorder_report.md"
    
    # Load corpus frequencies
    frequencies = load_corpus_frequencies(corpus_file)
    if not frequencies:
        print("❌ No corpus frequencies loaded. Cannot proceed.")
        return 1
    
    # Extract words from TypeScript file
    words = extract_words_from_typescript(ts_file)
    if not words:
        print("❌ No words extracted from TypeScript file. Cannot proceed.")
        return 1
    
    # Sort words by frequency
    sorted_words = sort_words_by_frequency(words, frequencies)
    
    # Create backup of original file
    backup_file = f"{ts_file}.backup"
    print(f"💾 Creating backup: {backup_file}")
    try:
        with open(ts_file, 'r', encoding='utf-8') as src, open(backup_file, 'w', encoding='utf-8') as dst:
            dst.write(src.read())
        print(f"✅ Backup created successfully")
    except Exception as e:
        print(f"⚠️  Could not create backup: {e}")
    
    # Update TypeScript file
    update_typescript_file(ts_file, sorted_words)
    
    # Create report
    create_reorder_report(sorted_words, report_file)
    
    # Summary
    print(f"\n📊 REORDERING COMPLETE")
    print("="*30)
    print(f"✅ Word list reordered by frequency")
    print(f"📁 Updated file: {ts_file}")
    print(f"💾 Backup saved: {backup_file}")
    print(f"📋 Report created: {report_file}")
    
    # Show top 10 and bottom 10
    print(f"\nTop 10 most frequent words:")
    for i, (word, score) in enumerate(sorted_words[:10]):
        print(f"{i+1:2d}. {word:<8} ({score:.2f})")
    
    print(f"\nBottom 10 least frequent words:")
    for i, (word, score) in enumerate(sorted_words[-10:]):
        rank = len(sorted_words) - 9 + i
        print(f"{rank:2d}. {word:<8} ({score:.2f})")
    
    return 0

if __name__ == "__main__":
    exit(main())