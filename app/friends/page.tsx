"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createFriend, listFriends, Friend, findFriendsByExactName } from "../../lib/friends";

export default function FriendsPage() {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [notes, setNotes] = useState("");
  const [likes, setLikes] = useState("");
  const [dislikes, setDislikes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [duplicateMatches, setDuplicateMatches] = useState<Friend[]>([]);

  async function loadFriends() {
    try {
      setLoading(true);
      setError(null);
      const data = await listFriends();
      setFriends(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load friends.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFriends();
  }, []);

  async function checkDuplicateName(value: string) {
    const trimmed = value.trim();
  
    if (!trimmed) {
      setDuplicateMatches([]);
      return;
    }
  
    try {
      const matches = await findFriendsByExactName(trimmed);
      setDuplicateMatches(matches);
    } catch (err) {
      console.error(err);
    }
  }
  
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      await createFriend({
        name: name.trim(),
        relationship: relationship.trim(),
        notes: notes.trim(),
        likes: likes.trim(),
        dislikes: dislikes.trim(),
      });

      setName("");
      setRelationship("");
      setNotes("");
      setLikes("");
      setDislikes("");

      await loadFriends();
    } catch (err) {
      console.error(err);
      setError("Failed to create friend.");
    } finally {
      setSubmitting(false);
    }
  }

  

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-3xl font-bold">Friends</h1>

      <section className="mb-8 rounded-2xl border p-4 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold">Add a Friend</h2>

        <form onSubmit={handleSubmit} className="grid gap-3">

    <input
        className="rounded-lg border p-3"
        placeholder="Name"
        value={name}
        onChange={(e) => {
        const value = e.target.value
        setName(value)
        checkDuplicateName(value)
        }}
        onBlur={() => checkDuplicateName(name)}
    />

    {duplicateMatches.length > 0 && (
        <div className="rounded-lg border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-900">
        <p className="font-medium">
            A friend with this name may already exist.
        </p>

        <ul className="mt-2 space-y-1">
            {duplicateMatches.map((match) => (
            <li key={match.id}>
                {match.name}
                {match.relationship ? ` — ${match.relationship}` : ""}
            </li>
            ))}
        </ul>

        <p className="mt-2">
            You can still save this if it’s a different person.
        </p>
        </div>
    )}

    <input
        className="rounded-lg border p-3"
        placeholder="Relationship"
        value={relationship}
        onChange={(e) => setRelationship(e.target.value)}
    />

          <textarea
            className="rounded-lg border p-3"
            placeholder="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <textarea
            className="rounded-lg border p-3"
            placeholder="Likes"
            value={likes}
            onChange={(e) => setLikes(e.target.value)}
          />

          <textarea
            className="rounded-lg border p-3"
            placeholder="Dislikes"
            value={dislikes}
            onChange={(e) => setDislikes(e.target.value)}
          />

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-black px-4 py-3 text-white disabled:opacity-50"
          >
            {submitting ? "Saving..." : "Add Friend"}
          </button>
        </form>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">All Friends</h2>

        {loading && <p>Loading friends...</p>}
        {error && <p className="mb-4 text-red-600">{error}</p>}

        {!loading && friends.length === 0 && (
          <p className="text-gray-600">No friends added yet.</p>
        )}

        <div className="grid gap-4">
        {friends.map((friend) => (
            <Link
            key={friend.id}
            href={`/friends/${friend.id}`}
            className="block rounded-2xl border p-4 shadow-sm transition hover:bg-gray-50"
            >
            <h3 className="text-lg font-semibold">{friend.name}</h3>

            {friend.relationship && (
                <p className="text-sm text-gray-600">{friend.relationship}</p>
            )}

            {friend.notes && <p className="mt-2">{friend.notes}</p>}

            {friend.likes && (
                <p className="mt-2 text-sm">
                <span className="font-medium">Likes:</span> {friend.likes}
                </p>
            )}

            {friend.dislikes && (
                <p className="mt-1 text-sm">
                <span className="font-medium">Dislikes:</span> {friend.dislikes}
                </p>
            )}
            </Link>
        ))}
        </div>
      </section>
    </main>
  );
}