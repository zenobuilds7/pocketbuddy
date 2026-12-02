# PocketBuddy — 5-Minute Live Cloud Sync & Launch Guide

Your PocketBuddy app is **already fully wired** for real multi-device accounts, live Realtime sync (phone + tablet + laptop), and client-side **AES-256-GCM encryption** for sensitive profile and bank-card details.

Follow these **3 simple steps** (100% free tier, no coding required) to put PocketBuddy online so people can sign up and test it in real time:

---

## Step 1: Create Your Free Supabase Database (2 minutes)

1. Go to **[supabase.com](https://supabase.com)** and click **Start your project** (free plan supports up to 50,000 monthly active users).
2. Click **New Project**, name it `pocketbuddy`, set a strong database password, choose the region closest to your users (e.g., **Frankfurt / Middle East / London**), and click **Create new project**.
3. Wait ~1 minute for setup to finish, then in the left sidebar click **SQL Editor → New query**.
4. Open [`supabase/schema.sql`](./supabase/schema.sql) from your PocketBuddy folder, copy **all** of its text, paste it into the Supabase SQL Editor, and click **Run**.
   - You should see `Success. No rows returned`.
   - This creates your `pocketbuddy_vaults` table, enables strict **Row-Level Security** (`auth.uid() = user_id`), and activates **Realtime multi-device sync**.
5. *(Recommended for instant beta testing)* In Supabase sidebar, go to **Authentication → Providers → Email**:
   - Turn **OFF** *"Confirm email"* if you want beta testers to sign up and enter the app immediately without waiting for a confirmation link (you can turn it back ON anytime for public launch).

---

## Step 2: Copy Your 2 Supabase Keys (30 seconds)

In your Supabase Dashboard, go to **Project Settings (gear icon) → API** and copy:

1. **Project URL** — looks like `https://abcdefghijklm.supabase.co`
2. **Project API Keys → `anon` / `public`** — a long text string starting with `eyJ...`

*(Keep these 2 values handy — you will paste them in Step 3.)*

---

## Step 3: Publish Live on Vercel (2 minutes — Free Live Link!)

1. Unzip `pocketbuddy.zip` on your Mac and upload the `pocketbuddy` folder to a free **GitHub** repository (or run `npx vercel` from Terminal inside the `pocketbuddy` folder).
2. Go to **[vercel.com](https://vercel.com)** → **Add New → Project** → select your `pocketbuddy` repo.
3. Before clicking Deploy, expand **Environment Variables** and add these 2 variables:
   - `VITE_SUPABASE_URL` → paste your Supabase **Project URL**
   - `VITE_SUPABASE_ANON_KEY` → paste your Supabase **`anon` public key**
4. Click **Deploy**. In ~45 seconds, Vercel gives you a live HTTPS link (e.g. `https://pocketbuddy-app.vercel.app`) that works on **iPhone, Android, and desktop**!
5. *(Optional)* In Supabase → **Authentication → URL Configuration**, paste your new live Vercel URL into **Site URL** so password-reset emails link straight back to your app.

---

## Want to Test Cloud Sync Locally on Your Mac First?

1. Inside the unzipped `pocketbuddy` folder, copy `.env.example` to a new file named `.env.local`.
2. Paste your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` inside `.env.local`.
3. Open Terminal inside the `pocketbuddy` folder and run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the local link in **two different browser windows** (or Safari + Chrome), sign in with the same email, log an expense in Window 1, and watch it appear live in Window 2!

---

## How User Privacy & Encryption Works

- **Zero Bank Account Access:** PocketBuddy never asks for bank logins, online banking passwords, or full card numbers. It only parses bank SMS/alert text the user pastes locally and automatically ignores OTP codes & self-transfers.
- **Client-Side AES-256-GCM Vault:** Email, phone, age, and bank-card metadata (bank name, nickname, last-4 digits) are encrypted on the user's device using Web Crypto (`PBKDF2-SHA256` + `AES-256-GCM`) *before* being saved to Postgres (`encrypted_vault`).
- **Per-User Database Isolation:** Supabase Row-Level Security guarantees that each user can only ever access their own row (`auth.uid() = user_id`).
