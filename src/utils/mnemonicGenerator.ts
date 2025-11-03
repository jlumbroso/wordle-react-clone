let adjectives: string[] = []
let nouns: string[] = []

// Load word lists from public files
async function loadWordLists(): Promise<void> {
  if (adjectives.length === 0 || nouns.length === 0) {
    try {
      const [adjectivesResponse, nounsResponse] = await Promise.all([
        fetch('/adjectives.txt'),
        fetch('/nouns.txt')
      ])
      
      const adjectivesText = await adjectivesResponse.text()
      const nounsText = await nounsResponse.text()
      
      adjectives = adjectivesText.trim().split('\n').map(word => word.trim())
      nouns = nounsText.trim().split('\n').map(word => word.trim())
    } catch (error) {
      console.error('Failed to load word lists:', error)
      // Fallback word lists
      adjectives = ['Happy', 'Clever', 'Swift', 'Bright', 'Kind']
      nouns = ['Cat', 'Dog', 'Bird', 'Fish', 'Tree']
    }
  }
}

// Simple hash function for browser compatibility
function simpleHash(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  return Math.abs(hash)
}

/**
 * Convert the input string into a two-word mnemonic consisting of an
 * adjective and a noun. The conversion is deterministic and will always
 * result in the same mnemonic for the same input.
 */
export async function twoWordMnemonic(inputString: string): Promise<string> {
  await loadWordLists()
  
  const hash = simpleHash(inputString)
  
  const index1 = hash % adjectives.length
  const index2 = Math.floor(hash / adjectives.length) % nouns.length
  
  const adjective = adjectives[index1].charAt(0).toUpperCase() + adjectives[index1].slice(1).toLowerCase()
  const noun = nouns[index2].charAt(0).toUpperCase() + nouns[index2].slice(1).toLowerCase()
  
  return `${adjective}${noun}`
}