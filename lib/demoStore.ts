import type { Friend } from "./friends";
import type { Gift } from "./gifts";
import type { GiftIdea } from "./giftIdeas";

// Fake data for the public demo. Each visitor's edits stay in their own browser.

type DemoData = { friends: Friend[]; gifts: Gift[]; giftIdeas: GiftIdea[] };

const STORAGE_KEY = "gift-tracker-demo-v1";

function seedData(): DemoData {
  const friend = (
    id: string,
    day: string,
    name: string,
    relationship: string,
    notes: string,
    likes: string,
    dislikes: string
  ): Friend => ({
    id,
    created_at: `2026-01-${day}T12:00:00.000Z`,
    name,
    relationship,
    notes,
    likes,
    dislikes,
  });

  const idea = (
    id: string,
    friend_id: string,
    idea_title: string,
    price_range: string,
    notes: string,
    status = "idea",
    date_purchased: string | null = null,
    date_gifted: string | null = null,
    price_paid: number | null = null
  ): GiftIdea => ({
    id,
    created_at: "2026-01-10T12:00:00.000Z",
    friend_id,
    idea_title,
    link: `https://example.com/${id}`,
    price_range,
    notes,
    status,
    date_purchased,
    date_gifted,
    price_paid,
  });

  const gift = (
    id: string,
    from_friend_id: string,
    gift_name: string,
    category: string,
    occasion: string,
    date_received: string,
    notes: string
  ): Gift => ({
    id,
    created_at: `${date_received}T12:00:00.000Z`,
    gift_name,
    category,
    occasion,
    date_received,
    notes,
    from_friend_id,
  });

  return {
    friends: [
      friend("alex", "05", "Alex Rivera", "Best Friend", "Birthday is in March. Loves board game nights.", "Hiking gear, coffee, sci-fi books", "Anything too sweet"),
      friend("jamie", "04", "Jamie Chen", "Sister", "Always down for a spa day.", "Skincare, candles, cozy sweaters", "Clutter, strong perfume"),
      friend("morgan", "03", "Morgan Lee", "College Friend", "Recently got into cycling.", "Cycling gear, craft beer, vinyl records", "Gift cards"),
      friend("sam", "02", "Sam Patel", "Coworker", "Team lead, big plant collector.", "House plants, tea, notebooks", "Anything work-related as a gift"),
      friend("taylor", "01", "Taylor Kim", "Cousin", "Just moved into a new apartment.", "Home decor, kitchen gadgets, cookbooks", "Novelty items"),
    ],
    giftIdeas: [
      idea("backpack", "alex", "Trail running backpack", "$50-80", "Mentioned wanting one on our last hike"),
      idea("wingspan", "alex", "Board game: Wingspan", "$40-60", "For the next game night", "purchased", "2026-02-15", null, 55),
      idea("candles", "jamie", "Scented candle set", "$20-35", "Lavender was a hit last time", "gifted", "2026-01-10", "2026-01-20", 28),
      idea("gloves", "morgan", "Cycling gloves", "$25-40", "Match the new bike color"),
      idea("pot", "sam", "Ceramic plant pot", "$15-25", "For the office desk"),
      idea("skillet", "taylor", "Cast iron skillet", "$30-50", "Housewarming gift idea", "purchased", "2026-03-01", null, 42),
    ],
    gifts: [
      gift("scarf", "jamie", "Hand-knitted scarf", "Clothing", "Birthday", "2025-12-05", "So soft"),
      gift("coffee", "morgan", "Coffee subscription (3 months)", "Food & Drink", "Christmas", "2025-12-25", "Morgan knows me well"),
      gift("succulents", "sam", "Succulent trio", "Home", "Just because", "2026-02-01", "A thank-you for helping with a project"),
    ],
  };
}

let cache: DemoData | null = null;

function load(): DemoData {
  if (cache) return cache;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) cache = JSON.parse(saved) as DemoData;
  } catch {
    // Storage blocked or corrupted: use the seed data.
  }
  cache ??= seedData();
  return cache;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Storage blocked: edits last until the page is reloaded.
  }
}

