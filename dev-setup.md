# Development Setup

## Running in Development Mode

The application has two modes:

### 1. Frontend Only (Current)
- Run: `npm run start:dev`
- Features: Full game functionality with offline user management
- Database: Not available (graceful fallback)
- User data: Stored locally only

### 2. Full Stack (Production-like)
To test with database functionality:

1. **Install and start MariaDB locally:**
   ```bash
   # On Ubuntu/Debian
   sudo apt install mariadb-server
   sudo systemctl start mariadb
   
   # On macOS with Homebrew
   brew install mariadb
   brew services start mariadb
   ```

2. **Create database and tables:**
   ```bash
   mysql -u root -p
   CREATE DATABASE wordle;
   USE wordle;
   SOURCE sql/create_table_users.sql;
   ```

3. **Set environment variables:**
   ```bash
   export DB_HOST=localhost
   export DB_USER=root
   export DB_PASSWORD=your_password
   export DB_NAME=wordle
   ```

4. **Run the full stack:**
   ```bash
   # Terminal 1: Build and start API server
   npm run build
   npm start
   
   # Terminal 2: Start React dev server on different port
   PORT=3001 npm run start:dev
   ```

## Current Behavior

The app automatically detects if the API server is available:
- ✅ **API Available**: Full database functionality with persistent user tracking
- ⚠️ **API Unavailable**: Offline mode with local-only user management

In offline mode, you'll see a message in the console and the user mnemonic will still be generated and displayed.