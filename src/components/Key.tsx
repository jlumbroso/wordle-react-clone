import React, { useContext, useRef, useEffect } from "react"
import { AppContext } from "../App"
import { LetterStatus } from "../helpers"

type Props = {
  keyVal: string
  bigKey?: boolean
  status?: LetterStatus
  pulseTrigger?: number
}

function Key({ keyVal, bigKey, status, pulseTrigger }: Props) {
  const { onDelete, onEnter, onSelectLetter } = useContext(AppContext)
  const keyRef = useRef<HTMLDivElement>(null)

  // Trigger pulse animation when pulseTrigger changes (for keyboard events)
  useEffect(() => {
    if (pulseTrigger && keyRef.current) {
      keyRef.current.classList.remove('pulse')
      // Force reflow to restart animation
      void keyRef.current.offsetHeight
      keyRef.current.classList.add('pulse')
      
      // Remove class after animation
      setTimeout(() => {
        if (keyRef.current) {
          keyRef.current.classList.remove('pulse')
        }
      }, 200)
    }
  }, [pulseTrigger])

  const selectLetter = () => {
    // Add pulse effect
    if (keyRef.current) {
      keyRef.current.classList.remove('pulse')
      // Force reflow to restart animation
      void keyRef.current.offsetHeight
      keyRef.current.classList.add('pulse')
      
      // Remove class after animation
      setTimeout(() => {
        if (keyRef.current) {
          keyRef.current.classList.remove('pulse')
        }
      }, 200)
    }

    if (keyVal === "VEE UIT") {
      onDelete()
    } else if (keyVal === "VOER IN") {
      onEnter()
    } else {
      onSelectLetter(keyVal)
    }
  }

  let letterState = ""
  switch (status) {
    case LetterStatus.Letter:
      letterState = "almost"
      break
    case LetterStatus.LetterAndPosition:
      letterState = "correct"
      break
    case LetterStatus.Disabled:
      letterState = "error"
      break
    default:
      break
  }

  return (
    <div
      ref={keyRef}
      className="key"
      id={bigKey ? "big" : letterState}
      onClick={selectLetter}
    >
      {keyVal}
    </div>
  )
}

export default Key
