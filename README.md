# 🎁 Gift Tracker

A personal gifting CRM to track friends, gift ideas, and gift history.

Built as a learning project to explore full-stack development using Next.js + Supabase.

---

## ✨ What this app does

Gift Tracker helps you answer:

> “What should I get this person, and what have we exchanged before?”

It lets you:

- Track friends and their preferences
- Save gift ideas for each person
- Manage a gift workflow: idea → purchased → gifted
- Log gifts received from friends
- Search across friends, gifts, and ideas
- Merge duplicate friend records

---

## 🧠 Core concepts

### Friends
- Name, relationship, preferences, notes

### Gift Ideas
- Things you might give them
- Status lifecycle:
  - `idea`
  - `purchased`
  - `gifted`
- Tracks:
  - purchase date
  - gifted date
  - price paid

### Gifts
- What has already been exchanged
- (Currently focused on gifts received)

---

## 🛠 Tech stack

- Frontend: Next.js (App Router) + React + TypeScript  
- Styling: Tailwind CSS  
- Backend / DB: Supabase (Postgres + API)  
- Editor: Cursor (AI-assisted development)

---

## 🚀 Getting started

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd gift-tracker
````

### 2. Install dependencies

```bash
npm install
```

### Demo mode (default)

The app runs on made-up data by default, with no database or setup. Each visitor's
changes are saved only in their own browser. Skip to step 5 to run it.

To use your own Supabase database instead, set `NEXT_PUBLIC_DEMO_MODE=false` and
follow steps 3 and 4. The app has no sign-in, so don't deploy it publicly that way
with real data.

### 3. Set up environment variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_DEMO_MODE=false
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```

You can find these in Supabase → Project Settings → API.

---

### 4. Set up database

Run the following in Supabase SQL editor:

#### Friends

```sql
create table friends (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now(),
  name text not null,
  relationship text,
  notes text,
  likes text,
  dislikes text
);
```

#### Gifts

```sql
create table gifts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now(),
  from_friend_id uuid references friends(id),
  gift_name text,
  category text,
  occasion text,
  notes text,
  date_received date
);
```

#### Gift Ideas

```sql
create table gift_ideas (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now(),
  friend_id uuid references friends(id),
  idea_title text not null,
  link text,
  price_range text,
  notes text,
  status text default 'idea',
  date_purchased date,
  date_gifted date,
  price_paid numeric(10,2)
);
```

---

### 5. Run the app

```bash
npm run dev
```

Open:

```
http://localhost:3000
```

---

## 🔍 Features

### Friend management

* Create and edit friends
* Track preferences and notes
* Detect duplicate names
* Merge duplicate records

### Gift ideas workflow

* Add ideas per friend
* Track lifecycle:

  * Idea → Purchased → Gifted
* Inline editing of:

  * status
  * price paid
  * purchase / gifted dates

### Gift tracking

* Log gifts received from friends
* Track occasion, category, and notes

### Search

* Search across:

  * friends
  * gifts
  * gift ideas

---

## 🧩 Project structure

```
app/
  friends/
  gifts/
  search/

lib/
  friends.ts
  gifts.ts
  giftIdeas.ts
  supabaseClient.ts

components/
  Navbar.tsx
```

---

## 🧠 Why I built this

This project was built to:

* Learn full-stack development with Next.js + Supabase
* Practice building real product workflows (not just CRUD)
* Explore AI-assisted coding using Cursor
* Prototype a "personal CRM for gifting"

---

## 🚧 Future improvements

* Track gifts given vs received
* Photo uploads (Supabase storage)
* Birthday reminders
* Friend preference expansion (sizes, brands, etc.)
* Dashboard + analytics
* Mobile app version

---

## 📌 Status

Work in progress — actively evolving as a learning project.
````