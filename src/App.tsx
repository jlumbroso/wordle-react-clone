import {
  createContext,
  Dispatch,
  SetStateAction,
  useEffect,
  useState,
} from "react"

import "./App.css"

import {
  boardDefault,
  boardStatusDefault,
  computeGuessStatus,
  LetterStatus,
} from "./helpers"
import { generateAfrikaansWordSet, wordBankManager } from "./wordBank"
import { getTodaysWord, startDailyWordMonitoring, stopDailyWordMonitoring, dailyWordSelector } from "./dailyWordSelector"
import { GameStateManager } from "./gameStateManager"
import { StatisticsManager } from "./statisticsManager"
import Board from "./components/Board"
import Keyboard from "./components/Keyboard"
import GameOver from "./components/GameOver"
import Statistics from "./components/Statistics"

export interface IWordleGameContext {
  board: string[][]
  setBoard: Dispatch<SetStateAction<string[][]>>
  boardStatus: LetterStatus[][]
  setBoardStatus: Dispatch<SetStateAction<LetterStatus[][]>>
  currAttempt: { attempt: number; letterPos: number }
  setCurrAttempt: Dispatch<
    SetStateAction<{ attempt: number; letterPos: number }>
  >
  onDelete: () => void
  onEnter: () => void
  onSelectLetter: (key: string) => void
  correctWord: string
  letterStatus: Map<string, LetterStatus>
  setLetterStatus: Dispatch<SetStateAction<Map<string, LetterStatus>>>
  gameOver: { gameOver: boolean; guessedWord: boolean }
  setGameOver: Dispatch<
    SetStateAction<{ gameOver: boolean; guessedWord: boolean }>
  >
}

export const AppContext = createContext<IWordleGameContext>(
  {} as IWordleGameContext
)

