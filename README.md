# Woorde - Afrikaans Wordle Game

A polished, feature-rich Wordle clone built with React and TypeScript, featuring Afrikaans as the primary language with comprehensive game mechanics, animations, and daily word challenges.

| ![Game Screenshot A](https://raw.githubusercontent.com/jlumbroso/wordle-react-clone/master/public/screenshot-wordle-v1-a.png) | ![Game Screenshot B](https://raw.githubusercontent.com/jlumbroso/wordle-react-clone/master/public/screenshot-wordle-v1-b.png) |
| :--------------------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------------------: |

## 🎮 Features

### Core Game Mechanics
- **Daily Word Challenge**: New 5-letter Afrikaans word every day
- **6 Attempts**: Classic Wordle gameplay with six guesses
- **Smart Word Validation**: Comprehensive word bank with fallback mechanisms
- **Accurate Letter Matching**: Proper handling of duplicate letters and positioning
- **Keyboard Integration**: Full keyboard support with visual feedback

### User Interface & Animations
- **3D Tile Animations**: Staggered flip animations with smooth color transitions
- **Pulse Animations**: Interactive button feedback on key presses
- **Vibration Feedback**: Modern shake animation for invalid words
- **Toast Notifications**: Clean, non-intrusive feedback messages
- **Responsive Design**: Optimized for desktop and mobile devices

### Game State Management
- **Persistent Progress**: Game state saved to localStorage
- **Statistics Tracking**: Win/loss ratios and streak counters
- **Daily Reset**: Automatic game reset at midnight
- **Error Recovery**: Robust error handling and fallback systems

### Internationalization
- **Afrikaans Primary**: Default language with complete Afrikaans word bank
- **English Backup**: Fallback English strings for development
- **Translation Ready**: Modular string system for easy localization

## 🚀 Quick Start

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/jlumbroso/wordle-react-clone.git
   cd wordle-react-clone
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` to play the game

### Building for Production

```bash
npm run build
```

The build artifacts will be stored in the `build/` directory.

### Running Tests

```bash
npm test
```

Runs the comprehensive test suite including unit tests, integration tests, and edge case scenarios.

## 🎯 How to Play

1. **Guess the Word**: Try to guess the 5-letter Afrikaans word in 6 attempts
2. **Color Feedback**: 
   - 🟩 **Green**: Correct letter in the correct position
   - 🟨 **Yellow**: Correct letter in the wrong position
   - ⬜ **Grey**: Letter not in the word
3. **Use the Keyboard**: Click on-screen keys or use your physical keyboard
4. **Daily Challenge**: A new word is available every day at midnight

## 🏗️ Architecture

### Core Components

- **`App.tsx`**: Main game component with state management and game logic
- **`Letter.tsx`**: Individual tile component with 3D flip animations
- **`Key.tsx`**: Keyboard key component with pulse animations and state tracking
- **`Board.tsx`**: Game board layout and tile management

### Game Systems

- **`gameStateManager.ts`**: Handles game state persistence and localStorage operations
- **`dailyWordSelector.ts`**: Manages daily word selection and date-based logic
- **`statisticsManager.ts`**: Tracks game statistics and performance metrics
- **`wordBank.ts`**: Word validation and bank management with fallback systems

### Internationalization

- **`strings.ts`**: Primary Afrikaans language strings
- **`strings.en.ts`**: English backup strings for development

## 🧪 Testing

The project includes a comprehensive test suite covering:

### Unit Tests
- **Daily Word Selection**: Date-based word selection and validation
- **Game State Management**: State persistence and localStorage operations
- **Statistics Tracking**: Win/loss ratios and streak calculations
- **Word Bank Management**: Word validation and fallback mechanisms

### Integration Tests
- **Daily Word System**: End-to-end daily word functionality
- **Game Flow**: Complete game scenarios from start to finish
- **Error Handling**: Graceful degradation and recovery

### Edge Case Tests
- **Date Boundaries**: Midnight transitions and timezone handling
- **Storage Failures**: localStorage unavailability scenarios
- **Network Issues**: Word bank loading failures and fallbacks

Run tests with:
```bash
npm test                    # Interactive test runner
npm test -- --coverage     # With coverage report
npm test -- --watchAll     # Watch mode for development
```

## 🎨 Customization

### Adding New Languages

1. **Create Language File**
   ```typescript
   // src/strings.nl.ts (Dutch example)
   export const strings = {
     gameTitle: "Woordle",
     // ... other translations
   }
   ```

2. **Update Main Strings**
   ```typescript
   // src/strings.ts
   import { strings as dutchStrings } from './strings.nl'
   export const strings = dutchStrings
   ```

### Modifying Animations

Animation settings can be adjusted in `src/App.css`:

```css
/* Tile flip animation duration */
.letter.flip {
  animation-duration: 0.6s; /* Adjust timing */
}

/* Stagger delay between tiles */
.letter:nth-child(2) { animation-delay: 0.1s; }
```

### Word Bank Configuration

Word banks are managed in `src/wordBank.ts` with multiple fallback levels:

1. **Primary**: External word bank files
2. **Secondary**: Embedded word lists
3. **Fallback**: Hardcoded essential words

## 🚀 Deployment

### GitHub Pages

The project is configured for automatic deployment to GitHub Pages:

```bash
npm run deploy
```

### Manual Deployment

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Deploy the `build/` directory** to your hosting service

### Environment Variables

- `GENERATE_SOURCEMAP=false`: Disables source maps in production
- `PUBLIC_URL`: Set the base URL for deployment

## 🛠️ Development

### Code Style

The project uses Prettier for consistent formatting:

```json
{
  "tabWidth": 2,
  "useTabs": false,
  "printWidth": 80,
  "singleQuote": false,
  "semi": false,
  "trailingComma": "es5"
}
```

### TypeScript Configuration

- **Strict Mode**: Enabled for type safety
- **Module Resolution**: Node-style resolution
- **Target**: ES2020 for modern browser support

### File Structure

```
src/
├── components/          # React components
│   ├── Letter.tsx      # Individual tile component
│   ├── Key.tsx         # Keyboard key component
│   └── Board.tsx       # Game board layout
├── hooks/              # Custom React hooks
├── gameStateManager.ts # Game state persistence
├── dailyWordSelector.ts # Daily word logic
├── statisticsManager.ts # Statistics tracking
├── wordBank.ts         # Word validation
├── strings.ts          # Internationalization
└── App.tsx            # Main application
```

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Original Wordle game by Josh Wardle
- New York Times word bank for comprehensive word lists
- React and TypeScript communities for excellent tooling
- Afrikaans language community for word validation

## 🐛 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📊 Technical Specifications

- **Framework**: React 18 with TypeScript
- **Build Tool**: Create React App
- **Testing**: Jest and React Testing Library
- **Styling**: CSS3 with animations and transitions
- **Storage**: localStorage for game state persistence
- **Deployment**: GitHub Pages with automated CI/CD

## 🗄️ Database Features

### User Management
- **Unique User IDs**: Automatically generated UUID for each player
- **Mnemonic Identifiers**: Human-readable two-word mnemonics (e.g., "CleverCat") generated from user IDs
- **Persistent User Sessions**: User data stored across browser sessions

### Game Analytics
- **Game Submission Tracking**: Every completed game is recorded with:
  - Target word
  - Number of attempts
  - All guessed words
  - Completion timestamp
- **User History**: Complete game history accessible via API
- **Statistics Integration**: Database submissions complement local statistics

### Technical Implementation
- **MariaDB Backend**: Robust database service on Upsun platform
- **Express.js API**: RESTful endpoints for user and game data (server-side only)
- **Client-Server Architecture**: Clean separation between React frontend and Node.js backend
- **Automatic Database Setup**: SQL schema deployed via Upsun hooks
- **Error Handling**: Graceful fallbacks when database is unavailable

### API Endpoints
- `POST /api/user/create` - Create new user with mnemonic
- `GET /api/user/:userId` - Retrieve user information
- `POST /api/game/submit` - Submit completed game data
- `GET /api/user/:userId/history` - Get user's game history

### Database Schema
```sql
-- Users table with mnemonic identifiers
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    mnemonic VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Game submissions with detailed attempt tracking
CREATE TABLE game_submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    word_submitted VARCHAR(10) NOT NULL,
    submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    attempts_count INT NOT NULL,
    attempt_words TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```