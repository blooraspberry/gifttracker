import { supabase } from "./supabaseClient";
import { isDemoMode } from "./demoMode";
import { demoFriends } from "./demoStore";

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
  if (isDemoMode) return demoFriends.list();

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
  if (isDemoMode) {
    return demoFriends.create({
      name: input.name,
      relationship: input.relationship || null,
      notes: input.notes || null,
      likes: input.likes || null,
      dislikes: input.dislikes || null,
    });
  }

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
    if (isDemoMode) return demoFriends.get(id);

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
    if (isDemoMode) return demoFriends.update(id, input);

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
  
    if (isDemoMode) {
      return demoFriends
        .list()
        .filter((friend) => friend.name.trim().toLowerCase() === normalized);
    }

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
  
    if (isDemoMode) return demoFriends.search(trimmed);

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