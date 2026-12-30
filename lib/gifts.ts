import { supabase } from "./supabaseClient";
import { isDemoMode } from "./demoMode";
import { demoGifts } from "./demoStore";

export type Gift = {
  id: string;
  created_at: string;
  gift_name: string;
  category: string | null;
  occasion: string | null;
  date_received: string | null;
  notes: string | null;
  from_friend_id: string | null;
  friends?: {
    id: string;
    name: string;
  } | null;
};

export async function listGifts(): Promise<Gift[]> {
  if (isDemoMode) return demoGifts.list();

  const { data, error } = await supabase
    .from("gifts")
    .select(`
      *,
      friends (
        id,
        name
      )
    `)
    .order("date_received", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching gifts:", error);
    throw error;
  }

  return (data as Gift[]) ?? [];
}

export async function createGift(input: {
  gift_name: string;
  category?: string;
  occasion?: string;
  date_received?: string;
  notes?: string;
  from_friend_id?: string;
}) {
  if (isDemoMode) {
    return demoGifts.create({
      gift_name: input.gift_name,
      category: input.category || null,
      occasion: input.occasion || null,
      date_received: input.date_received || null,
      notes: input.notes || null,
      from_friend_id: input.from_friend_id || null,
    });
  }

  const { data, error } = await supabase
    .from("gifts")
    .insert([
      {
        gift_name: input.gift_name,
        category: input.category || null,
        occasion: input.occasion || null,
        date_received: input.date_received || null,
        notes: input.notes || null,
        from_friend_id: input.from_friend_id || null,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error("Error creating gift:", error);
    throw error;
  }

  return data;
}

export async function listGiftsByFriendId(friendId: string): Promise<Gift[]> {
    if (isDemoMode) return demoGifts.listByFriend(friendId);

    const { data, error } = await supabase
      .from("gifts")
      .select(`
        *,
        friends (
          id,
          name
        )
      `)
      .eq("from_friend_id", friendId)
      .order("date_received", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });
  
    if (error) {
      console.error("Error fetching gifts by friend:", error);
      throw error;
    }
  
    return (data as Gift[]) ?? [];
  }

  export async function searchGifts(query: string): Promise<Gift[]> {
    const trimmed = query.trim();
  
    if (!trimmed) return [];
  
    if (isDemoMode) return demoGifts.search(trimmed);

    const { data, error } = await supabase
      .from("gifts")
      .select(`
        *,
        friends (
          id,
          name
        )
      `)
      .or(`gift_name.ilike.%${trimmed}%,category.ilike.%${trimmed}%,occasion.ilike.%${trimmed}%,notes.ilike.%${trimmed}%`)
      .order("date_received", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });
  
    if (error) {
      console.error("Error searching gifts:", error);
      throw error;
    }
  
    return (data as Gift[]) ?? [];
  }