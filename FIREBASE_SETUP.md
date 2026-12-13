# RH GADGET POINT — Firebase Connection & Admin Setup Guide

This storefront runs in **Demo Preview Mode** until you connect your own Firebase project.
All Firebase integrations (Authentication, Cloud Firestore, and Firebase Storage) are already wired in `src/config/firebase.ts` and `src/services/firebaseService.ts`.

---

## Step 1: Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/) and click **Add project**.
2. Name the project `rh-gadget-point` and complete setup.

## Step 2: Register a Web App & Copy Credentials
1. In Project Overview, click the **Web (`</>`)** icon to register a web app.
2. Copy the `firebaseConfig` values.
3. Add them to your `.env` file (see `.env.example`):
   ```env
   VITE_FIREBASE_API_KEY="your-api-key"
   VITE_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
   VITE_FIREBASE_PROJECT_ID="your-project-id"
   VITE_FIREBASE_STORAGE_BUCKET="your-project.firebasestorage.app"
   VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
   VITE_FIREBASE_APP_ID="your-app-id"
   VITE_ADMIN_EMAIL="rhgadgetpoint@gmail.com"
   ```

## Step 3: Enable Firebase Authentication & Create Initial Admin Account
1. In Firebase Console, open **Build -> Authentication -> Get started**.
2. Under **Sign-in method**, enable **Email/Password**.
3. Open the **Users** tab and click **Add user**:
   - **Email:** `rhgadgetpoint@gmail.com`
   - **Password:** Enter your chosen initial admin password (never commit or store this password in source code or Firestore).
4. Once logged in to the Admin Dashboard, you can update the password anytime via **Store Settings / Password Change**, which calls Firebase `updatePassword`.

## Step 4: Enable Cloud Firestore & Deploy Rules
1. Open **Build -> Firestore Database -> Create database** (choose Production Mode and select `asia-south1` or `asia-southeast1` for fastest Bangladesh latency).
2. Open the **Rules** tab and paste the contents of `firestore.rules` from this repository.
3. Click **Publish**.

## Step 5: Enable Firebase Storage & Deploy Rules
1. Open **Build -> Storage -> Get started**.
2. Open the **Rules** tab and paste the contents of `storage.rules` from this repository.
3. Click **Publish**.

## Step 6: Seed Initial Data & Verify
1. Restart or rebuild the application (`npm run build`).
2. The Admin Login page will automatically switch from **Demo Preview Mode** to **Live Firebase Authentication**.
3. Sign in with `rhgadgetpoint@gmail.com` and publish your products, categories, banners, and WhatsApp order number.
