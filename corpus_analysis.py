#!/usr/bin/env python3
"""
Corpus-based Afrikaans Word Frequency Analysis
Attempts to use real Afrikaans text corpora for accurate frequency analysis
"""

import requests
import re
import time
from collections import Counter
from typing import List, Dict, Tuple, Optional
import json
import os
from urllib.parse import quote

def get_wikipedia_session():
    """
    Create a requests session with proper headers for Wikipedia API access.
    
    Wikipedia API Requirements:
    1. User-Agent header is REQUIRED (403 without it)
    2. Should identify your application and contact info
    3. Rate limiting: max 200 requests/second (we'll be much slower)
    4. No API key required for most endpoints
    """
    session = requests.Session()
    
    # Required User-Agent header (Wikipedia blocks requests without this)
    session.headers.update({
        'User-Agent': 'WordleFrequencyAnalyzer/1.0 (https://github.com/user/wordle-game; contact@example.com)',
        'Accept': 'application/json',
        'Accept-Language': 'af,en',
    })
    
    # Check for optional API token (not required for basic access)
    api_token = os.getenv('WIKIPEDIA_API_TOKEN')
    if api_token:
        print("🔑 Using Wikipedia API token from environment")
        session.headers.update({
            'Authorization': f'Bearer {api_token}'
        })
    else:
        print("ℹ️  No Wikipedia API token (not required for basic access)")
    
    return session

def download_afrikaans_wikipedia_sample():
    """
    Download a sample of Afrikaans Wikipedia articles for corpus analysis.
    
    Uses Wikipedia's REST API v1:
    - No authentication required for basic access
    - Rate limit: 200 requests/second (we use 1 request/second)
    - User-Agent header is mandatory
    """
    print("🔍 Attempting to download Afrikaans Wikipedia sample...")
    
    session = get_wikipedia_session()
    articles = []
    max_articles = 50  # Reasonable sample size
    
    # Wikipedia REST API endpoints
    base_url = "https://af.wikipedia.org/api/rest_v1"
    
    # Method 1: Try random articles
    print("📄 Method 1: Fetching random articles...")
    for i in range(max_articles):
        try:
            # Get random article summary
            random_url = f"{base_url}/page/random/summary"
            response = session.get(random_url, timeout=15)
            
            if response.status_code == 200:
                data = response.json()
                title = data.get('title', '')
                extract = data.get('extract', '')
                
                if extract and len(extract) > 100:  # Ensure meaningful content
                    articles.append({
                        'title': title,
                        'text': extract,
                        'source': 'wikipedia_random'
                    })
                    print(f"✅ Downloaded {len(articles)}/{max_articles}: {title[:50]}...")
                else:
                    print(f"⚠️  Article {i+1} too short or no extract")
                    
            elif response.status_code == 403:
                print(f"❌ HTTP 403 Forbidden - Check User-Agent header")
                print(f"   Current User-Agent: {session.headers.get('User-Agent')}")
                break
            elif response.status_code == 429:
                print(f"⏳ Rate limited, waiting longer...")
                time.sleep(5)
                continue
            else:
                print(f"⚠️  HTTP {response.status_code} for article {i+1}")
            
            # Be respectful to Wikipedia's servers (1 request per second)
            time.sleep(1.0)
            
        except requests.exceptions.Timeout:
            print(f"⏰ Timeout for article {i+1}")
            continue
        except requests.exceptions.RequestException as e:
            print(f"🌐 Network error for article {i+1}: {e}")
            continue
        except Exception as e:
            print(f"❌ Error downloading article {i+1}: {e}")
            continue
    
    # Method 2: Try specific high-traffic Afrikaans articles if random failed
    if len(articles) < 10:
        print("📄 Method 2: Fetching specific popular articles...")
        popular_articles = [
            'Suid-Afrika', 'Kaapstad', 'Johannesburg', 'Afrikaans', 'Nelson_Mandela',
            'Pretoria', 'Durban', 'Bloemfontein', 'Port_Elizabeth', 'Stellenbosch'
        ]
        
        for article_title in popular_articles:
            try:
                # URL encode the title
                encoded_title = quote(article_title)
                article_url = f"{base_url}/page/summary/{encoded_title}"
                
                response = session.get(article_url, timeout=15)
                
                if response.status_code == 200:
                    data = response.json()
                    extract = data.get('extract', '')
                    
                    if extract and len(extract) > 100:
                        articles.append({
                            'title': data.get('title', article_title),
                            'text': extract,
                            'source': 'wikipedia_specific'
                        })
                        print(f"✅ Downloaded specific: {article_title}")
                
                time.sleep(1.0)  # Rate limiting
                
            except Exception as e:
                print(f"⚠️  Could not fetch {article_title}: {e}")
                continue
    
    print(f"✅ Downloaded {len(articles)} Afrikaans Wikipedia articles")
    
    if len(articles) == 0:
        print("❌ No Wikipedia articles downloaded. Possible issues:")
        print("   1. Network connectivity")
        print("   2. Wikipedia API changes")
        print("   3. Rate limiting")
        print("   4. User-Agent header issues")
    
    return articles

