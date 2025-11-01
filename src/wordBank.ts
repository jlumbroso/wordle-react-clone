/**
 * Afrikaans Word Bank Manager
 * Handles loading, processing, and accessing the Afrikaans word list from woorde.txt
 */

export interface IWordBankManager {
  loadWordBank(): Promise<Set<string>>
  getWordByIndex(index: number): string
  getWordCount(): number
  isValidWord(word: string): boolean
  retryLoadWordBank(): Promise<Set<string>>
  isUsingFallback(): boolean
  getLoadAttempts(): number
  setErrorNotificationCallback(callback: (message: string, isError: boolean) => void): void
}

export class WordBankManager implements IWordBankManager {
  private wordSet: Set<string> = new Set()
  private wordArray: string[] = []
  private isLoaded: boolean = false
  private loadAttempts: number = 0
  private maxRetries: number = 3
  private retryDelay: number = 1000 // 1 second
  private usingFallback: boolean = false
  private errorNotificationCallback?: (message: string, isError: boolean) => void

  /**
   * Set callback for error notifications
   * @param callback - Function to call when errors occur
   */
  setErrorNotificationCallback(callback: (message: string, isError: boolean) => void): void {
    this.errorNotificationCallback = callback
  }

  /**
   * Get comprehensive fallback word list for when woorde.txt fails to load
   * @returns string[] - Array of fallback Afrikaans words
   */
  private getFallbackWordList(): string[] {
    return [
      'WOORD', 'SPEEL', 'TEKEN', 'BRIEF', 'GROEN', 'WATER', 'HUIS', 'BOEK',
      'TAFEL', 'STOEL', 'DEUR', 'VENSTER', 'KAMER', 'TUIN', 'BOOM', 'BLOM',
      'GRAS', 'LIEF', 'MOOI', 'GROOT', 'KLEIN', 'NUWE', 'OUD', 'GOED',
      'SLEG', 'WARM', 'KOUD', 'HARD', 'SAG', 'VINNIG', 'STADIG', 'HOOG',
      'LAAG', 'LANG', 'KORT', 'BREED', 'SMAL', 'DIEP', 'VLAK', 'SWAAR',
      'LIG', 'STERK', 'SWAK', 'RYK', 'ARM', 'JONK', 'ANDER', 'SELF',
      'ALMAL', 'PARTY', 'BAIE', 'MIN', 'MEER', 'MEES', 'EERSTE', 'LAASTE',
      'VOLGENDE', 'VORIGE', 'HIER', 'DAAR', 'WAAR', 'WANNEER', 'HOEKOM', 'HOE',
      'WAT', 'WIE', 'WATTER', 'WELKE', 'MENS', 'VROU', 'MAN', 'KIND',
      'SEUN', 'DOGTER', 'VADER', 'MOEDER', 'BROER', 'SUSTER', 'FAMILIE', 'VRIEND',
      'WERK', 'SKOOL', 'HUIS', 'STAD', 'LAND', 'WÊRELD', 'LEWE', 'DOOD',
      'GEBOORTE', 'LIEFDE', 'HAAT', 'VREDE', 'OORLOG', 'GELUK', 'HARTSEER', 'VREES',
      'HOOP', 'DROOM', 'WAARHEID', 'LEUEN', 'REG', 'VERKEERD', 'GOED', 'SLEG'
    ].filter(word => word.length === 5) // Ensure only 5-letter words
  }

  /**
   * Loads the Afrikaans word bank from woorde.txt with retry mechanism
   * Converts all words to uppercase for consistency
   * @returns Promise<Set<string>> - Set of valid Afrikaans words
   */
  async loadWordBank(): Promise<Set<string>> {
    if (this.isLoaded) {
      return this.wordSet
    }

    return this.loadWordBankWithRetry()
  }

