#!/usr/bin/env python3
"""
Afrikaans Word Frequency Analyzer
Analyzes and sorts Afrikaans words by estimated usage frequency
"""

import re
import math
from collections import Counter
from typing import List, Tuple, Dict

def extract_words_from_typescript(file_path: str) -> List[str]:
    """Extract words from the TypeScript word list file."""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Extract content between backticks
    match = re.search(r'`\s*(.*?)\s*`', content, re.DOTALL)
    if not match:
        raise ValueError("Could not find word list in TypeScript file")
    
    words_text = match.group(1)
    words = [word.strip() for word in words_text.split('\n') if word.strip()]
    
    print(f"Extracted {len(words)} words from {file_path}")
    return words

def calculate_letter_frequency_score(word: str) -> float:
    """
    Calculate frequency score based on Afrikaans letter frequency.
    More common letters = higher score.
    """
    # Afrikaans letter frequency (approximate, based on general usage)
    afrikaans_freq = {
        'e': 16.2, 'a': 11.8, 'i': 9.9, 'n': 9.1, 'r': 8.4, 't': 7.8,
        's': 7.2, 'o': 6.8, 'l': 5.5, 'd': 5.1, 'k': 4.8, 'g': 4.2,
        'm': 3.9, 'u': 3.7, 'w': 3.4, 'h': 3.1, 'v': 2.8, 'b': 2.5,
        'p': 2.2, 'y': 2.0, 'f': 1.8, 'j': 1.5, 'c': 1.2, 'z': 0.8,
        'x': 0.3, 'q': 0.1
    }
    
    score = 0.0
    for char in word.lower():
        score += afrikaans_freq.get(char, 0.1)  # Small penalty for rare chars
    
    return score / len(word)  # Average frequency per letter

def calculate_pattern_score(word: str) -> float:
    """
    Calculate frequency score based on common Afrikaans patterns.
    """
    score = 0.0
    word_lower = word.lower()
    
    # Common prefixes (higher score)
    common_prefixes = {
        'ge': 3.0,    # Past participle prefix
        'be': 2.5,    # Common prefix
        'ver': 2.0,   # Common prefix
        'ont': 1.8,   # Common prefix
        'aan': 1.5,   # Common prefix
        'uit': 1.5,   # Common prefix
        'oor': 1.3,   # Common prefix
        'af': 1.2,    # Common prefix
        'op': 1.0,    # Common prefix
        'in': 1.0,    # Common prefix
    }
    
    for prefix, weight in common_prefixes.items():
        if word_lower.startswith(prefix):
            score += weight
            break
    
    # Common suffixes (higher score)
    common_suffixes = {
        'ing': 2.5,   # Common suffix
        'heid': 2.0,  # Common suffix
        'lik': 1.8,   # Common suffix
        'end': 1.5,   # Common suffix
        'erd': 1.3,   # Common suffix
        'ies': 1.2,   # Common suffix
        'ers': 1.0,   # Common suffix
        'els': 1.0,   # Common suffix
    }
    
    for suffix, weight in common_suffixes.items():
        if word_lower.endswith(suffix):
            score += weight
            break
    
    # Common word patterns
    if 'aa' in word_lower:  # Double 'a' is common in Afrikaans
        score += 0.5
    if 'ee' in word_lower:  # Double 'e' is common
        score += 0.5
    if 'oo' in word_lower:  # Double 'o' is common
        score += 0.5
    
    # Penalize uncommon patterns
    if 'x' in word_lower:
        score -= 1.0
    if 'q' in word_lower:
        score -= 1.5
    if word_lower.count('y') > 1:  # Multiple y's are uncommon
        score -= 0.5
    
    return score

def calculate_word_type_score(word: str) -> float:
    """
    Calculate frequency score based on likely word type.
    """
    score = 0.0
    word_lower = word.lower()
    
    # Common function words (very high frequency)
    function_words = {
        'die', 'en', 'van', 'in', 'is', 'het', 'dat', 'met', 'vir', 'op',
        'aan', 'by', 'uit', 'wat', 'nie', 'hy', 'sy', 'dit', 'ons', 'hulle',
        'maar', 'ook', 'nog', 'net', 'kan', 'sal', 'moet', 'word', 'was',
        'het', 'hoe', 'waar', 'wanneer', 'wie', 'waarom', 'omdat'
    }
    
    if word_lower in function_words:
        score += 10.0  # Very high score for function words
    
    # Common everyday words
    common_words = {
        'huis', 'water', 'dag', 'jaar', 'tyd', 'man', 'vrou', 'kind',
        'werk', 'goed', 'groot', 'klein', 'nuwe', 'ou', 'eerste', 'laaste',
        'kom', 'gaan', 'sien', 'weet', 'dink', 'sê', 'maak', 'kry', 'gee'
    }
    
    if word_lower in common_words:
        score += 5.0  # High score for common words
    
    # Body parts, family, numbers (medium-high frequency)
    body_family_numbers = {
        'kop', 'oog', 'oor', 'neus', 'mond', 'hand', 'voet', 'hart',
        'ma', 'pa', 'seun', 'dogter', 'broer', 'suster', 'ouma', 'oupa',
        'een', 'twee', 'drie', 'vier', 'vyf', 'ses', 'sewe', 'agt', 'nege', 'tien'
    }
    
    if word_lower in body_family_numbers:
        score += 3.0
    
    return score

def calculate_length_score(word: str) -> float:
    """
    Calculate frequency score based on word length.
    Shorter words tend to be more frequent.
    """
    length = len(word)
    
    # Optimal length for frequency (3-5 letters are most common)
    if 3 <= length <= 5:
        return 2.0
    elif length == 2:
        return 1.5
    elif 6 <= length <= 7:
        return 1.0
    elif length == 8:
        return 0.5
    else:
        return 0.0  # Very long words are typically less frequent

