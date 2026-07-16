# Database Schema Reference

This project uses **MongoDB** with **Mongoose** as the ORM. Below is the detailed schema layout for the collections.

---

## 1. Player (`players` collection)

Represents a registered player in the system.

| Field | Type | Required | Unique | Details / Constraints |
| :--- | :--- | :---: | :---: | :--- |
| `_id` | ObjectId | - | Yes | Generated automatically by MongoDB. |
| `name` | String | Yes | No | Trimmed. |
| `email` | String | Yes | Yes | Trimmed, converted to lowercase. Must match regex: `/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/`. |
| `country` | String | Yes | No | Trimmed. |
| `createdAt` | Date | - | - | Auto-generated timestamp. |
| `updatedAt` | Date | - | - | Auto-generated timestamp. |

### Player Model Definition
```javascript
const playerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: [...] },
    country: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);
```

---

## 2. Tournament (`tournaments` collection)

Represents a competitive tournament.

| Field | Type | Required | Unique | Details / Constraints |
| :--- | :--- | :---: | :---: | :--- |
| `_id` | ObjectId | - | Yes | Generated automatically by MongoDB. |
| `name` | String | Yes | No | Trimmed. |
| `maxPlayers` | Number | Yes | No | Minimum value is `1`. |
| `createdAt` | Date | - | - | Defaults to `Date.now`. |

### Tournament Model Definition
```javascript
const tournamentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    maxPlayers: { type: Number, required: true, min: 1 },
    createdAt: { type: Date, default: Date.now }
  }
);
```

---

## 3. Registration (`registrations` collection)

Acts as a junction collection matching a Player to a Tournament, and records their score.

| Field | Type | Required | Unique | Details / Constraints |
| :--- | :--- | :---: | :---: | :--- |
| `_id` | ObjectId | - | Yes | Generated automatically by MongoDB. |
| `tournament` | ObjectId | Yes | No | Reference to `Tournament` collection. |
| `player` | ObjectId | Yes | No | Reference to `Player` collection. |
| `score` | Number | No | No | Defaults to `0`. Minimum value is `0`. |
| `createdAt` | Date | - | - | Auto-generated timestamp. |
| `updatedAt` | Date | - | - | Auto-generated timestamp. |

### Indexes & Validation
- **Compound Unique Index**: `{ tournament: 1, player: 1 }` (Enforced unique index: a player cannot register for the same tournament twice).

### Registration Model Definition
```javascript
const registrationSchema = new mongoose.Schema(
  {
    tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true },
    player: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', required: true },
    score: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

registrationSchema.index({ tournament: 1, player: 1 }, { unique: true });
```
