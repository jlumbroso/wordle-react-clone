# Design Document

## Overview

The Afrikaans Daily Wordle feature transforms the existing React Wordle clone into a localized daily word game. The design centers around three core components: word bank management, deterministic daily word selection, and game state persistence. The system maintains the existing game mechanics while replacing the English word system with Afrikaans words and implementing timezone-aware daily word rotation.

## Architecture

### Component Structure
```
App.tsx (Modified)
├── WordBankManager (New)
├── DailyWordSelector (New) 
├── GameStateManager (Modified)
├── Board (Existing)
├── Keyboard (Existing)
└── GameOver (Modified)
```

### Data Flow
1. **Initialization**: WordBankManager loads woorde.txt → DailyWordSelector calculates daily word → GameStateManager checks for existing game state
2. **Game Play**: User interactions flow through existing components → GameStateManager tracks progress → Local storage persistence
3. **Daily Reset**: DailyWordSelector detects date change → New word calculated → Game state reset

## Components and Interfaces

### WordBankManager
**Purpose**: Manages the Afrikaans word list from woorde.txt

**Interface**:
```typescript
interface IWordBankManager {
  loadWordBank(): Promise<Set<string>>
  getWordByIndex(index: number): string
  getWordCount(): number
  isValidWord(word: string): boolean
}
```

**Implementation Details**:
- Loads woorde.txt at application startup
- Converts words to uppercase for consistency
- Provides indexed access for deterministic selection
- Validates user guesses against the word bank

### DailyWordSelector
**Purpose**: Calculates the daily word based on local date

**Interface**:
```typescript
interface IDailyWordSelector {
  getCurrentWord(): string
  getLocalDateString(): string
  calculateWordIndex(dateString: string): number
  checkForDateChange(): boolean
}
```

**Implementation Details**:
- Uses `new Date().toLocaleDateString('en-CA')` for consistent YYYY-MM-DD format
- Implements simple hash function: `dateString.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)`
- Applies modulo operation to fit word bank size
- Monitors for date changes to trigger word updates

### GameStateManager (Enhanced)
**Purpose**: Manages game state with daily persistence

**Interface**:
```typescript
interface IGameState {
  date: string
  completed: boolean
  won: boolean
  attempts: number
  guesses: string[]
  currentWord: string
}

interface IGameStateManager {
  loadGameState(date: string): IGameState | null
  saveGameState(state: IGameState): void
  resetForNewDay(newWord: string): void
  isGameCompleted(date: string): boolean
}
```

**Implementation Details**:
- Uses localStorage with key pattern: `wordle-afrikaans-${date}`
- Automatically resets state when date changes
- Prevents multiple games per day
- Maintains backward compatibility with existing game logic

## Data Models

### Word Bank Model
```typescript
type WordBank = {
  words: Set<string>
  wordArray: string[]
  count: number
}
```

### Daily Game State Model
```typescript
type DailyGameState = {
  date: string
  word: string
  board: string[][]
  boardStatus: LetterStatus[][]
  currentAttempt: number
  gameOver: boolean
  won: boolean
  letterStatus: Map<string, LetterStatus>
}
```

### Date-based Word Selection Model
```typescript
type WordSelection = {
  date: string
  wordIndex: number
  word: string
  hash: number
}
```

## Error Handling

### Word Bank Loading Errors
- **Scenario**: woorde.txt fails to load or is empty
- **Handling**: Fallback to a minimal hardcoded word list with user notification
- **Recovery**: Retry loading on next app initialization

### Date Calculation Errors
- **Scenario**: Invalid date or timezone issues
- **Handling**: Use UTC date as fallback with console warning
- **Recovery**: Continue with consistent date calculation

### Local Storage Errors
- **Scenario**: Storage quota exceeded or disabled
- **Handling**: Game continues without persistence, show warning message
- **Recovery**: Clear old game states to free space

### Word Selection Edge Cases
- **Scenario**: Hash calculation produces invalid index
- **Handling**: Apply additional modulo operation and bounds checking
- **Recovery**: Use fallback word selection algorithm

## Testing Strategy

### Unit Testing Focus Areas
1. **Date Calculation**: Test timezone handling and date string formatting
2. **Hash Algorithm**: Verify deterministic output for same inputs
3. **Word Selection**: Test index calculation and bounds checking
4. **State Persistence**: Test localStorage operations and error handling

### Integration Testing Scenarios
1. **Daily Word Consistency**: Multiple users, same date, same word
2. **Date Transition**: Game behavior at midnight boundary
3. **State Recovery**: App restart with existing game state
4. **Word Bank Integration**: Full game flow with Afrikaans words

### Browser Compatibility Testing
- Test localStorage behavior across browsers
- Verify date/timezone handling consistency
- Test woorde.txt loading in different environments

## Implementation Notes

### Performance Considerations
- Word bank loaded once at startup, cached in memory
- Date calculations performed only when needed
- Local storage operations minimized to game state changes

### Localization Approach
- Maintain English UI elements for broader accessibility
- Focus localization on word content and game mechanics
- Consider future expansion to full Afrikaans UI

### Migration Strategy
- Preserve existing game functionality during development
- Add feature flags for gradual rollout
- Maintain backward compatibility with existing saved games

### Security Considerations
- Validate all user inputs against word bank
- Sanitize localStorage data on load
- Prevent manipulation of daily word selection through client-side changes