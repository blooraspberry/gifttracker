import { supabase } from "./supabaseClient";
import { isDemoMode } from "./demoMode";
import { demoGiftIdeas } from "./demoStore";

export type GiftIdea = {
  id: string;
  created_at: string;
  friend_id: string;
  idea_title: string;
  link: string | null;
  price_range: string | null;
  notes: string | null;
  status: string;
  date_purchased: string | null;
  date_gifted: string | null;
  price_paid: number | null;
};

export async function listGiftIdeasByFriendId(friendId: string): Promise<GiftIdea[]> {
  if (isDemoMode) return demoGiftIdeas.listByFriend(friendId);

  const { data, error } = await supabase
    .from("gift_ideas")
    .select("*")
    .eq("friend_id", friendId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching gift ideas:", error);
    throw error;
  }

  return data ?? [];
}

export async function createGiftIdea(input: {
  friend_id: string;
  idea_title: string;
  link?: string;
  price_range?: string;
  notes?: string;
  status?: string;
  date_purchased?: string;
  date_gifted?: string;
  price_paid?: number | null;
}) {
  if (isDemoMode) {
    return demoGiftIdeas.create({
      friend_id: input.friend_id,
      idea_title: input.idea_title,
      link: input.link || null,
      price_range: input.price_range || null,
      notes: input.notes || null,
      status: input.status || "idea",
      date_purchased: input.date_purchased || null,
      date_gifted: input.date_gifted || null,
      price_paid: input.price_paid ?? null,
    });
  }

  const { data, error } = await supabase
    .from("gift_ideas")
    .insert([
      {
        friend_id: input.friend_id,
        idea_title: input.idea_title,
        link: input.link || null,
        price_range: input.price_range || null,
        notes: input.notes || null,
        status: input.status || "idea",
        date_purchased: input.date_purchased || null,
        date_gifted: input.date_gifted || null,
        price_paid: input.price_paid ?? null,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error("Error creating gift idea:", error);
    throw error;
  }

  return data;
}

export async function updateGiftIdea(
  id: string,
  input: {
    idea_title?: string;
    link?: string;
    price_range?: string;
    notes?: string;
    status?: string;
    date_purchased?: string | null;
    date_gifted?: string | null;
    price_paid?: number | null;
  }
) {
  if (isDemoMode) return demoGiftIdeas.update(id, input);

  const { data, error } = await supabase
    .from("gift_ideas")
    .update({
      idea_title: input.idea_title,
      link: input.link ?? null,
      price_range: input.price_range ?? null,
      notes: input.notes ?? null,
      status: input.status,
      date_purchased: input.date_purchased ?? null,
      date_gifted: input.date_gifted ?? null,
      price_paid: input.price_paid ?? null,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating gift idea:", error);
    throw error;
  }

  return data;
}

export async function searchGiftIdeas(query: string): Promise<GiftIdea[]> {
  const trimmed = query.trim();

  if (!trimmed) return [];

  if (isDemoMode) return demoGiftIdeas.search(trimmed);

  const { data, error } = await supabase
    .from("gift_ideas")
    .select("*")
    .or(
      `idea_title.ilike.%${trimmed}%,price_range.ilike.%${trimmed}%,notes.ilike.%${trimmed}%,status.ilike.%${trimmed}%`
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error searching gift ideas:", error);
    throw error;
  }

  return data ?? [];
}