  /**
   * Load word bank with retry mechanism
   * @returns Promise<Set<string>> - Set of valid Afrikaans words
   */
  private async loadWordBankWithRetry(): Promise<Set<string>> {
    this.loadAttempts++

    try {
      // Try multiple paths to handle both development and production environments
      const possiblePaths = [
        '/woorde.txt',
        `${process.env.PUBLIC_URL}/woorde.txt`,
        '/wordle-react-clone/woorde.txt'
      ]
      
      let response: Response | null = null
      let lastError: Error | null = null
      
      for (const path of possiblePaths) {
        try {
          response = await fetch(path)
          if (response.ok) {
            console.log(`Successfully loaded word bank from: ${path}`)
            break
          } else {
            console.warn(`Failed to load from ${path}: ${response.status} ${response.statusText}`)
          }
        } catch (error) {
          console.warn(`Error fetching from ${path}:`, error)
          lastError = error as Error
        }
      }
      
      if (!response || !response.ok) {
        throw lastError || new Error(`Failed to load word bank from any path. Last status: ${response?.status}`)
      }
      
      const text = await response.text()
      if (!text || text.trim().length === 0) {
        throw new Error('Word bank file is empty')
      }

      const words = text
        .split('\n')
        .map(word => word.trim().toUpperCase())
        .filter(word => word.length === 5) // Only 5-letter words for Wordle
        .filter(word => word.length > 0) // Remove empty lines
        .filter(word => /^[A-Z]+$/.test(word)) // Only alphabetic characters
      
      if (words.length === 0) {
        throw new Error('No valid 5-letter words found in word bank file')
      }

      this.wordSet = new Set(words)
      this.wordArray = Array.from(this.wordSet)
      this.isLoaded = true
      this.usingFallback = false
      
      console.log(`Successfully loaded ${this.wordArray.length} Afrikaans words`)
      
      // Notify success if we had previous failures
      if (this.loadAttempts > 1 && this.errorNotificationCallback) {
        this.errorNotificationCallback(
          `Word bank loaded successfully with ${this.wordArray.length} words!`, 
          false
        )
      }
      
      return this.wordSet
    } catch (error) {
      console.error(`Word bank load attempt ${this.loadAttempts} failed:`, error)
      
      // If we haven't exceeded max retries, try again
      if (this.loadAttempts < this.maxRetries) {
        if (this.errorNotificationCallback) {
          this.errorNotificationCallback(
            `Failed to load word bank (attempt ${this.loadAttempts}/${this.maxRetries}). Retrying...`, 
            true
          )
        }
        
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, this.retryDelay))
        return this.loadWordBankWithRetry()
      }
      
      // All retries exhausted, use fallback
      console.warn('All word bank load attempts failed, using fallback word list')
      
      const fallbackWords = this.getFallbackWordList()
      this.wordSet = new Set(fallbackWords)
      this.wordArray = fallbackWords
      this.isLoaded = true
      this.usingFallback = true
      
      if (this.errorNotificationCallback) {
        this.errorNotificationCallback(
          `Unable to load main word bank after ${this.maxRetries} attempts. Using backup word list with ${fallbackWords.length} words.`, 
          true
        )
      }
      
      return this.wordSet
    }
  }

  /**
   * Manually retry loading the word bank
   * Useful for user-initiated retry after failure
   * @returns Promise<Set<string>> - Set of valid Afrikaans words
   */
  async retryLoadWordBank(): Promise<Set<string>> {
    // Reset state for retry
    this.isLoaded = false
    this.loadAttempts = 0
    this.usingFallback = false
    this.wordSet.clear()
    this.wordArray = []
    
    return this.loadWordBank()
  }

  /**
   * Check if currently using fallback word list
   * @returns boolean - True if using fallback, false if using main word bank
   */
  isUsingFallback(): boolean {
    return this.usingFallback
  }

  /**
   * Get the number of load attempts made
   * @returns number - Number of attempts made to load word bank
   */
  getLoadAttempts(): number {
    return this.loadAttempts
  }

  /**
   * Gets a word by its index in the word array
   * Used for deterministic daily word selection
   * @param index - The index of the word to retrieve
   * @returns string - The word at the specified index
   */
  getWordByIndex(index: number): string {
    if (!this.isLoaded) {
      throw new Error('Word bank not loaded. Call loadWordBank() first.')
    }
    
    if (index < 0 || index >= this.wordArray.length) {
      throw new Error(`Index ${index} out of bounds. Word bank has ${this.wordArray.length} words.`)
    }
    
    return this.wordArray[index]
  }

  /**
   * Gets the total number of words in the word bank
   * @returns number - Total word count
   */
  getWordCount(): number {
    if (!this.isLoaded) {
      throw new Error('Word bank not loaded. Call loadWordBank() first.')
    }
    
    return this.wordArray.length
  }

  /**
   * Validates if a word exists in the Afrikaans word bank
   * Used for checking user guesses
   * @param word - The word to validate (case-insensitive)
   * @returns boolean - True if word is valid, false otherwise
   */
  isValidWord(word: string): boolean {
    if (!this.isLoaded) {
      throw new Error('Word bank not loaded. Call loadWordBank() first.')
    }
    
    return this.wordSet.has(word.toUpperCase())
  }
}

// Singleton instance for global use
export const wordBankManager = new WordBankManager()

/**
 * Utility function to load the Afrikaans word bank
 * Replaces the existing generateAcceptableWordSet function
 * @returns Promise<{wordSet: Set<string>}> - Compatible with existing code structure
 */
export async function generateAfrikaansWordSet(): Promise<{ wordSet: Set<string> }> {
  const wordSet = await wordBankManager.loadWordBank()
  return { wordSet }
}