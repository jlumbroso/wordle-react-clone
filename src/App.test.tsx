import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import App from './App'
import { wordBankManager } from './wordBank'

// Mock the word bank manager
jest.mock('./wordBank', () => ({
  wordBankManager: {
    loadWordBank: jest.fn().mockResolvedValue(new Set(['WOORD', 'SPEEL', 'TEKEN'])),
    isValidWord: jest.fn().mockReturnValue(true),
    getWordByIndex: jest.fn().mockReturnValue('WOORD'),
    getWordCount: jest.fn().mockReturnValue(3)
  },
  generateAfrikaansWordSet: jest.fn().mockResolvedValue({
    wordSet: new Set(['WOORD', 'SPEEL', 'TEKEN'])
  })
}))

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
})

describe('App Component - Date Change Monitoring', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    localStorageMock.getItem.mockReturnValue(null)
  })

  test('renders without crashing', async () => {
    render(<App />)
    
    await waitFor(() => {
      expect(screen.getByText('Woordel 🌶️')).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  test('does not show notification banner initially', async () => {
    render(<App />)
    
    await waitFor(() => {
      expect(screen.getByText('Woordel 🌶️')).toBeInTheDocument()
    }, { timeout: 3000 })
    
    const notification = screen.queryByText(/New daily word available/)
    expect(notification).not.toBeInTheDocument()
  })

  test('sets up date change monitoring on mount', async () => {
    // Mock setInterval to capture the callback
    const originalSetInterval = window.setInterval
    const mockSetInterval = jest.fn().mockReturnValue(123)
    window.setInterval = mockSetInterval as any

    render(<App />)
    
    await waitFor(() => {
      expect(screen.getByText('Woordel 🌶️')).toBeInTheDocument()
    }, { timeout: 3000 })

    // Give some time for useEffect to run
    await waitFor(() => {
      expect(mockSetInterval).toHaveBeenCalled()
    }, { timeout: 1000 })

    // Restore original setInterval
    window.setInterval = originalSetInterval
  })
})