function App() {
  const [board, setBoard] = useState(boardDefault)
  const [boardStatus, setBoardStatus] = useState(boardStatusDefault)
  const [currAttempt, setCurrAttempt] = useState({
    attempt: 0,
    letterPos: 0,
  })
  const [, setWordSet] = useState(new Set())
  const [letterStatus, setLetterStatus] = useState(new Map())
  const [gameOver, setGameOver] = useState({
    gameOver: false,
    guessedWord: false,
  })

  const [correctWord, setCorrectWord] = useState("WOORD") // Default Afrikaans word
  const [, setDateMonitoringId] = useState<number | null>(null)
  const [newWordNotification, setNewWordNotification] = useState<{
    show: boolean
    message: string
    newWord: string
  }>({ show: false, message: "", newWord: "" })
  
  const [wordBankNotification, setWordBankNotification] = useState<{
    show: boolean
    message: string
    isError: boolean
    canRetry: boolean
  }>({ show: false, message: "", isError: false, canRetry: false })

  // Initialize Afrikaans word system and daily word selection
  useEffect(() => {
    let monitoringId: number | null = null
    
    const initializeGame = async () => {
      try {
        // Set up error notification callback for word bank
        wordBankManager.setErrorNotificationCallback((message: string, isError: boolean) => {
          setWordBankNotification({
            show: true,
            message,
            isError,
            canRetry: isError && wordBankManager.isUsingFallback()
          })
          
          // Auto-hide non-error notifications after 5 seconds
          if (!isError) {
            setTimeout(() => {
              setWordBankNotification(prev => ({ ...prev, show: false }))
            }, 5000)
          }
        })
        
        // Set up error notification callback for daily word selector
        dailyWordSelector.setErrorNotificationCallback((message: string, isError: boolean) => {
          setWordBankNotification({
            show: true,
            message,
            isError,
            canRetry: false // Date calculation errors don't have manual retry
          })
          
          // Auto-hide non-error notifications after 5 seconds
          if (!isError) {
            setTimeout(() => {
              setWordBankNotification(prev => ({ ...prev, show: false }))
            }, 5000)
          }
        })
        
        // Set up error notification callback for game state manager
        GameStateManager.setErrorNotificationCallback((message: string, isError: boolean) => {
          setWordBankNotification({
            show: true,
            message,
            isError,
            canRetry: false // Storage errors don't have manual retry
          })
          
          // Auto-hide non-error notifications after 5 seconds
          if (!isError) {
            setTimeout(() => {
              setWordBankNotification(prev => ({ ...prev, show: false }))
            }, 5000)
          }
        })
        
        // Load the Afrikaans word bank for validation
        const words = await generateAfrikaansWordSet()
        setWordSet(words.wordSet)
        
        // Get today's daily word
        const todaysWord = await getTodaysWord()
        setCorrectWord(todaysWord)
        
        // Load existing game state if available
        const existingGameState = GameStateManager.getCurrentGameState(todaysWord)
        if (existingGameState && existingGameState.currentWord === todaysWord) {
          // Restore game state from localStorage
          setBoard(existingGameState.board)
          setBoardStatus(existingGameState.boardStatus)
          setCurrAttempt({ 
            attempt: existingGameState.currentAttempt, 
            letterPos: existingGameState.letterPos 
          })
          setLetterStatus(existingGameState.letterStatus)
          setGameOver({ 
            gameOver: existingGameState.gameOver, 
            guessedWord: existingGameState.won 
          })
        }
        
        // Start monitoring for date changes to reset game
        monitoringId = startDailyWordMonitoring(() => {
          handleDateChange()
        })
        setDateMonitoringId(monitoringId)
        
      } catch (error) {
        console.error('Error initializing game:', error)
        // Fallback to default word if initialization fails
        setCorrectWord("WOORD")
      }
    }
    
    initializeGame()
    
    // Cleanup function to stop monitoring when component unmounts
    return () => {
      if (monitoringId !== null) {
        stopDailyWordMonitoring(monitoringId)
      }
    }
  }, [])

  // Add visibility change listener to check for date changes when user returns
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (!document.hidden) {
        // User returned to the tab, check if date has changed
        try {
          const currentWord = await getTodaysWord()
          if (currentWord !== correctWord) {
            // Date has changed while user was away
            await handleDateChange()
          }
        } catch (error) {
          console.error('Error checking for date change on visibility change:', error)
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [correctWord])

  // Add focus listener as additional check for date changes
  useEffect(() => {
    const handleWindowFocus = async () => {
      try {
        const currentWord = await getTodaysWord()
        if (currentWord !== correctWord) {
          // Date has changed while window was not focused
          await handleDateChange()
        }
      } catch (error) {
        console.error('Error checking for date change on window focus:', error)
      }
    }

    window.addEventListener('focus', handleWindowFocus)
    
    return () => {
      window.removeEventListener('focus', handleWindowFocus)
    }
  }, [correctWord])

  // Handle date change - reset game for new daily word
  const handleDateChange = async () => {
    try {
      const newWord = await getTodaysWord()
      
      // Show notification about new daily word
      setNewWordNotification({
        show: true,
        message: `New daily word available! Today's word is ready.`,
        newWord: newWord
      })
      
      // Reset game state for new day using GameStateManager
      const newGameState = GameStateManager.resetForNewDay(newWord)
      
      // Update React state to match new game state
      setCorrectWord(newWord)
      setBoard(newGameState.board)
      setBoardStatus(newGameState.boardStatus)
      setCurrAttempt({ attempt: newGameState.currentAttempt, letterPos: newGameState.letterPos })
      setLetterStatus(newGameState.letterStatus)
      setGameOver({ gameOver: newGameState.gameOver, guessedWord: newGameState.won })
      
      console.log('Game reset for new daily word:', newWord)
      
      // Auto-hide notification after 5 seconds
      setTimeout(() => {
        setNewWordNotification(prev => ({ ...prev, show: false }))
      }, 5000)
      
    } catch (error) {
      console.error('Error handling date change:', error)
      
      // Show error notification
      setNewWordNotification({
        show: true,
        message: "Error loading new daily word. Please refresh the page.",
        newWord: ""
      })
      
      setTimeout(() => {
        setNewWordNotification(prev => ({ ...prev, show: false }))
      }, 5000)
    }
  }

  // Dismiss notification manually
  const dismissNotification = () => {
    setNewWordNotification(prev => ({ ...prev, show: false }))
  }

  // Dismiss word bank notification
  const dismissWordBankNotification = () => {
    setWordBankNotification(prev => ({ ...prev, show: false }))
  }

  // Retry loading word bank
  const retryWordBankLoad = async () => {
    setWordBankNotification(prev => ({ ...prev, show: false }))
    
    try {
      const words = await wordBankManager.retryLoadWordBank()
      setWordSet(words)
      
      // If successful, get new daily word with updated word bank
      const todaysWord = await getTodaysWord()
      setCorrectWord(todaysWord)
      
      // Reset game state if word changed
      const newGameState = GameStateManager.resetForNewDay(todaysWord)
      setBoard(newGameState.board)
      setBoardStatus(newGameState.boardStatus)
      setCurrAttempt({ attempt: newGameState.currentAttempt, letterPos: newGameState.letterPos })
      setLetterStatus(newGameState.letterStatus)
      setGameOver({ gameOver: newGameState.gameOver, guessedWord: newGameState.won })
      
    } catch (error) {
      console.error('Manual retry failed:', error)
      setWordBankNotification({
        show: true,
        message: "Retry failed. Please check your internet connection and try again.",
        isError: true,
        canRetry: true
      })
    }
  }

  const onSelectLetter = (key: string) => {
    if (currAttempt.letterPos >= 5) return
    const newBoard = [...board]
    newBoard[currAttempt.attempt][currAttempt.letterPos] = key
    setBoard(newBoard)
    setCurrAttempt({ ...currAttempt, letterPos: currAttempt.letterPos + 1 })
  }

  const onDelete = () => {
    if (currAttempt.letterPos === 0) return
    const newBoard = [...board]
    newBoard[currAttempt.attempt][currAttempt.letterPos - 1] = ""
    setBoard(newBoard)
    setCurrAttempt({ ...currAttempt, letterPos: currAttempt.letterPos - 1 })
  }

  const onEnter = () => {
    if (currAttempt.letterPos !== 5) return

    let currWord = board[currAttempt.attempt].join("").toUpperCase()
    if (!wordBankManager.isValidWord(currWord)) return alert("Word not found")

    // compute the status of the letters
    const newBoardStatus = [...boardStatus]
    newBoardStatus[currAttempt.attempt] = computeGuessStatus(
      currWord,
      correctWord
    )
    setBoardStatus(newBoardStatus)

    // defining here because it won't be refreshed after the setCurrAttempt
    const nextAttemptCount = currAttempt.attempt + 1
    const isGameWon = currWord === correctWord
    const isGameOver = isGameWon || nextAttemptCount === 6

    setCurrAttempt({
      attempt: nextAttemptCount,
      letterPos: 0,
    })

    if (isGameWon) {
      setGameOver({
        gameOver: true,
        guessedWord: true,
      })
    } else if (nextAttemptCount === 6) {
      setGameOver({
        gameOver: true,
        guessedWord: false,
      })
    }

    // Save game state to localStorage and record statistics
    try {
      const currentDate = new Date().toLocaleDateString('en-CA')
      const guesses = [...board.slice(0, currAttempt.attempt), board[currAttempt.attempt]]
        .slice(0, nextAttemptCount)
        .map(row => row.join(""))
        .filter(guess => guess.length === 5)

      const gameState = {
        date: currentDate,
        completed: isGameOver,
        won: isGameWon,
        attempts: nextAttemptCount,
        guesses: guesses,
        currentWord: correctWord,
        board: [...board],
        boardStatus: newBoardStatus,
        currentAttempt: nextAttemptCount,
        letterPos: 0,
        letterStatus: new Map(letterStatus),
        gameOver: isGameOver
      }

      GameStateManager.saveGameState(gameState)

      // Record statistics if game is completed
      if (isGameOver) {
        StatisticsManager.recordGameCompletion(isGameWon, nextAttemptCount, guesses)
      }
    } catch (error) {
      console.error('Error saving game state:', error)
    }
  }

  const [showStatistics, setShowStatistics] = useState(false)

  const handleShowStatistics = () => {
    setShowStatistics(true)
  }

  const handleCloseStatistics = () => {
    setShowStatistics(false)
  }

  return (
    <div className="App">
      <nav>
        <div className="nav-content">
          <h1>Wortel 🥕</h1>
          <button 
            className="nav-stats-button"
            onClick={handleShowStatistics}
            aria-label="View statistics"
          >
            📊
          </button>
        </div>
      </nav>
      
      {/* New Daily Word Notification */}
      {newWordNotification.show && (
        <div className="notification-banner">
          <div className="notification-content">
            <span className="notification-message">{newWordNotification.message}</span>
            <button 
              className="notification-dismiss" 
              onClick={dismissNotification}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        </div>
      )}
      
      {/* Word Bank Error Notification */}
      {wordBankNotification.show && (
        <div className={`notification-banner ${wordBankNotification.isError ? 'notification-error' : 'notification-success'}`}>
          <div className="notification-content">
            <span className="notification-message">{wordBankNotification.message}</span>
            <div className="notification-actions">
              {wordBankNotification.canRetry && (
                <button 
                  className="notification-retry" 
                  onClick={retryWordBankLoad}
                  aria-label="Retry loading word bank"
                >
                  Retry
                </button>
              )}
              <button 
                className="notification-dismiss" 
                onClick={dismissWordBankNotification}
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}
      
      <AppContext.Provider
        value={{
          board,
          setBoard,
          boardStatus,
          setBoardStatus,
          currAttempt,
          setCurrAttempt,
          onDelete,
          onEnter,
          onSelectLetter,
          correctWord,
          letterStatus,
          setLetterStatus,
          gameOver,
          setGameOver,
        }}
      >
        <div className="game">
          <Board />
          {gameOver.gameOver ? <GameOver /> : <Keyboard />}
        </div>
      </AppContext.Provider>
      
      <Statistics 
        isVisible={showStatistics}
        onClose={handleCloseStatistics}
      />
    </div>
  )
}

export default App