def test_wikipedia_api_access():
    """
    Test Wikipedia API access and diagnose potential issues.
    """
    print("🔧 Testing Wikipedia API access...")
    
    session = get_wikipedia_session()
    
    # Test 1: Basic connectivity
    try:
        test_url = "https://af.wikipedia.org/api/rest_v1/"
        response = session.get(test_url, timeout=10)
        print(f"✅ Basic connectivity: HTTP {response.status_code}")
    except Exception as e:
        print(f"❌ Basic connectivity failed: {e}")
        return False
    
    # Test 2: Try a simple page summary
    try:
        test_url = "https://af.wikipedia.org/api/rest_v1/page/summary/Suid-Afrika"
        response = session.get(test_url, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Page summary test successful")
            print(f"   Title: {data.get('title', 'N/A')}")
            print(f"   Extract length: {len(data.get('extract', ''))}")
            return True
        else:
            print(f"❌ Page summary test failed: HTTP {response.status_code}")
            if response.status_code == 403:
                print("   This usually means User-Agent header is missing or invalid")
            print(f"   Response: {response.text[:200]}...")
            return False
            
    except Exception as e:
        print(f"❌ Page summary test failed: {e}")
        return False

def download_afrikaans_news_sample():
    """
    Attempt to download Afrikaans news articles for corpus analysis.
    """
    print("🔍 Attempting to download Afrikaans news sample...")
    
    # Try to get some Afrikaans news content
    # Note: This is a simplified approach - real implementation would need proper API keys
    
    sample_urls = [
        "https://www.netwerk24.com/",  # Major Afrikaans news site
        "https://www.rapport.co.za/",  # Afrikaans newspaper
    ]
    
    articles = []
    
    for url in sample_urls:
        try:
            print(f"Attempting to access {url}...")
            # Note: This would need proper web scraping with respect for robots.txt
            # For now, we'll just note the attempt
            print(f"⚠️  Would need proper web scraping setup for {url}")
        except Exception as e:
            print(f"Could not access {url}: {e}")
    
    return articles

def load_afrikaans_bible_corpus():
    """
    Attempt to load Afrikaans Bible text as a corpus source.
    The Bible is often available in public domain and provides good language coverage.
    """
    print("🔍 Attempting to load Afrikaans Bible corpus...")
    
    # Try to download Afrikaans Bible from public sources
    bible_urls = [
        "https://www.bible.com/bible/1953/GEN.1.AFR53",  # Afrikaans 1953
        "https://www.bible.com/bible/1983/GEN.1.AFR83",  # Afrikaans 1983
    ]
    
    for url in bible_urls:
        try:
            print(f"Attempting to access Bible text from {url}...")
            # This would need proper API access or web scraping
            print(f"⚠️  Would need Bible API access for {url}")
        except Exception as e:
            print(f"Could not access Bible text: {e}")
    
    return []

def create_sample_afrikaans_corpus():
    """
    Create a sample Afrikaans corpus from known public domain texts.
    """
    print("📝 Creating sample Afrikaans corpus from known texts...")
    
    # Sample Afrikaans texts (public domain or common phrases)
    sample_texts = [
        # Common Afrikaans phrases and sentences
        """
        Die son skyn helder vandag. Ons gaan na die winkel toe om kos te koop.
        My ma maak lekker kos vir die gesin. Die kinders speel in die tuin.
        Ek hou van lees en skryf. Die hond hardloop in die park.
        Water is belangrik vir alle lewende wesens. Ons woon in 'n mooi huis.
        Die weer is baie warm vandag. Ek werk hard elke dag.
        """,
        
        # More complex Afrikaans text
        """
        Suid-Afrika is 'n land met elf amptelike tale. Afrikaans is een van hierdie tale.
        Die land het 'n ryk geskiedenis en kultuur. Baie mense woon in die groot stede.
        Kaapstad en Johannesburg is belangrike stede. Die ekonomie is gebaseer op mynbou en landbou.
        Toerisme is ook 'n belangrike bedryf. Mense van regoor die wêreld besoek Suid-Afrika.
        """,
        
        # Educational content
        """
        Onderwys is baie belangrik vir die toekoms van ons kinders. Skole moet goeie fasiliteite hê.
        Onderwysers speel 'n belangrike rol in die gemeenskap. Leerders moet hard werk om suksesvol te wees.
        Wetenskap en tegnologie ontwikkel vinnig. Ons moet aanpas by nuwe veranderinge.
        """,
        
        # Literature sample (simplified)
        """
        Die ou man sit op die stoep en kyk na die sterre. Hy dink aan sy jeug en die dae wat verby is.
        Sy vrou bring vir hom 'n koppie tee. Hulle praat oor hul kinders wat nou groot is.
        Die lewe het baie veranderinge gebring, maar hulle liefde bly sterk.
        """,
    ]
    
    return [{'title': f'Sample Text {i+1}', 'text': text.strip()} 
            for i, text in enumerate(sample_texts)]

def extract_words_from_corpus(articles: List[Dict[str, str]]) -> List[str]:
    """
    Extract and clean words from corpus articles.
    """
    print("🔤 Extracting words from corpus...")
    
    all_text = ""
    for article in articles:
        all_text += " " + article['text']
    
    # Clean and extract words
    # Remove punctuation and convert to lowercase
    text = re.sub(r'[^\w\s]', ' ', all_text.lower())
    
    # Split into words and filter
    words = text.split()
    
    # Filter for 5-letter words only (for Wordle)
    five_letter_words = [word for word in words if len(word) == 5 and word.isalpha()]
    
    print(f"📊 Extracted {len(words)} total words, {len(five_letter_words)} five-letter words")
    
    return five_letter_words

def calculate_corpus_frequencies(corpus_words: List[str], game_words: List[str]) -> Dict[str, int]:
    """
    Calculate frequency of game words in the corpus.
    """
    print("📈 Calculating corpus-based frequencies...")
    
    # Count word frequencies in corpus
    corpus_freq = Counter(corpus_words)
    
    # Get frequencies for our game words
    game_word_freq = {}
    for word in game_words:
        game_word_freq[word.lower()] = corpus_freq.get(word.lower(), 0)
    
    # Statistics
    found_words = sum(1 for freq in game_word_freq.values() if freq > 0)
    total_corpus_words = len(corpus_words)
    unique_corpus_words = len(corpus_freq)
    
    print(f"📊 Corpus statistics:")
    print(f"   Total corpus words: {total_corpus_words}")
    print(f"   Unique corpus words: {unique_corpus_words}")
    print(f"   Game words found in corpus: {found_words}/{len(game_words)} ({found_words/len(game_words)*100:.1f}%)")
    
    return game_word_freq

def combine_corpus_and_heuristic_scores(corpus_freq: Dict[str, int], 
                                       heuristic_scores: Dict[str, float]) -> Dict[str, float]:
    """
    Combine corpus frequencies with heuristic scores for better accuracy.
    """
    print("🔄 Combining corpus and heuristic scores...")
    
    combined_scores = {}
    
    for word in heuristic_scores:
        corpus_count = corpus_freq.get(word.lower(), 0)
        heuristic_score = heuristic_scores[word]
        
        # Normalize corpus frequency (log scale to prevent extreme values)
        import math
        if corpus_count > 0:
            corpus_score = math.log(corpus_count + 1) * 2  # Scale factor
        else:
            corpus_score = 0
        
        # Weighted combination: 60% corpus, 40% heuristic
        if corpus_count > 0:
            combined_score = corpus_score * 0.6 + heuristic_score * 0.4
        else:
            # If not found in corpus, rely more on heuristic but penalize
            combined_score = heuristic_score * 0.3  # Penalty for not being in corpus
        
        combined_scores[word] = combined_score
    
    return combined_scores

def load_existing_heuristic_scores(words: List[str]) -> Dict[str, float]:
    """
    Load heuristic scores from our previous analysis.
    """
    print("📋 Loading existing heuristic scores...")
    
    # Import our previous frequency analysis functions
    import sys
    sys.path.append('.')
    
    try:
        # Re-use functions from our previous analysis
        from analyze_word_frequency import calculate_composite_frequency_score
        
        heuristic_scores = {}
        for word in words:
            heuristic_scores[word] = calculate_composite_frequency_score(word)
        
        print(f"✅ Loaded heuristic scores for {len(heuristic_scores)} words")
        return heuristic_scores
        
    except ImportError:
        print("⚠️  Could not import previous analysis functions")
        # Fallback: simple scoring
        return {word: len(word) for word in words}  # Simple fallback

def save_corpus_analysis_results(combined_scores: Dict[str, float], 
                                corpus_stats: Dict, 
                                output_file: str):
    """
    Save corpus analysis results.
    """
    print(f"💾 Saving corpus analysis results to {output_file}...")
    
    # Sort by combined score
    sorted_words = sorted(combined_scores.items(), key=lambda x: x[1], reverse=True)
    
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write("# Afrikaans Words - Corpus-Based Frequency Analysis\n")
        f.write("# Combined corpus frequency + heuristic scoring\n")
        f.write(f"# Total words: {len(sorted_words)}\n")
        f.write(f"# Corpus size: {corpus_stats.get('total_words', 'unknown')} words\n")
        f.write(f"# Words found in corpus: {corpus_stats.get('found_words', 'unknown')}\n")
        f.write("# Format: word (combined_score)\n\n")
        
        for word, score in sorted_words:
            f.write(f"{word} ({score:.2f})\n")
    
    print(f"✅ Saved {len(sorted_words)} words to {output_file}")

def print_api_info():
    """
    Print information about API usage and environment variables.
    """
    print("� WIKIPEnDIA API INFORMATION")
    print("="*40)
    print("Wikipedia REST API v1 Usage:")
    print("• No API key required for basic access")
    print("• User-Agent header is MANDATORY (causes 403 without it)")
    print("• Rate limit: 200 requests/second (we use 1/second)")
    print("• Base URL: https://af.wikipedia.org/api/rest_v1/")
    print()
    print("Optional Environment Variables:")
    print("• WIKIPEDIA_API_TOKEN - Optional API token (not required)")
    print("  Example: export WIKIPEDIA_API_TOKEN='your_token_here'")
    print()
    print("Common Issues:")
    print("• HTTP 403: Missing or invalid User-Agent header")
    print("• HTTP 429: Rate limiting (we handle this)")
    print("• HTTP 404: Article not found (normal for random articles)")
    print()

def main():
    """
    Main function to run corpus-based analysis.
    """
    print("🚀 Starting Corpus-Based Afrikaans Frequency Analysis")
    print("="*60)
    
    # Print API information
    print_api_info()
    
    # Load our game words
    try:
        from analyze_word_frequency import extract_words_from_typescript
        game_words = extract_words_from_typescript("src/woordeLys.ts")
    except Exception as e:
        print(f"❌ Could not load game words: {e}")
        return 1
    
    # Test Wikipedia API access first
    print("\n0. Testing Wikipedia API access...")
    api_working = test_wikipedia_api_access()
    
    # Try different corpus sources
    corpus_articles = []
    
    print("\n1. Attempting Wikipedia corpus...")
    if api_working:
        try:
            wiki_articles = download_afrikaans_wikipedia_sample()
            corpus_articles.extend(wiki_articles)
        except Exception as e:
            print(f"⚠️  Wikipedia corpus failed: {e}")
    else:
        print("⚠️  Skipping Wikipedia due to API test failure")
    
    print("\n2. Attempting news corpus...")
    try:
        news_articles = download_afrikaans_news_sample()
        corpus_articles.extend(news_articles)
    except Exception as e:
        print(f"⚠️  News corpus failed: {e}")
    
    print("\n3. Attempting Bible corpus...")
    try:
        bible_articles = load_afrikaans_bible_corpus()
        corpus_articles.extend(bible_articles)
    except Exception as e:
        print(f"⚠️  Bible corpus failed: {e}")
    
    print("\n4. Using sample corpus...")
    try:
        sample_articles = create_sample_afrikaans_corpus()
        corpus_articles.extend(sample_articles)
    except Exception as e:
        print(f"⚠️  Sample corpus failed: {e}")
    
    if not corpus_articles:
        print("❌ No corpus data available. Cannot perform corpus-based analysis.")
        return 1
    
    print(f"\n📚 Total corpus articles: {len(corpus_articles)}")
    
    # Extract words from corpus
    corpus_words = extract_words_from_corpus(corpus_articles)
    
    if not corpus_words:
        print("❌ No words extracted from corpus.")
        return 1
    
    # Calculate corpus frequencies
    corpus_freq = calculate_corpus_frequencies(corpus_words, game_words)
    
    # Load heuristic scores
    heuristic_scores = load_existing_heuristic_scores(game_words)
    
    # Combine scores
    combined_scores = combine_corpus_and_heuristic_scores(corpus_freq, heuristic_scores)
    
    # Prepare statistics
    corpus_stats = {
        'total_words': len(corpus_words),
        'unique_words': len(set(corpus_words)),
        'found_words': sum(1 for freq in corpus_freq.values() if freq > 0),
        'articles': len(corpus_articles)
    }
    
    # Save results
    output_file = "words_corpus_sorted.txt"
    save_corpus_analysis_results(combined_scores, corpus_stats, output_file)
    
    # Print summary
    print(f"\n📊 CORPUS ANALYSIS SUMMARY")
    print("="*40)
    print(f"Corpus articles: {corpus_stats['articles']}")
    print(f"Total corpus words: {corpus_stats['total_words']}")
    print(f"Unique corpus words: {corpus_stats['unique_words']}")
    print(f"Game words found: {corpus_stats['found_words']}/{len(game_words)}")
    print(f"Coverage: {corpus_stats['found_words']/len(game_words)*100:.1f}%")
    
    # Show top 20 results
    sorted_words = sorted(combined_scores.items(), key=lambda x: x[1], reverse=True)
    print(f"\nTop 20 words by combined score:")
    for i, (word, score) in enumerate(sorted_words[:20]):
        corpus_count = corpus_freq.get(word.lower(), 0)
        print(f"{i+1:2d}. {word:<8} ({score:.2f}) [corpus: {corpus_count}]")
    
    print(f"\n✅ Corpus-based analysis complete!")
    print(f"📁 Results saved to: {output_file}")
    
    return 0

if __name__ == "__main__":
    exit(main())