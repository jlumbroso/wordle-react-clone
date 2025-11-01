#!/bin/bash

# Script to update the Afrikaans word list
# Usage: ./update-wordlist.sh [input-file.txt]

set -e

INPUT_FILE=${1:-"new-words.txt"}
OUTPUT_FILE="src/woordeLys.ts"

echo "🔄 Updating Afrikaans word list..."

# Check if input file exists
if [ ! -f "$INPUT_FILE" ]; then
    echo "❌ Error: Input file '$INPUT_FILE' not found!"
    echo "Usage: $0 [input-file.txt]"
    echo ""
    echo "Create a text file with one word per line (lowercase, 5 letters each)"
    echo "Example:"
    echo "  echo -e 'aande\\naanry\\naarde\\nadres\\nafdek' > new-words.txt"
    echo "  $0 new-words.txt"
    exit 1
fi

# Backup existing file
if [ -f "$OUTPUT_FILE" ]; then
    cp "$OUTPUT_FILE" "${OUTPUT_FILE}.backup"
    echo "📦 Backed up existing word list to ${OUTPUT_FILE}.backup"
fi

# Validate input file
echo "🔍 Validating input file..."
TOTAL_WORDS=$(wc -l < "$INPUT_FILE")
INVALID_LENGTH=$(awk 'length($0) != 5 {print NR ": " $0}' "$INPUT_FILE")
INVALID_CHARS=$(grep -n '[^a-z]' "$INPUT_FILE" || true)

echo "📊 Total words: $TOTAL_WORDS"

if [ -n "$INVALID_LENGTH" ]; then
    echo "❌ Error: Found words with invalid length (must be exactly 5 letters):"
    echo "$INVALID_LENGTH"
    exit 1
fi

if [ -n "$INVALID_CHARS" ]; then
    echo "❌ Error: Found words with invalid characters (must be lowercase a-z only):"
    echo "$INVALID_CHARS"
    exit 1
fi

# Generate TypeScript file
echo "📝 Generating TypeScript word list..."
cat > "$OUTPUT_FILE" << EOF
// Auto-generated Afrikaans word list
// Generated on: $(date)
// Total words: $TOTAL_WORDS

export const woordeLys = \`
$(cat "$INPUT_FILE")
\`;
EOF

echo "✅ Successfully updated word list!"
echo "📁 Output: $OUTPUT_FILE"
echo "📊 Words: $TOTAL_WORDS"
echo ""
echo "🚀 Next steps:"
echo "  1. Review the generated file: nano $OUTPUT_FILE"
echo "  2. Restart the development server: npm start"
echo "  3. Test the game to ensure words are recognized"
echo ""
echo "🔄 To restore backup: cp ${OUTPUT_FILE}.backup $OUTPUT_FILE"