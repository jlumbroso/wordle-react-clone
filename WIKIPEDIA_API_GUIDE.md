# Wikipedia API Guide for Corpus Analysis

## How Wikipedia's API Works

### API Overview
Wikipedia provides multiple APIs for accessing content:

1. **REST API v1** (Recommended)
   - Base URL: `https://{language}.wikipedia.org/api/rest_v1/`
   - Modern, JSON-based API
   - Better performance and caching

2. **MediaWiki API** (Legacy)
   - Base URL: `https://{language}.wikipedia.org/w/api.php`
   - More flexible but complex
   - Requires more parameters

### Authentication Requirements

#### ✅ **No API Key Required**
- Wikipedia's API is **completely free** for basic access
- No registration or API key needed for most endpoints
- Rate limits are generous (200 requests/second)

#### ⚠️ **User-Agent Header is MANDATORY**
- **HTTP 403 errors occur without proper User-Agent**
- Must identify your application and provide contact info
- Format: `ApplicationName/Version (URL; contact@email.com)`

#### 🔑 **Optional API Token**
- Not required for basic access
- Can provide higher rate limits for heavy usage
- Set via environment variable: `WIKIPEDIA_API_TOKEN`

### Common Endpoints Used

#### Random Article Summary
```
GET https://af.wikipedia.org/api/rest_v1/page/random/summary
```

#### Specific Article Summary
```
GET https://af.wikipedia.org/api/rest_v1/page/summary/{title}
```

#### MediaWiki API (Alternative)
```
GET https://af.wikipedia.org/w/api.php?action=query&format=json&titles={title}&prop=extracts
```

### Rate Limiting
- **Limit**: 200 requests per second
- **Our Usage**: 1 request per second (very conservative)
- **429 Status**: Rate limit exceeded (we handle this)

### Error Codes
- **200**: Success
- **403**: Missing/invalid User-Agent header
- **404**: Article not found (normal for random articles)
- **429**: Rate limit exceeded

## Implementation Details

### Required Headers
```python
headers = {
    'User-Agent': 'WordleFrequencyAnalyzer/1.0 (https://github.com/user/wordle-game; contact@example.com)',
    'Accept': 'application/json',
    'Accept-Language': 'af,en',
}
```

### Environment Variables
```bash
# Optional - not required for basic access
export WIKIPEDIA_API_TOKEN="your_token_here"
```

### Error Handling
```python
if response.status_code == 403:
    print("Missing User-Agent header")
elif response.status_code == 429:
    print("Rate limited - waiting...")
    time.sleep(5)
```

## Corpus Analysis Results

### Success Metrics
- ✅ **46 Wikipedia articles** downloaded successfully
- ✅ **180 five-letter words** extracted from corpus
- ✅ **81/4216 game words** found in corpus (1.9% coverage)
- ✅ **Combined scoring** using corpus + heuristic data

### Top Corpus-Based Words
1. `hulle` (4.45) - "they/them" - appeared 7 times
2. `rolle` (4.03) - "roles" - appeared 10 times  
3. `genus` (3.74) - "genus" - appeared 6 times
4. `groot` (3.43) - "big/large" - appeared 4 times
5. `klein` (3.39) - "small" - appeared 3 times

### Improvements Over Heuristic-Only
- **Real usage data** from actual Afrikaans text
- **Function words** like `hulle` correctly ranked highest
- **Common adjectives** like `groot`, `klein` appropriately ranked
- **Technical terms** appropriately weighted by actual usage

### Coverage Analysis
- **1.9% coverage** is reasonable for a 50-article sample
- **Wikipedia bias** toward encyclopedic/technical content
- **Need larger corpus** for better coverage of everyday words

## Scaling Up the Corpus

### Potential Improvements
1. **Larger Wikipedia sample** (500+ articles)
2. **News websites** with proper web scraping
3. **Afrikaans literature** from public domain sources
4. **Social media data** (with proper permissions)
5. **Government documents** in Afrikaans

### Alternative Corpus Sources
1. **Afrikaans Bible** - comprehensive, freely available
2. **Project Gutenberg** - Afrikaans literature
3. **Common Crawl** - web data with Afrikaans content
4. **Academic papers** - linguistic research corpora

## Usage Recommendations

### For Wordle Game
1. **Use corpus-based rankings** for top 1000 words
2. **Combine with heuristic scores** for comprehensive coverage
3. **Prioritize high-frequency words** for daily selection
4. **Avoid zero-corpus words** for main gameplay

### For Future Development
1. **Expand corpus size** to 500+ articles
2. **Add news/literature sources** for everyday language
3. **Implement caching** to avoid re-downloading
4. **User feedback integration** to refine frequencies

## Files Generated
- `test_wikipedia_api.py` - API connectivity testing
- `corpus_analysis.py` - Full corpus analysis script
- `words_corpus_sorted.txt` - Corpus-based frequency rankings
- `WIKIPEDIA_API_GUIDE.md` - This comprehensive guide

## Technical Notes
- **No authentication needed** for basic Wikipedia access
- **User-Agent header is critical** - causes 403 without it
- **Rate limiting is generous** - 200 req/sec (we use 1/sec)
- **JSON responses** are well-structured and reliable
- **Error handling** is straightforward with HTTP status codes

---
*Successfully implemented corpus-based analysis with 46 Wikipedia articles and 180 extracted words*