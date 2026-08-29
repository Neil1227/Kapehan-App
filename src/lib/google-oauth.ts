/**
 * Google OAuth Integration for Kapéhan
 * 
 * Setup Instructions:
 * 1. Go to Google Cloud Console: https://console.cloud.google.com/
 * 2. Create a new project (or select existing)
 * 3. Enable Google Identity Services API
 * 4. Create OAuth 2.0 Client ID (Application type: Web application)
 * 5. Add authorized JavaScript origins:
 *    - http://localhost:5173 (for development)
 *    - https://yourdomain.com (for production)
 * 6. Add authorized redirect URIs:
 *    - http://localhost:5173/login/customer
 *    - http://localhost:5173/login/owner
 *    - https://yourdomain.com/login/customer
 *    - https://yourdomain.com/login/owner
 * 7. Copy the Client ID and add to .env.local:
 *    VITE_GOOGLE_CLIENT_ID=your_client_id_here
 */

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

/**
 * Initialize Google OAuth
 * Call this in your root layout or app component
 */
export async function initializeGoogleAuth() {
  if (!GOOGLE_CLIENT_ID) {
    console.warn("Google Client ID not found in environment variables");
    return;
  }

  // Load Google Identity Services script
  const script = document.createElement("script");
  script.src = "https://accounts.google.com/gsi/client";
  script.async = true;
  script.defer = true;
  document.head.appendChild(script);

  // Wait for script to load
  return new Promise((resolve) => {
    script.onload = resolve;
  });
}

/**
 * Initialize Google Sign-In button on a DOM element
 * @param elementId - The ID of the element where the button should appear
 * @param onSuccess - Callback when user successfully signs in
 * @param onError - Callback when sign-in fails
 */
export function initializeGoogleSignInButton(
  elementId: string,
  onSuccess: (response: any) => void,
  onError?: () => void
) {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with ID "${elementId}" not found`);
    return;
  }

  // @ts-ignore - google object injected by script
  if (!window.google) {
    console.error("Google Identity Services not loaded yet");
    return;
  }

  // @ts-ignore
  window.google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: onSuccess,
    hosted_domain: window.location.hostname, // Restrict to your domain
  });

  // @ts-ignore
  window.google.accounts.id.renderButton(element, {
    theme: "outline",
    size: "large",
    text: "signin_with",
    width: "100%",
  });

  // @ts-ignore
  window.google.accounts.id.renderButton(element, {
    theme: "outline",
    size: "large",
  });
}

/**
 * Verify Google Token on Frontend (for testing)
 * In production, always verify token on backend
 */
export async function verifyGoogleToken(token: string) {
  try {
    const response = await fetch("https://www.googleapis.com/oauth2/v1/tokeninfo", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `access_token=${token}`,
    });

    if (!response.ok) {
      throw new Error("Token verification failed");
    }

    return await response.json();
  } catch (error) {
    console.error("Token verification error:", error);
    return null;
  }
}

/**
 * Decode Google JWT (Client-side only - for info display)
 * Always verify on backend!
 */
export function decodeGoogleJWT(token: string) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) throw new Error("Invalid JWT format");

    const decoded = JSON.parse(atob(parts[1]));
    return decoded;
  } catch (error) {
    console.error("JWT decode error:", error);
    return null;
  }
}
