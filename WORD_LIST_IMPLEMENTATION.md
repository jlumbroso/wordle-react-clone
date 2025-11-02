# Two-List Word System Implementation

## Overview
Successfully implemented a two-list word system for the Afrikaans Wordle game as requested.

## Implementation Details

### Word Lists
- **List A (list_A.txt)**: 1,904 words - Used for daily word selection only
- **List B (list_B.txt)**: 1,646 words - Additional valid words for guessing only
- **Combined**: 3,550 total valid words for guessing

### Code Changes

#### 1. Updated `src/woordeLys.ts`
- Split the single word list into two separate exports:
  - `dailyWordList`: Contains only words from list_A.txt
  - `validWordList`: Contains combined words from list_A.txt + list_B.txt

#### 2. Updated `src/wordBank.ts`
- Modified `WordBankManager` class to handle two separate word collections:
  - `dailyWordArray`: Array of words for daily selection (list A only)
  - `validWordSet`: Set of words for validation (list A + B)
- Updated methods:
  - `getWordByIndex()`: Uses daily word array for selection
  - `isValidWord()`: Uses valid word set for validation
  - `getWordCount()`: Returns count of daily words only

#### 3. Word Selection Logic
- **Daily Word Selection**: Only selects from list A (1,904 words)
- **Word Validation**: Accepts any word from list A or B (3,550 words)
- **Deterministic Selection**: Daily words are still selected deterministically based on date

## Behavior
- Players can only get daily words from the curated list A
- Players can submit guesses using any word from either list A or B
- No words from list B will ever be selected as the daily word
- The game maintains backward compatibility with existing functionality

## Verification
- All words are exactly 5 letters long
- Only 1 duplicate word exists between the lists ("motte")
- Build compiles successfully
- Application starts and runs correctly

## Files Modified
- `src/woordeLys.ts` - Added two separate word lists
- `src/wordBank.ts` - Updated word management logic
- `list_A.txt` - Daily word selection source
- `list_B.txt` - Additional valid words source

The implementation ensures that daily words come from a carefully curated list while still allowing players to use a broader vocabulary for their guesses.