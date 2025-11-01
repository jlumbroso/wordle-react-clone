# Word List Update Guide

This guide explains how to update the Afrikaans word list for your Wordle game.

## 🎯 **Quick Answer: How to Update the Word List**

### **Simple Method (Most Common):**

1. **Edit the main file**:
   ```bash
   nano src/woordeLys.ts
   ```

2. **Add your words** inside the template string (one per line, lowercase, exactly 5 letters):
   ```typescript
   export const woordeLys = `
   aande
   aanry
   nuuwe
   woord
   lysts
   speel
   `;
   ```

3. **Restart the game**:
   ```bash
   npm start
   ```

**That's it!** The game will automatically load your updated word list.

## 📁 Current Word List System

### **Primary Word List: `src/woordeLys.ts`**
- **Location**: `src/woordeLys.ts` (TypeScript module bundled into the application)
- **Format**: Template string with words separated by newlines, lowercase
- **Current Size**: 831 words
- **Purpose**: Main Afrikaans word bank for validation and daily word selection
- **Security**: Not accessible via HTTP - compiled into JavaScript bundle

### **Fallback System**
The game has multiple fallback levels:
1. **Primary**: Import from `src/woorde.txt` (bundled with app)
2. **Secondary**: Embedded word list in `wordBank.ts`
3. **Emergency**: Hardcoded fallback words

### **Security Features**
- **No HTTP Access**: Word list is not accessible via web requests
- **Bundled**: Words are compiled into the application bundle
- **One-time Load**: List is only loaded once during app initialization

## 🔄 How to Update the Word List

### **Method 1: Replace the Main File (Recommended)**

1. **Prepare your new word list**:
   ```bash
   # Create a new file with your words (one per line, lowercase)
   nano new-woorde.txt
   ```

2. **Format requirements**:
   - One word per line
   - Exactly 5 letters each
   - Lowercase only
   - No special characters (A-Z only)
   - No empty lines

3. **Use the update script** (recommended):
   ```bash
   # Create your word list file (one word per line, lowercase, 5 letters)
   nano new-words.txt
   
   # Use the automated script
   ./update-wordlist.sh new-words.txt
   ```

   **Or manually replace**:
   ```bash
   # Backup the current list
   cp src/woordeLys.ts woorde-backup.ts
   
   # Edit the TypeScript file directly
   nano src/woordeLys.ts
   ```

4. **Test the update**:
   ```bash
   # Restart the development server
   npm start
   ```

### **Method 2: Add Words to Existing List**

1. **Edit the TypeScript file directly**:
   ```bash
   nano src/woordeLys.ts
   ```
   
   Add words inside the template string:
   ```typescript
   export const woordeLys = `
   aande
   aanry
   nuuwe  // <- Add new words here
   woord
   lysts
   `;
   ```

2. **Or use the automated script**:
   ```bash
   # Extract current words, add new ones, and regenerate
   grep -v '^//' src/woordeLys.ts | grep -v 'export' | grep -v '`' | grep -v '^$' > current-words.txt
   echo -e "nuuwe\nwoord\nlysts" >> current-words.txt
   sort current-words.txt | uniq > sorted-words.txt
   ./update-wordlist.sh sorted-words.txt
   ```

### **Method 3: Update Embedded Fallback List**

Edit `src/wordBank.ts` and update the embedded word arrays:

```typescript
// In getFallbackWordList() method
private getFallbackWordList(): string[] {
  return [
    'WOORD', 'SPEEL', 'TEKEN', // ... your words here
    // Add your new words in UPPERCASE
    'NUUWE', 'WOORD', 'LYSTS'
  ].filter(word => word.length === 5)
}

// In loadWordBankWithRetry() method - embedded words array
const embeddedWords = [
  'AANDE', 'AANRY', 'AARDE', // ... existing words
  // Add your new words in UPPERCASE
  'NUUWE', 'WOORD', 'LYSTS'
]
```

## ✅ Validation & Testing

### **Validate Your Word List**

```bash
# Check word count
wc -l src/woorde.txt

