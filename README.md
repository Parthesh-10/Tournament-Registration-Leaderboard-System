# Tournament Registration & Leaderboard System Backend

A robust Node.js, Express, and MongoDB/Mongoose backend for managing players, tournaments, registration, and competition ranking leaderboards.

## Features
- **Player Management**: Create players with unique emails and country associations.
- **Tournament Management**: Setup tournaments with custom maximum player capacities.
- **Tournament Registration**: Register players to tournaments with capacity enforcement and unique indexes to prevent double registration.
- **Score Submissions**: Record or update/overwrite player scores in a tournament.
- **Leaderboards & Player Ranks**: Retrieve competition-ranked leaderboards (1224 style ranking) and individual player rankings.

---

## Setup Instructions

### 1. Install Dependencies
Run the following command at the root of the project to install all required dependencies:
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and adjust the variables:
```bash
cp .env.example .env
```
Make sure to specify your MongoDB Connection string:
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/tournament_db
```

### 3. Run the Server
- **Development Mode** (with automatic restarts using nodemon):
  ```bash
  npm run dev
  ```
- **Production Mode**:
  ```bash
  npm start
  ```

---

## API Endpoints Documentation

### Standard Response Shape
- **Success Responses**: `res.status(statusCode).json(new ApiResponse(statusCode, data, message))`
  ```json
  {
    "success": true,
    "statusCode": 200,
    "data": { ... },
    "message": "Success message"
  }
  ```
- **Error Responses**: Automatically caught and formatted by the centralized error handler:
  ```json
  {
    "success": false,
    "message": "Error description message"
  }
  ```

---

### 1. Players API

#### **Create Player**
- **Endpoint**: `POST /api/players`
- **Request Body**:
  ```json
  {
    "name": "Alex Mercer",
    "email": "alex@mercer.com",
    "country": "US"
  }
  ```
- **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "statusCode": 201,
    "data": {
      "_id": "60d21b4667d0d8992e610c85",
      "name": "Alex Mercer",
      "email": "alex@mercer.com",
      "country": "US",
      "createdAt": "2026-07-15T16:00:00.000Z",
      "updatedAt": "2026-07-15T16:00:00.000Z",
      "__v": 0
    },
    "message": "Player created successfully"
  }
  ```
- **Error: Validation Error (400 Bad Request)**:
  ```json
  {
    "success": false,
    "message": "Please fill a valid email address"
  }
  ```
- **Error: Duplicate Email (409 Conflict)**:
  ```json
  {
    "success": false,
    "message": "Email already exists"
  }
  ```

---

### 2. Tournaments API

#### **Create Tournament**
- **Endpoint**: `POST /api/tournaments`
- **Request Body**:
  ```json
  {
    "name": "Pro League Championship",
    "maxPlayers": 100
  }
  ```
- **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "statusCode": 201,
    "data": {
      "name": "Pro League Championship",
      "maxPlayers": 100,
      "_id": "60d21b4667d0d8992e610c88",
      "createdAt": "2026-07-15T16:00:05.000Z",
      "__v": 0
    },
    "message": "Tournament created successfully"
  }
  ```

---

### 3. Registration API

#### **Register Player to Tournament**
- **Endpoint**: `POST /api/tournaments/:id/register`
- **Request Body**:
  ```json
  {
    "playerId": "60d21b4667d0d8992e610c85"
  }
  ```
- **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "statusCode": 201,
    "data": {
      "_id": "60d21b4667d0d8992e610c8e",
      "tournament": "60d21b4667d0d8992e610c88",
      "player": "60d21b4667d0d8992e610c85",
      "score": 0,
      "createdAt": "2026-07-15T16:05:00.000Z",
      "updatedAt": "2026-07-15T16:05:00.000Z",
      "__v": 0
    },
    "message": "Player registered to tournament successfully"
  }
  ```
- **Error: Tournament Full (400 Bad Request)**:
  ```json
  {
    "success": false,
    "message": "Tournament is full"
  }
  ```
- **Error: Duplicate Registration (409 Conflict)**:
  ```json
  {
    "success": false,
    "message": "Player is already registered for this tournament"
  }
  ```
- **Error: Tournament or Player Not Found (404 Not Found)**:
  ```json
  {
    "success": false,
    "message": "Player not found"
  }
  ```

---

### 4. Score Submission API

#### **Submit/Update Score**
- **Endpoint**: `POST /api/tournaments/:id/score`
- **Request Body**:
  ```json
  {
    "playerId": "60d21b4667d0d8992e610c85",
    "score": 150
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "data": {
      "_id": "60d21b4667d0d8992e610c8e",
      "tournament": "60d21b4667d0d8992e610c88",
      "player": "60d21b4667d0d8992e610c85",
      "score": 150,
      "createdAt": "2026-07-15T16:05:00.000Z",
      "updatedAt": "2026-07-15T16:10:00.000Z",
      "__v": 0
    },
    "message": "Score submitted successfully"
  }
  ```
- **Error: Player Not Registered (403 Forbidden)**:
  ```json
  {
    "success": false,
    "message": "Player is not registered for this tournament"
  }
  ```
- **Error: Invalid Score Format (400 Bad Request)**:
  ```json
  {
    "success": false,
    "message": "Score must be a number greater than or equal to 0"
  }
  ```

---

### 5. Leaderboard API

#### **Get Tournament Leaderboard (1224 Standard Competition Ranking)**
- **Endpoint**: `GET /api/tournaments/:id/leaderboard`
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "data": [
      {
        "rank": 1,
        "player": {
          "name": "Alex Mercer",
          "country": "US"
        },
        "score": 150
      },
      {
        "rank": 2,
        "player": {
          "name": "Sarah Connor",
          "country": "CA"
        },
        "score": 120
      },
      {
        "rank": 2,
        "player": {
          "name": "John Doe",
          "country": "UK"
        },
        "score": 120
      },
      {
        "rank": 4,
        "player": {
          "name": "James Smith",
          "country": "AU"
        },
        "score": 90
      }
    ],
    "message": "Leaderboard fetched successfully"
  }
  ```

---

### 6. Player Rank API

#### **Get Specific Player's Rank & Score**
- **Endpoint**: `GET /api/tournaments/:id/player/:playerId`
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "data": {
      "rank": 2,
      "score": 120
    },
    "message": "Player rank fetched successfully"
  }
  ```
- **Error: Player Not Registered (404 Not Found)**:
  ```json
  {
    "success": false,
    "message": "Player not registered for this tournament"
  }
  ```
