"use client";

import Link from "next/link";
import { useState } from "react";
import { searchFriends, Friend } from "../../lib/friends";
import { searchGifts, Gift } from "../../lib/gifts";
import { searchGiftIdeas, GiftIdea } from "../../lib/giftIdeas";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [friends, setFriends] = useState<Friend[]>([]);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [giftIdeas, setGiftIdeas] = useState<GiftIdea[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();

    const trimmed = query.trim();
    if (!trimmed) {
      setFriends([]);
      setGifts([]);
      setGiftIdeas([]);
      setSearched(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [friendResults, giftResults, ideaResults] = await Promise.all([
        searchFriends(trimmed),
        searchGifts(trimmed),
        searchGiftIdeas(trimmed),
      ]);

      setFriends(friendResults);
      setGifts(giftResults);
      setGiftIdeas(ideaResults);
      setSearched(true);
    } catch (err) {
      console.error(err);
      setError("Search failed.");
    } finally {
      setLoading(false);
    }
  }

  const totalResults = friends.length + gifts.length + giftIdeas.length;

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-6 text-3xl font-bold">Search</h1>

      <form onSubmit={handleSearch} className="mb-8 flex gap-3">
        <input
          className="flex-1 rounded-lg border p-3"
          placeholder="Search friends, gifts, and gift ideas..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-black px-4 py-3 text-white disabled:opacity-50"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      {searched && !loading && (
        <p className="mb-6 text-sm text-gray-600">
          Found {totalResults} result{totalResults === 1 ? "" : "s"} for "{query}".
        </p>
      )}

      {!searched && (
        <p className="text-gray-600">
          Try searching by a friend’s name, a gift, an occasion, or something they like.
        </p>
      )}

      {searched && !loading && totalResults === 0 && (
        <p className="text-gray-600">No results found.</p>
      )}

      {friends.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 text-xl font-semibold">Friends</h2>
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
                {friend.likes && (
                  <p className="mt-2 text-sm">
                    <span className="font-medium">Likes:</span> {friend.likes}
                  </p>
                )}
                {friend.notes && <p className="mt-2">{friend.notes}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {gifts.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 text-xl font-semibold">Gifts</h2>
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
      )}

      {giftIdeas.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-semibold">Gift Ideas</h2>
          <div className="grid gap-4">
            {giftIdeas.map((idea) => (
              <div key={idea.id} className="rounded-2xl border p-4 shadow-sm">
                <h3 className="text-lg font-semibold">{idea.idea_title}</h3>
                <div className="mt-2 space-y-1 text-sm text-gray-700">
                  {idea.price_range && (
                    <p>
                      <span className="font-medium">Price range:</span> {idea.price_range}
                    </p>
                  )}
                  {idea.notes && (
                    <p>
                      <span className="font-medium">Notes:</span> {idea.notes}
                    </p>
                  )}
                  {idea.status && (
                    <p>
                      <span className="font-medium">Status:</span> {idea.status}
                    </p>
                  )}
                  {idea.link && (
                    <p>
                      <a
                        href={idea.link}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 underline"
                      >
                        Open link
                      </a>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}