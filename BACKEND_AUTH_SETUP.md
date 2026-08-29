# Kapéhan Backend Authentication Implementation Guide

## Overview

This document outlines how to implement the backend authentication system for Kapéhan. The frontend has been built with two separate authentication flows:

- **Customer Authentication** - For coffee lovers
- **Owner Authentication** - For café owners

Both support:

1. **Manual Registration** (Email + Password)
2. **Google OAuth** (Social login)

---

## Database Schema

### Users Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255),  -- NULL for Google OAuth users
  role ENUM('customer', 'owner') NOT NULL,
  auth_method ENUM('manual', 'google') NOT NULL,
  avatar_url VARCHAR(255),
  google_id VARCHAR(255) UNIQUE,  -- For Google OAuth users
  email_verified BOOLEAN DEFAULT FALSE,
  email_verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP  -- Soft delete
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_google_id ON users(google_id);
CREATE INDEX idx_users_role ON users(role);
```

### Owners Table (Extended user info for owners)

```sql
CREATE TABLE owners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  cafe_name VARCHAR(255) NOT NULL,
  cafe_description TEXT,
  phone_number VARCHAR(20),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  postal_code VARCHAR(20),
  country VARCHAR(100),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  website VARCHAR(255),
  instagram_handle VARCHAR(100),
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Sessions Table (Optional but recommended)

```sql
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  token VARCHAR(500) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_sessions_token (token),
  INDEX idx_sessions_user_id (user_id)
);
```

---

## API Endpoints

### 1. User Registration (Manual)

**Endpoint:** `POST /api/auth/register`

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "securePassword123!",
  "name": "John Doe",
  "role": "customer" // or "owner"
}
```

**Response (200):**

```json
{
  "user": {
    "id": "uuid-string",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "customer",
    "authMethod": "manual",
    "avatar": null,
    "createdAt": "2024-06-11T10:30:00Z"
  },
  "token": "eyJhbGc..." // JWT token
}
```

**Error Responses:**

- `400` - Invalid input (missing fields, weak password)
- `409` - Email already registered
- `500` - Server error

**Backend Implementation:**

```javascript
// Pseudocode
async function register(req, res) {
  const { email, password, name, role } = req.body;

  // Validation
  if (!email || !password || !name || !role) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  if (!["customer", "owner"].includes(role)) {
    return res.status(400).json({ error: "Invalid role" });
  }

  // Check password strength
  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  }

  // Check if email exists
  const existing = await db.users.findOne({ email });
  if (existing) {
    return res.status(409).json({ error: "Email already registered" });
  }

  // Hash password (use bcrypt or argon2)
  const passwordHash = await bcrypt.hash(password, 12);

  // Create user
  const user = await db.users.create({
    email,
    name,
    password_hash: passwordHash,
    role,
    auth_method: "manual",
  });

  // Generate JWT token
  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  // Optionally store session
  await db.sessions.create({
    user_id: user.id,
    token,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  res.status(200).json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      authMethod: "manual",
      avatar: user.avatar_url,
      createdAt: user.created_at,
    },
    token,
  });
}
```

---

### 2. User Login (Manual)

**Endpoint:** `POST /api/auth/login`

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "securePassword123!"
}
```

**Response (200):**

```json
{
  "user": {
    "id": "uuid-string",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "customer",
    "authMethod": "manual",
    "avatar": null,
    "createdAt": "2024-06-11T10:30:00Z"
  },
  "token": "eyJhbGc..."
}
```

**Error Responses:**

- `401` - Invalid credentials
- `404` - User not found
- `500` - Server error

**Backend Implementation:**

```javascript
async function login(req, res) {
  const { email, password } = req.body;

  // Find user
  const user = await db.users.findOne({ email });
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  // Verify password
  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  // Generate JWT token
  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  // Update or create session
  await db.sessions.findOneAndUpdate(
    { user_id: user.id },
    {
      token,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    { upsert: true },
  );

  res.status(200).json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      authMethod: user.auth_method,
      avatar: user.avatar_url,
      createdAt: user.created_at,
    },
    token,
  });
}
```

---

### 3. Google OAuth Login/Registration

**Endpoint:** `POST /api/auth/google`

**Request Body:**

```json
{
  "idToken": "eyJhbGc...", // Google's JWT token
  "role": "customer" // or "owner"
}
```

**Response (200):**

```json
{
  "user": {
    "id": "uuid-string",
    "email": "user@gmail.com",
    "name": "John Doe",
    "role": "customer",
    "authMethod": "google",
    "avatar": "https://...",
    "createdAt": "2024-06-11T10:30:00Z"
  },
  "token": "eyJhbGc...",
  "isNewUser": true
}
```

**Error Responses:**

- `400` - Invalid token
- `401` - Token verification failed
- `500` - Server error

**Backend Implementation:**

