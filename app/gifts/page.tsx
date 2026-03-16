"use client";

import { useEffect, useState } from "react";
import { listFriends, Friend } from "../../lib/friends";
import { createGift, Gift, listGifts } from "../../lib/gifts";

export default function GiftsPage() {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [giftName, setGiftName] = useState("");
  const [category, setCategory] = useState("");
  const [occasion, setOccasion] = useState("");
  const [dateReceived, setDateReceived] = useState("");
  const [notes, setNotes] = useState("");
  const [fromFriendId, setFromFriendId] = useState("");

  async function loadPageData() {
    try {
      setLoading(true);
      setError(null);

      const [giftData, friendData] = await Promise.all([
        listGifts(),
        listFriends(),
      ]);

      setGifts(giftData);
      setFriends(friendData);
    } catch (err) {
      console.error(err);
      setError("Failed to load gifts.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPageData();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!giftName.trim()) {
      setError("Gift name is required.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      await createGift({
        gift_name: giftName.trim(),
        category: category.trim(),
        occasion: occasion.trim(),
        date_received: dateReceived || undefined,
        notes: notes.trim(),
        from_friend_id: fromFriendId || undefined,
      });

      setGiftName("");
      setCategory("");
      setOccasion("");
      setDateReceived("");
      setNotes("");
      setFromFriendId("");

      await loadPageData();
    } catch (err) {
      console.error(err);
      setError("Failed to create gift.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-6 text-3xl font-bold">Gifts</h1>

      <section className="mb-8 rounded-2xl border p-4 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold">Add a Gift</h2>

        <form onSubmit={handleSubmit} className="grid gap-3">
          <input
            className="rounded-lg border p-3"
            placeholder="Gift name"
            value={giftName}
            onChange={(e) => setGiftName(e.target.value)}
          />

          <input
            className="rounded-lg border p-3"
            placeholder="Category (beauty, home, wine, baby...)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />

          <input
            className="rounded-lg border p-3"
            placeholder="Occasion (birthday, holiday, baby shower...)"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
          />

          <input
            type="date"
            className="rounded-lg border p-3"
            value={dateReceived}
            onChange={(e) => setDateReceived(e.target.value)}
          />

          <select
            className="rounded-lg border p-3"
            value={fromFriendId}
            onChange={(e) => setFromFriendId(e.target.value)}
          >
            <option value="">Who gave this gift?</option>
            {friends.map((friend) => (
              <option key={friend.id} value={friend.id}>
                {friend.name}
              </option>
            ))}
          </select>

          <textarea
            className="rounded-lg border p-3"
            placeholder="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-black px-4 py-3 text-white disabled:opacity-50"
          >
            {submitting ? "Saving..." : "Add Gift"}
          </button>
        </form>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">All Gifts</h2>

        {loading && <p>Loading gifts...</p>}
        {error && <p className="mb-4 text-red-600">{error}</p>}

        {!loading && gifts.length === 0 && (
          <p className="text-gray-600">No gifts added yet.</p>
        )}

        <div className="grid gap-4">
          {gifts.map((gift) => (
            <div key={gift.id} className="rounded-2xl border p-4 shadow-sm">
              <h3 className="text-lg font-semibold">{gift.gift_name}</h3>

              <div className="mt-2 space-y-1 text-sm text-gray-700">
                {gift.friends?.name && (
                  <p>
                    <span className="font-medium">From:</span> {gift.friends.name}
                  </p>
                )}
                {gift.occasion && (
                  <p>
                    <span className="font-medium">Occasion:</span> {gift.occasion}
                  </p>
                )}
                {gift.category && (
                  <p>
                    <span className="font-medium">Category:</span> {gift.category}
                  </p>
                )}
                {gift.date_received && (
                  <p>
                    <span className="font-medium">Date received:</span>{" "}
                    {gift.date_received}
                  </p>
                )}
                {gift.notes && (
                  <p>
                    <span className="font-medium">Notes:</span> {gift.notes}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}