def calculate_phonetic_score(word: str) -> float:
    """
    Calculate frequency score based on phonetic patterns.
    Words that are easier to pronounce tend to be more frequent.
    """
    score = 0.0
    word_lower = word.lower()
    
    # Count vowels and consonants
    vowels = 'aeiou'
    vowel_count = sum(1 for char in word_lower if char in vowels)
    consonant_count = len(word_lower) - vowel_count
    
    # Ideal vowel-to-consonant ratio (around 0.4-0.6)
    if consonant_count > 0:
        ratio = vowel_count / consonant_count
        if 0.4 <= ratio <= 0.6:
            score += 1.0
        elif 0.3 <= ratio <= 0.7:
            score += 0.5
    
    # Penalize consonant clusters
    consonant_clusters = re.findall(r'[bcdfghjklmnpqrstvwxyz]{3,}', word_lower)
    score -= len(consonant_clusters) * 0.5
    
    # Bonus for alternating vowel-consonant patterns
    alternating = 0
    for i in range(len(word_lower) - 1):
        curr_is_vowel = word_lower[i] in vowels
        next_is_vowel = word_lower[i + 1] in vowels
        if curr_is_vowel != next_is_vowel:
            alternating += 1
    
    score += alternating * 0.1
    
    return score

def calculate_composite_frequency_score(word: str) -> float:
    """
    Calculate composite frequency score using multiple factors.
    """
    letter_score = calculate_letter_frequency_score(word)
    pattern_score = calculate_pattern_score(word)
    word_type_score = calculate_word_type_score(word)
    length_score = calculate_length_score(word)
    phonetic_score = calculate_phonetic_score(word)
    
    # Weighted combination
    composite_score = (
        letter_score * 0.3 +      # 30% letter frequency
        pattern_score * 0.25 +    # 25% pattern matching
        word_type_score * 0.25 +  # 25% word type
        length_score * 0.15 +     # 15% length preference
        phonetic_score * 0.05     # 5% phonetic ease
    )
    
    return composite_score

def analyze_and_sort_words(words: List[str]) -> List[Tuple[str, float]]:
    """
    Analyze words and return them sorted by frequency score (highest first).
    """
    print("Analyzing word frequencies...")
    
    word_scores = []
    for i, word in enumerate(words):
        if i % 500 == 0:
            print(f"Processed {i}/{len(words)} words...")
        
        score = calculate_composite_frequency_score(word)
        word_scores.append((word, score))
    
    # Sort by score (highest first)
    word_scores.sort(key=lambda x: x[1], reverse=True)
    
    print(f"Analysis complete. Sorted {len(word_scores)} words by frequency.")
    return word_scores

def save_sorted_words(word_scores: List[Tuple[str, float]], output_file: str):
    """
    Save sorted words to output file with frequency scores.
    """
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write("# Afrikaans Words Sorted by Estimated Usage Frequency\n")
        f.write("# Format: word (frequency_score)\n")
        f.write(f"# Total words: {len(word_scores)}\n")
        f.write("# Higher scores indicate more frequent usage\n\n")
        
        for word, score in word_scores:
            f.write(f"{word} ({score:.2f})\n")
    
    print(f"Saved sorted words to {output_file}")

def create_frequency_analysis_report(word_scores: List[Tuple[str, float]]):
    """
    Create a detailed analysis report.
    """
    print("\n" + "="*60)
    print("FREQUENCY ANALYSIS REPORT")
    print("="*60)
    
    scores = [score for _, score in word_scores]
    
    print(f"Total words analyzed: {len(word_scores)}")
    print(f"Highest frequency score: {max(scores):.2f}")
    print(f"Lowest frequency score: {min(scores):.2f}")
    print(f"Average frequency score: {sum(scores)/len(scores):.2f}")
    
    print(f"\nTop 20 most frequent words:")
    for i, (word, score) in enumerate(word_scores[:20]):
        print(f"{i+1:2d}. {word:<8} ({score:.2f})")
    
    print(f"\nBottom 20 least frequent words:")
    for i, (word, score) in enumerate(word_scores[-20:]):
        print(f"{len(word_scores)-19+i:2d}. {word:<8} ({score:.2f})")
    
    # Score distribution
    high_freq = sum(1 for score in scores if score >= 10.0)
    med_freq = sum(1 for score in scores if 5.0 <= score < 10.0)
    low_freq = sum(1 for score in scores if score < 5.0)
    
    print(f"\nFrequency distribution:")
    print(f"High frequency (≥10.0): {high_freq} words ({high_freq/len(scores)*100:.1f}%)")
    print(f"Medium frequency (5.0-9.9): {med_freq} words ({med_freq/len(scores)*100:.1f}%)")
    print(f"Low frequency (<5.0): {low_freq} words ({low_freq/len(scores)*100:.1f}%)")

def main():
    """Main function to run the frequency analysis."""
    input_file = "src/woordeLys.ts"
    output_file = "words_sorted.txt"
    
    try:
        # Extract words from TypeScript file
        words = extract_words_from_typescript(input_file)
        
        # Analyze and sort words
        word_scores = analyze_and_sort_words(words)
        
        # Save results
        save_sorted_words(word_scores, output_file)
        
        # Create analysis report
        create_frequency_analysis_report(word_scores)
        
        print(f"\n✅ Analysis complete!")
        print(f"📁 Sorted words saved to: {output_file}")
        print(f"📊 {len(words)} words analyzed and sorted by frequency")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return 1
    
    return 0

if __name__ == "__main__":
    exit(main())