# Check for 5-letter words only
awk 'length($0) != 5 {print "Invalid length: " $0}' src/woorde.txt

# Check for non-alphabetic characters
grep -n '[^a-z]' src/woorde.txt

# Check for empty lines
grep -n '^$' src/woorde.txt
```

### **Test in the Game**

1. **Start the development server**:
   ```bash
   npm start
   ```

2. **Test word validation**:
   - Try typing words from your new list
   - Verify they're accepted as valid
   - Check that invalid words are rejected

3. **Check daily word selection**:
   - The daily word should come from your updated list
   - Check browser console for any loading errors

## 🔧 Advanced Configuration

### **Word List Loading**

The system loads words directly from the TypeScript module:
1. **Import**: `src/woordeLys.ts` exports a template string
2. **Processing**: Text is split into lines and processed
3. **Fallback**: If import fails, uses embedded word list

### **Customizing Load Behavior**

Edit `src/wordBank.ts` to modify:
- **Retry attempts**: Change `maxRetries` (default: 3)
- **Retry delay**: Change `retryDelay` (default: 1000ms)
- **Fallback words**: Update `getFallbackWordList()`

### **Production Deployment**

For production builds:

1. **Update both locations**:
   ```bash
   cp woorde.txt public/woorde.txt
   npm run build
   ```

2. **Verify build includes the file**:
   ```bash
   ls -la build/woorde.txt
   ```

## 📊 Word List Statistics

### **Current List Analysis**
```bash
# Total words
wc -l src/woorde.txt

# Alphabetical distribution
cut -c1 src/woorde.txt | sort | uniq -c | sort -nr

# Word length verification
awk '{print length($0)}' src/woorde.txt | sort | uniq -c
```

### **Quality Checks**
```bash
# Find potential duplicates
sort src/woorde.txt | uniq -d

# Check for common patterns
grep -c '^a' src/woorde.txt  # Words starting with 'a'
grep -c 'ing$' src/woorde.txt  # Words ending with 'ing'
```

## 🚨 Troubleshooting

### **Common Issues**

1. **"Word not found" for valid words**:
   - Check if word is in `src/woorde.txt`
   - Verify file is properly formatted
   - Restart development server

2. **Game shows "using fallback" message**:
   - Check if `src/woorde.txt` exists and is properly formatted
   - Verify TypeScript can import the file
   - Check browser console for import errors

3. **Daily word doesn't change**:
   - Clear browser localStorage
   - Check if word list has enough words
   - Verify date calculation is working

### **Debug Commands**

```bash
# Verify file format
head -10 src/woorde.txt
tail -10 src/woorde.txt

# Check for hidden characters
cat -A src/woorde.txt | head -5

# Verify file is not web-accessible (should return HTML)
curl http://localhost:3000/woorde.txt
```

## 📝 Word List Sources

### **Afrikaans Word Resources**
- **Afrikaans dictionaries**: HAT (Handwoordeboek van die Afrikaanse Taal)
- **Online resources**: Afrikaans word lists, educational sites
- **Community contributions**: User-submitted words

### **Quality Guidelines**
- Use common, recognizable Afrikaans words
- Avoid proper nouns, abbreviations, slang
- Include diverse word types (nouns, verbs, adjectives)
- Balance difficulty levels for better gameplay

## 🔄 Backup & Recovery

### **Create Backups**
```bash
# Backup current list with timestamp
cp src/woorde.txt "woorde-backup-$(date +%Y%m%d).txt"

# Create compressed backup
tar -czf woorde-backup.tar.gz src/woorde.txt
```

### **Restore from Backup**
```bash
# Restore from backup
cp woorde-backup-20241102.txt src/woorde.txt
npm start
```

---

**Need help?** Check the browser console for error messages or test with the embedded fallback system first.