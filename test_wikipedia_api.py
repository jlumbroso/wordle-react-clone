#!/usr/bin/env python3
"""
Simple test script for Wikipedia API access
"""

import requests
import os
import json

def test_wikipedia_api():
    """Test Wikipedia API with proper headers."""
    
    print("🧪 Testing Wikipedia API Access")
    print("="*40)
    
    # Create session with proper headers
    session = requests.Session()
    session.headers.update({
        'User-Agent': 'WordleFrequencyAnalyzer/1.0 (https://github.com/user/wordle-game; contact@example.com)',
        'Accept': 'application/json',
        'Accept-Language': 'af,en',
    })
    
    # Check for API token
    api_token = os.getenv('WIKIPEDIA_API_TOKEN')
    if api_token:
        print(f"🔑 Using API token: {api_token[:10]}...")
        session.headers.update({'Authorization': f'Bearer {api_token}'})
    else:
        print("ℹ️  No API token (not required)")
    
    print(f"🌐 User-Agent: {session.headers['User-Agent']}")
    print()
    
    # Test 1: API root
    print("Test 1: API Root")
    try:
        response = session.get("https://af.wikipedia.org/api/rest_v1/", timeout=10)
        print(f"Status: {response.status_code}")
        if response.status_code != 200:
            print(f"Response: {response.text[:200]}")
    except Exception as e:
        print(f"Error: {e}")
    print()
    
    # Test 2: Specific page
    print("Test 2: Specific Page (Suid-Afrika)")
    try:
        response = session.get("https://af.wikipedia.org/api/rest_v1/page/summary/Suid-Afrika", timeout=10)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Title: {data.get('title', 'N/A')}")
            print(f"Extract: {data.get('extract', 'N/A')[:100]}...")
        else:
            print(f"Response: {response.text[:200]}")
    except Exception as e:
        print(f"Error: {e}")
    print()
    
    # Test 3: Random page
    print("Test 3: Random Page")
    try:
        response = session.get("https://af.wikipedia.org/api/rest_v1/page/random/summary", timeout=10)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Random title: {data.get('title', 'N/A')}")
            print(f"Extract length: {len(data.get('extract', ''))}")
        else:
            print(f"Response: {response.text[:200]}")
    except Exception as e:
        print(f"Error: {e}")
    print()
    
    # Test 4: Alternative API endpoint
    print("Test 4: Alternative API (MediaWiki API)")
    try:
        params = {
            'action': 'query',
            'format': 'json',
            'titles': 'Suid-Afrika',
            'prop': 'extracts',
            'exintro': True,
            'explaintext': True,
        }
        response = session.get("https://af.wikipedia.org/w/api.php", params=params, timeout=10)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            pages = data.get('query', {}).get('pages', {})
            if pages:
                page = next(iter(pages.values()))
                extract = page.get('extract', '')
                print(f"MediaWiki API extract length: {len(extract)}")
        else:
            print(f"Response: {response.text[:200]}")
    except Exception as e:
        print(f"Error: {e}")
    
    print("\n" + "="*40)
    print("💡 Troubleshooting Tips:")
    print("• If you get 403 errors, the User-Agent header is likely the issue")
    print("• If you get 429 errors, you're being rate limited")
    print("• Try setting WIKIPEDIA_API_TOKEN environment variable (optional)")
    print("• Check your internet connection")

if __name__ == "__main__":
    test_wikipedia_api()