```javascript
// Install: npm install google-auth-library
const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

async function loginWithGoogle(req, res) {
  const { idToken, role } = req.body;

  if (!["customer", "owner"].includes(role)) {
    return res.status(400).json({ error: "Invalid role" });
  }

  try {
    // Verify the Google token
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name, picture, sub: googleId } = payload;

    if (!email || !googleId) {
      return res.status(400).json({ error: "Invalid token" });
    }

    // Check if user exists
    let user = await db.users.findOne({
      $or: [{ email }, { google_id: googleId }],
    });

    let isNewUser = false;

    if (!user) {
      // Create new user
      user = await db.users.create({
        email,
        name,
        google_id: googleId,
        avatar_url: picture,
        role,
        auth_method: "google",
        email_verified: true,
        email_verified_at: new Date(),
      });
      isNewUser = true;

      // If owner, create owner record
      if (role === "owner") {
        await db.owners.create({
          user_id: user.id,
          cafe_name: name, // They'll update this later
        });
      }
    } else {
      // Update user info
      await db.users.findByIdAndUpdate(user.id, {
        avatar_url: picture,
        email_verified: true,
        email_verified_at: new Date(),
      });
    }

    // Generate JWT token
    const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // Store session
    await db.sessions.findOneAndUpdate(
      { user_id: user.id },
      {
        token,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      { upsert: true },
    );

    res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        authMethod: "google",
        avatar: user.avatar_url,
        createdAt: user.created_at,
      },
      token,
      isNewUser,
    });
  } catch (error) {
    console.error("Google auth error:", error);
    res.status(401).json({ error: "Token verification failed" });
  }
}
```

---

### 4. Get Current User (Protected)

**Endpoint:** `GET /api/auth/me`

**Headers:**

```
Authorization: Bearer eyJhbGc...
```

**Response (200):**

```json
{
  "user": {
    "id": "uuid-string",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "customer",
    "authMethod": "manual",
    "avatar": null,
    "createdAt": "2024-06-11T10:30:00Z"
  }
}
```

**Error Responses:**

- `401` - Unauthorized (no token or invalid token)
- `404` - User not found

---

### 5. Logout (Optional but recommended)

**Endpoint:** `POST /api/auth/logout`

**Headers:**

```
Authorization: Bearer eyJhbGc...
```

**Response (200):**

```json
{
  "message": "Logged out successfully"
}
```

**Backend Implementation:**

```javascript
async function logout(req, res) {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (token) {
    // Delete session
    await db.sessions.deleteOne({ token });
  }

  res.status(200).json({ message: "Logged out successfully" });
}
```

---

## Middleware: Protect Routes

Create middleware to verify JWT tokens and protect routes:

```javascript
// authMiddleware.js
const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

function ownerOnly(req, res, next) {
  if (req.userRole !== "owner") {
    return res.status(403).json({ error: "Forbidden - Owner access required" });
  }
  next();
}

function customerOnly(req, res, next) {
  if (req.userRole !== "customer") {
    return res.status(403).json({ error: "Forbidden - Customer access required" });
  }
  next();
}

module.exports = { authMiddleware, ownerOnly, customerOnly };
```

**Usage:**

```javascript
const { authMiddleware, ownerOnly } = require("./authMiddleware");

// Protect a route
app.get("/api/owner/dashboard", authMiddleware, ownerOnly, (req, res) => {
  // Only owners can access this
});
```

---

## Environment Variables

Create a `.env` file with these variables:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/kapehan

# JWT
JWT_SECRET=your_super_secret_jwt_key_min_32_chars

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Email (for verification)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password

# Frontend
FRONTEND_URL=http://localhost:5173
```

---

## Security Best Practices

1. **Password Hashing**: Always use `bcrypt` or `argon2` (never plain text)
2. **JWT Secret**: Use a strong, random secret (min 32 characters)
3. **HTTPS Only**: Set secure cookies and use HTTPS in production
4. **Rate Limiting**: Implement rate limiting on login/register endpoints
5. **Token Expiration**: Set reasonable token expiration (7-30 days)
6. **CORS**: Configure CORS properly for your frontend domain
7. **Email Verification**: Send verification emails for manual registrations
8. **Input Validation**: Validate all inputs server-side

**Example Rate Limiting:**

```javascript
const rateLimit = require("express-rate-limit");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per IP
  message: "Too many login attempts, please try again later",
});

app.post("/api/auth/login", loginLimiter, loginHandler);
```

---

## Additional Features to Implement

1. **Email Verification** - Send verification link after registration
2. **Password Reset** - /api/auth/forgot-password endpoint
3. **Refresh Tokens** - Separate short/long-lived tokens
4. **Two-Factor Authentication** - For enhanced security
5. **Social Login** - Facebook, GitHub, Apple OAuth
6. **Account Deletion** - Allow users to delete accounts
7. **Change Email/Password** - Protected endpoints

---

## Testing the Endpoints

Using `curl` or Postman:

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "role": "customer"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# Get current user
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Questions?

This implementation guide provides the foundation. Adapt it based on your specific:

- Backend framework (Express, Django, FastAPI, etc.)
- Database (PostgreSQL, MongoDB, etc.)
- Authentication needs

Good luck! 🎉
