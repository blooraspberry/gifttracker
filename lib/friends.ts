import { supabase } from "./supabaseClient";

export type Friend = {
  id: string;
  created_at: string;
  name: string;
  relationship: string | null;
  notes: string | null;
  likes: string | null;
  dislikes: string | null;
};

export async function listFriends(): Promise<Friend[]> {
  const { data, error } = await supabase
    .from("friends")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching friends:", error);
    throw error;
  }

  return data ?? [];
}

export async function createFriend(input: {
  name: string;
  relationship?: string;
  notes?: string;
  likes?: string;
  dislikes?: string;
}) {
  const { data, error } = await supabase
    .from("friends")
    .insert([
      {
        name: input.name,
        relationship: input.relationship || null,
        notes: input.notes || null,
        likes: input.likes || null,
        dislikes: input.dislikes || null,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error("Error creating friend:", error);
    throw error;
  }

  return data;
}

export async function getFriendById(id: string): Promise<Friend | null> {
    const { data, error } = await supabase
      .from("friends")
      .select("*")
      .eq("id", id)
      .single();
  
    if (error) {
      console.error("Error fetching friend:", error);
      throw error;
    }
  
    return data;
  }
  
  export async function updateFriend(
    id: string,
    input: {
      name?: string;
      relationship?: string;
      notes?: string;
      likes?: string;
      dislikes?: string;
    }
  ) {
    const { data, error } = await supabase
      .from("friends")
      .update({
        name: input.name,
        relationship: input.relationship ?? null,
        notes: input.notes ?? null,
        likes: input.likes ?? null,
        dislikes: input.dislikes ?? null,
      })
      .eq("id", id)
      .select()
      .single();
  
    if (error) {
      console.error("Error updating friend:", error);
      throw error;
    }
  
    return data;
  }

  export async function findFriendsByExactName(name: string): Promise<Friend[]> {
    const normalized = name.trim().toLowerCase();
  
    if (!normalized) return [];
  
    const { data, error } = await supabase
      .from("friends")
      .select("*");
  
    if (error) {
      console.error("Error checking duplicate friend names:", error);
      throw error;
    }
  
    return (data ?? []).filter(
      (friend) => friend.name.trim().toLowerCase() === normalized
    );
  }


  export async function searchFriends(query: string): Promise<Friend[]> {
    const trimmed = query.trim();
  
    if (!trimmed) return [];
  
    const { data, error } = await supabase
      .from("friends")
      .select("*")
      .or(`name.ilike.%${trimmed}%,relationship.ilike.%${trimmed}%,notes.ilike.%${trimmed}%,likes.ilike.%${trimmed}%,dislikes.ilike.%${trimmed}%`)
      .order("created_at", { ascending: false });
  
    if (error) {
      console.error("Error searching friends:", error);
      throw error;
    }
  
    return data ?? [];
  }