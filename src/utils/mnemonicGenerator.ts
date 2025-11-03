import { createHash } from 'crypto'

let adjectives: string[] = []
let nouns: string[] = []

// Load word lists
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

/**
 * Convert the input string into a two-word mnemonic consisting of an
 * adjective and a noun. The conversion is deterministic and will always
 * result in the same mnemonic for the same input.
 */
export async function twoWordMnemonic(inputString: string): Promise<string> {
  await loadWordLists()
  
  const hash = createHash('sha256').update(inputString, 'utf-8').digest()
  
  // Convert hash to big integer equivalent
  let hashInt = BigInt(0)
  for (let i = 0; i < hash.length; i++) {
    hashInt = (hashInt << BigInt(8)) + BigInt(hash[i])
  }
  
  const maxIndex1 = BigInt(adjectives.length)
  const maxIndex2 = BigInt(nouns.length)
  
  // Choose the two indices, ensuring they don't overlap
  const index1 = Number(hashInt % maxIndex1)
  const index2 = Number((hashInt / maxIndex1) % maxIndex2)
  
  const adjective = adjectives[index1].charAt(0).toUpperCase() + adjectives[index1].slice(1).toLowerCase()
  const noun = nouns[index2].charAt(0).toUpperCase() + nouns[index2].slice(1).toLowerCase()
  
  return `${adjective}${noun}`
}

// Server-side version using fs for Node.js
export function twoWordMnemonicSync(inputString: string, adjectivesList: string[], nounsList: string[]): string {
  const hash = createHash('sha256').update(inputString, 'utf-8').digest()
  
  // Convert hash to big integer equivalent
  let hashInt = BigInt(0)
  for (let i = 0; i < hash.length; i++) {
    hashInt = (hashInt << BigInt(8)) + BigInt(hash[i])
  }
  
  const maxIndex1 = BigInt(adjectivesList.length)
  const maxIndex2 = BigInt(nounsList.length)
  
  // Choose the two indices, ensuring they don't overlap
  const index1 = Number(hashInt % maxIndex1)
  const index2 = Number((hashInt / maxIndex1) % maxIndex2)
  
  const adjective = adjectivesList[index1].charAt(0).toUpperCase() + adjectivesList[index1].slice(1).toLowerCase()
  const noun = nounsList[index2].charAt(0).toUpperCase() + nounsList[index2].slice(1).toLowerCase()
  
  return `${adjective}${noun}`
}