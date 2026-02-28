# 🏛 Echelon -- Mythology-Themed Event Platform

A Greek mythology-inspired digital event arena\
Built with **Next.js 14 · MongoDB · Razorpay · Google OAuth**

------------------------------------------------------------------------

## 📖 Overview

Echelon is a cinematic, mythology-driven event registration platform
designed for college events.

Instead of a traditional registration form, the user experiences:

**Storyline → Arena → Unlock Pass → Form Legion → Enter Trials**

------------------------------------------------------------------------

## 🚀 Tech Stack

  Layer        Technology
  ------------ ----------------------------------------
  Frontend     Next.js 14 (App Router)
  Backend      Next.js Route Handlers
  Database     MongoDB
  Auth         Google OAuth (NextAuth - JWT strategy)
  Payments     Razorpay
  Deployment   Vercel

------------------------------------------------------------------------

## 🧭 Application Flow

    / (Storyline Intro)
        ↓
    /landing (Hero + Overview)
    /events (Arena)
    /login (OAuth)
    /dashboard (Locked State)
        ↓ Payment
    /dashboard (Unlocked)
        ↓
    /dashboard/register/[eventId]
        ↓
    /dashboard/confirmation/[registrationId]

------------------------------------------------------------------------

## 🏗 Folder Structure

    echleon/
    ├── src/
    │   ├── app/
    │   │   ├── page.tsx                    # Storyline Intro
    │   │   ├── landing/
    │   │   ├── events/
    │   │   ├── login/
    │   │   ├── dashboard/
    │   │   ├── admin/
    │   │   └── api/
    │   │
    │   ├── components/
    │   ├── lib/
    │   │   ├── db.ts
    │   │   ├── auth.ts
    │   │   ├── razorpay.ts
    │   │   └── models/
    │   │
    │   ├── hooks/
    │   ├── types/
    │   └── utils/
    │
    ├── middleware.ts
    ├── .env.local
    └── README.md

------------------------------------------------------------------------

## 🔐 Authentication

-   Google OAuth only
-   JWT session strategy
-   No email/password system

### Session States

  State                      Description
  -------------------------- ---------------------------
  Unauthenticated            Cannot access dashboard
  Authenticated (Not Paid)   Sees locked dashboard
  Authenticated (Paid)       Can register for events
  Admin                      Access to `/admin` routes

------------------------------------------------------------------------

## 💳 Payment Model

-   Single Event Pass system
-   No per-event pricing
-   No refunds
-   Razorpay integration
-   Payment verified via HMAC SHA256 signature

------------------------------------------------------------------------

## 🧑‍🤝‍🧑 Registration Rules

-   Team-based events only
-   Minimum team size: 2
-   Maximum team size: 5
-   One team per event per leader
-   Only paid users can register

------------------------------------------------------------------------

## 🗄 Database Schema

### 🧍 User Schema

``` json
{
  "googleId":   { "type": "String", "unique": true },
  "name":       "String",
  "email":      { "type": "String", "unique": true },
  "hasPaid":    { "type": "Boolean", "default": false },
  "isAdmin":    { "type": "Boolean", "default": false },
  "passId":     "String",
  "createdAt":  { "type": "Date", "default": "Date.now" }
}
```

### 🏟 Event Schema

``` json
{
  "title":       "String",
  "description": "String",
  "rules":       ["String"],
  "venue":       "String",
  "date":        "String",
  "time":        "String",
  "teamBased":   { "type": "Boolean", "default": true },
  "minTeamSize": { "type": "Number", "default": 2 },
  "maxTeamSize": { "type": "Number", "default": 5 }
}
```

### 🛡 EventRegistration Schema

``` json
{
  "eventId":        { "type": "ObjectId", "ref": "Event" },
  "leaderId":       { "type": "ObjectId", "ref": "User" },
  "teamName":       "String",
  "members": [
    {
      "name": "String",
      "email": "String",
      "phone": "String"
    }
  ],
  "registrationId": { "type": "String", "unique": true },
  "createdAt":      { "type": "Date", "default": "Date.now" }
}
```

### 💰 Payment Schema

``` json
{
  "userId":              { "type": "ObjectId", "ref": "User" },
  "razorpay_order_id":   { "type": "String", "unique": true },
  "razorpay_payment_id": "String",
  "signature":           "String",
  "status":              { "type": "String", "enum": ["created","captured","failed"] },
  "amount":              "Number",
  "createdAt":           { "type": "Date", "default": "Date.now" }
}
```

------------------------------------------------------------------------

## 📡 API Routes

### Public

  Method   Route                     Description
  -------- ------------------------- ------------------
  GET      /api/events               Get all events
  GET      /api/events/\[eventId\]   Get single event

### Authenticated

  Method   Route                       Description
  -------- --------------------------- --------------------------
  POST     /api/payment/create-order   Create Razorpay order
  POST     /api/payment/verify         Verify payment
  POST     /api/registration           Create team registration
  GET      /api/registration/user      Get user registrations

### Admin

  Method   Route
  -------- --------------------------
  GET      /api/admin/users
  GET      /api/admin/registrations
  GET      /api/admin/export

------------------------------------------------------------------------

## 🛡 Security Architecture

-   Middleware protects:
    -   `/dashboard/*`
    -   `/api/payment/*`
    -   `/api/registration/*`
    -   `/api/admin/*`
-   Razorpay signature verification
-   JWT-based session validation
-   Zod validation for request bodies
-   Unique compound index to prevent duplicate registration

------------------------------------------------------------------------

## ⚙️ Setup Guide (For Team Members)

### 1️⃣ Clone Repository

    git clone <repo-url>
    cd echleon

### 2️⃣ Install Dependencies

    npm install

### 3️⃣ Environment Variables

Create `.env.local` in root:

    GOOGLE_CLIENT_ID=
    GOOGLE_CLIENT_SECRET=
    NEXTAUTH_SECRET=
    NEXTAUTH_URL=http://localhost:3000

    MONGODB_URI=
    MONGODB_DB=echleon

    RAZORPAY_KEY_ID=
    RAZORPAY_KEY_SECRET=

    ADMIN_EMAILS=admin@example.com

### 4️⃣ Run Development Server

    npm run dev

Visit:

http://localhost:3000

------------------------------------------------------------------------

## 🧪 Testing Checklist

-   Storyline animation loads
-   OAuth login works
-   Dashboard locked state visible
-   Razorpay test payment works
-   Payment verification updates DB
-   Team registration enforces 2--5 rule
-   Confirmation page displays correct data
-   Admin route blocked for non-admin

------------------------------------------------------------------------


