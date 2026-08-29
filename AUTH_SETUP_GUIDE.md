# Kapéhan Authentication Setup Guide

Complete guide for setting up the authentication system with frontend and backend integration.

## 📋 Table of Contents

1. [Frontend Setup](#frontend-setup)
2. [Google OAuth Configuration](#google-oauth-configuration)
3. [Backend Implementation](#backend-implementation)
4. [Integration Steps](#integration-steps)
5. [Testing](#testing)

---

## Frontend Setup

### 1. Install Dependencies (if needed)

```bash
npm install @tanstack/react-router @tanstack/react-query
```

### 2. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your values:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
VITE_GOOGLE_CLIENT_ID=your_client_id_from_google_cloud
VITE_API_URL=http://localhost:3000
VITE_APP_ENV=development
```

### 3. Update Root Component

The `AuthProvider` should wrap your entire app. Update your root layout:

```tsx
// src/routes/__root.tsx or your main app component
import { AuthProvider } from "@/lib/auth-context";
import { ThemeProvider } from "@/components/ThemeProvider";

export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeProvider>{/* Your routes here */}</ThemeProvider>
    </AuthProvider>
  );
}
```

### 4. Frontend Files Created

```
src/
├── lib/
│   ├── auth-context.tsx        # Auth state management
│   ├── google-oauth.ts         # Google OAuth helpers
│   └── route-guards.ts         # Protected route utilities
├── routes/
│   ├── index.tsx               # Updated landing page
│   ├── login.customer.tsx       # Customer login
│   └── login.owner.tsx          # Owner login
└── .env.local.example          # Environment template
```

---

## Google OAuth Configuration

### Prerequisites

- Google Cloud Project (free tier available)
- Admin access to Google Cloud Console

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a Project" → "New Project"
3. Enter project name: "Kapéhan"
4. Click "Create"

### Step 2: Enable Google Identity Services API

1. Go to APIs & Services → Library
2. Search for "Google Identity Services API"
3. Click "Enable"

### Step 3: Create OAuth 2.0 Client ID

1. Go to APIs & Services → Credentials
2. Click "Create Credentials" → "OAuth client ID"
3. If prompted, configure OAuth consent screen first:
   - Choose "External"
   - Add:
     - App name: "Kapéhan"
     - User support email: your@email.com
     - Developer contact: your@email.com
   - Add scopes: `email`, `profile`
4. Back to Credentials, click "Create OAuth client ID"
5. Select "Web application"
6. Add Authorized JavaScript Origins:
   - `http://localhost:5173` (development)
   - `http://localhost:3000` (if your server is on 3000)
   - `https://yourdomain.com` (production)
7. Add Authorized Redirect URIs:
   - `http://localhost:5173/login/customer`
   - `http://localhost:5173/login/owner`
   - `https://yourdomain.com/login/customer`
   - `https://yourdomain.com/login/owner`
8. Click "Create"
9. Copy your Client ID

### Step 4: Add Client ID to Frontend

Paste the Client ID in your `.env.local`:

```env
VITE_GOOGLE_CLIENT_ID=your_client_id_here
```

---

## Backend Implementation

See [BACKEND_AUTH_SETUP.md](./BACKEND_AUTH_SETUP.md) for complete backend implementation guide.

### Quick Summary

Your backend should expose these endpoints:

| Method | Endpoint             | Purpose             |
| ------ | -------------------- | ------------------- |
| POST   | `/api/auth/register` | Manual registration |
| POST   | `/api/auth/login`    | Manual login        |
| POST   | `/api/auth/google`   | Google OAuth        |
| GET    | `/api/auth/me`       | Get current user    |
| POST   | `/api/auth/logout`   | Logout (optional)   |

---

## Integration Steps

### 1. Frontend → Backend Communication

Update the API URLs in `src/lib/auth-context.tsx`:

```tsx
// Change these endpoint URLs to match your backend
const response = await fetch("/api/auth/login", {
  // ← Update this
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});
```

Or use an environment variable:

```tsx
const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
const response = await fetch(`${apiUrl}/api/auth/register`, {
  // ...
});
```

### 2. Add Auth Middleware to Protected Routes

Example protecting the `/home` route:

```tsx
// src/routes/home.tsx
import { createFileRoute } from "@tanstack/react-router";
import { protectRoute } from "@/lib/route-guards";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/home")({
  beforeLoad: async () => {
    const { user } = useAuth();
    await protectRoute(user, "customer"); // Requires customer role
  },
  component: Home,
});

function Home() {
  const { user } = useAuth();
  // User is guaranteed to be authenticated here
  return <div>Welcome {user?.name}</div>;
}
```

### 3. Protect Owner Routes

```tsx
// src/routes/owner.index.tsx
export const Route = createFileRoute("/owner/")({
  beforeLoad: async () => {
    const { user } = useAuth();
    await protectRoute(user, "owner"); // Requires owner role
  },
  component: Dashboard,
});
```

### 4. API Request Headers

When making authenticated requests to backend, include JWT token:

```tsx
const { user } = useAuth();
const token = localStorage.getItem("kapehan.token");

const response = await fetch(`${apiUrl}/api/owner/dashboard`, {
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
});
```

---

## Testing

### Frontend-Only Testing (No Backend)

The auth context stores data in localStorage, so you can test locally:

1. Start the frontend: `npm run dev`
2. Go to `http://localhost:5173`
3. Click "Register" on either login page
4. Fill in the form and submit
5. Check browser DevTools → Application → LocalStorage
6. You'll see `kapehan.user` and `kapehan.token` stored

### Full Stack Testing

1. **Start Backend:**

   ```bash
   cd backend
   npm install
   npm run dev
   ```

   Should be running on `http://localhost:3000`

2. **Start Frontend:**

   ```bash
   npm run dev
   ```

   Should be running on `http://localhost:5173`

3. **Test Customer Flow:**
   - Go to `http://localhost:5173`
   - Click "Customer App"
   - Register or login
   - Should redirect to `/home`

4. **Test Owner Flow:**
   - Go to `http://localhost:5173`
   - Click "Owner Console"
   - Register or login
   - Should redirect to `/owner`

5. **Test Google OAuth:**
   - Click "Sign in with Google" on any login page
   - Login with your Google account
   - Should create user and redirect to dashboard

### Test Cases Checklist

- [ ] Register customer with valid credentials
- [ ] Register customer with weak password (rejected)
- [ ] Register customer with existing email (rejected)
- [ ] Login customer with correct password
- [ ] Login customer with wrong password (rejected)
- [ ] Register owner with café name
- [ ] Login owner with correct credentials
- [ ] Google OAuth registration (customer)
- [ ] Google OAuth registration (owner)
- [ ] Google OAuth login (existing user)
- [ ] Token persists across page refresh
- [ ] Logout clears token
- [ ] Direct access to `/home` without login redirects to `/login/customer`
- [ ] Direct access to `/owner` without login redirects to `/login/owner`
- [ ] Customer can't access owner routes
- [ ] Owner can't access customer routes

---

## Common Issues & Solutions

### Issue: "Google Client ID not found"

**Solution:** Make sure `VITE_GOOGLE_CLIENT_ID` is in your `.env.local`:

```env
VITE_GOOGLE_CLIENT_ID=your_actual_client_id
```

And restart your dev server.

### Issue: "CORS error when calling backend"

**Solution:** Your backend needs to allow requests from localhost:

```javascript
// Express example
const cors = require("cors");
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
```

### Issue: "Token not persisting after refresh"

**Solution:** Check if localStorage is being cleared. Verify:

1. Browser isn't in private/incognito mode
2. localStorage isn't disabled
3. Third-party cookies aren't blocked

### Issue: "Google button not showing"

**Solution:**

1. Verify Google Client ID is correct
2. Check that `initializeGoogleAuth()` is called
3. Check browser console for errors
4. Clear browser cache and reload

---

## Production Deployment

### Before Going Live

1. **Set production environment variables:**

   ```env
   VITE_GOOGLE_CLIENT_ID=production_client_id
   VITE_API_URL=https://api.yourdomain.com
   VITE_APP_ENV=production
   ```

2. **Add production URLs to Google OAuth:**
   - Go to Google Cloud Console
   - Add your production domain to authorized origins
   - Add production login URLs to redirect URIs

3. **Enable HTTPS** - Required for Google OAuth

4. **Secure cookies** - Update backend to set secure flag:

   ```javascript
   res.cookie("token", token, { secure: true, httpOnly: true });
   ```

5. **Test everything** on staging environment first

---

## Next Steps

1. Implement backend endpoints (see [BACKEND_AUTH_SETUP.md](./BACKEND_AUTH_SETUP.md))
2. Set up Google OAuth credentials
3. Test full authentication flow
4. Add email verification for manual registrations
5. Add password reset functionality
6. Consider adding 2FA for owner accounts

---

## Resources

- [Google Identity Services Documentation](https://developers.google.com/identity/gsi/web)
- [JWT.io - JWT Documentation](https://jwt.io)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [TanStack Router Docs](https://tanstack.com/router/latest)

---

**Questions?** Check the inline comments in:

- `src/lib/auth-context.tsx`
- `src/lib/google-oauth.ts`
- `src/lib/route-guards.ts`