export function resetDemo() {
  cache = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing was stored.
  }
}

function newRow() {
  return {
    id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    created_at: new Date().toISOString(),
  };
}

function matches(query: string, ...fields: (string | null)[]) {
  const q = query.trim().toLowerCase();
  return q !== "" && fields.some((f) => f?.toLowerCase().includes(q));
}

function newestFirst<T extends { created_at: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

function applyUpdate<T extends { id: string }>(
  rows: T[],
  id: string,
  input: Partial<T>
): T {
  const row = rows.find((r) => r.id === id);
  if (!row) throw new Error("Not found");
  // Leave out undefined values so a partial edit keeps the other fields.
  const changes = Object.fromEntries(
    Object.entries(input).filter(([, value]) => value !== undefined)
  );
  Object.assign(row, changes);
  save();
  return { ...row };
}

export const demoFriends = {
  list: () => newestFirst(load().friends),
  get: (id: string) => load().friends.find((f) => f.id === id) ?? null,
  search: (query: string) =>
    newestFirst(
      load().friends.filter((f) =>
        matches(query, f.name, f.relationship, f.notes, f.likes, f.dislikes)
      )
    ),
  create(input: Omit<Friend, "id" | "created_at">): Friend {
    const row = { ...newRow(), ...input };
    load().friends.push(row);
    save();
    return row;
  },
  update: (id: string, input: Partial<Friend>) =>
    applyUpdate(load().friends, id, input),
};

export const demoGiftIdeas = {
  listByFriend: (friendId: string) =>
    newestFirst(load().giftIdeas.filter((i) => i.friend_id === friendId)),
  search: (query: string) =>
    newestFirst(
      load().giftIdeas.filter((i) =>
        matches(query, i.idea_title, i.price_range, i.notes, i.status)
      )
    ),
  create(input: Omit<GiftIdea, "id" | "created_at">): GiftIdea {
    const row = { ...newRow(), ...input };
    load().giftIdeas.push(row);
    save();
    return row;
  },
  update: (id: string, input: Partial<GiftIdea>) =>
    applyUpdate(load().giftIdeas, id, input),
};

function presentGifts(rows: Gift[]): Gift[] {
  return newestFirst(rows)
    .sort((a, b) => (b.date_received ?? "").localeCompare(a.date_received ?? ""))
    .map((gift) => {
      const friend = load().friends.find((f) => f.id === gift.from_friend_id);
      return {
        ...gift,
        friends: friend ? { id: friend.id, name: friend.name } : null,
      };
    });
}

export const demoGifts = {
  list: () => presentGifts(load().gifts),
  listByFriend: (friendId: string) =>
    presentGifts(load().gifts.filter((g) => g.from_friend_id === friendId)),
  search: (query: string) =>
    presentGifts(
      load().gifts.filter((g) =>
        matches(query, g.gift_name, g.category, g.occasion, g.notes)
      )
    ),
  create(input: Omit<Gift, "id" | "created_at" | "friends">): Gift {
    const row = { ...newRow(), ...input };
    load().gifts.push(row);
    save();
    return row;
  },
};

// Built from the profile fields; no AI model is called in the demo.
export function demoSummary(friend: Friend, ideas: GiftIdea[]) {
  const split = (value: string | null) =>
    (value ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const likes = split(friend.likes);
  const open = ideas.filter((i) => i.status === "idea");

  return {
    summary: likes.length
      ? `${friend.name} is into ${likes.join(", ")}. ${friend.notes ?? ""}`.trim()
      : `There isn't much saved about ${friend.name} yet. Add some likes for better suggestions.`,
    giftStrategy: [
      ...likes.map((like) => `Look for something related to: ${like}`),
      ...open.map((i) => `Follow up on your saved idea: ${i.idea_title}`),
    ],
    avoid: split(friend.dislikes),
  };
}
