import React, { useState, useEffect } from "react"
import { AppContext } from "../App"
import { StatisticsManager } from "../statisticsManager"
import Statistics from "./Statistics"

function GameOver() {
  const { gameOver, currAttempt, correctWord } = React.useContext(AppContext)
  const [showStatistics, setShowStatistics] = useState(false)
  
  // Get current date for display
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  // Record game completion in statistics when component mounts
  useEffect(() => {
    if (gameOver.gameOver) {
      // Get the guesses from localStorage or reconstruct from current state
      const currentGameState = JSON.parse(
        localStorage.getItem(`wordle-afrikaans-${new Date().toLocaleDateString('en-CA')}`) || '{}'
      )
      
      const guesses = currentGameState.guesses || []
      
      StatisticsManager.recordGameCompletion(
        gameOver.guessedWord,
        currAttempt.attempt,
        guesses
      )
    }
  }, [gameOver.gameOver, gameOver.guessedWord, currAttempt.attempt])

  const handleShowStatistics = () => {
    setShowStatistics(true)
  }

  const handleCloseStatistics = () => {
    setShowStatistics(false)
  }

  return (
    <>
      <div className="gameOver">
        <div className="game-completion-header">
          <h2>Daily Wortel Complete!</h2>
          <p className="completion-date">{currentDate}</p>
        </div>
        
        <div className="game-result">
          {gameOver.guessedWord ? (
            <>
              <h3 className="success-message">🎉 Congratulations!</h3>
              <p>You solved today's Wortel in {currAttempt.attempt} attempt{currAttempt.attempt !== 1 ? 's' : ''}!</p>
            </>
          ) : (
            <>
              <h3 className="failure-message">Better luck tomorrow!</h3>
              <p>You'll get the next one!</p>
            </>
          )}
          
          <div className="correct-word-display">
            <h1>Today's word: <span className="word-highlight">{correctWord}</span></h1>
          </div>
        </div>

        <div className="game-actions">
          <button 
            className="stats-button"
            onClick={handleShowStatistics}
            aria-label="View statistics"
          >
            📊 Statistics
          </button>
        </div>

        <div className="daily-game-info">
          <p className="next-game-info">
            🕛 Come back tomorrow for a new daily challenge!
          </p>
          <p className="game-rules-reminder">
            Each day brings a new 5-letter Afrikaans word to guess.
          </p>
        </div>
      </div>

      <Statistics 
        isVisible={showStatistics}
        onClose={handleCloseStatistics}
      />
    </>
  )
}

export default GameOver
