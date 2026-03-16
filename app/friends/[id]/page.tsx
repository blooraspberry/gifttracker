"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getFriendById, updateFriend, Friend } from "../../../lib/friends";
import { listGiftsByFriendId, Gift } from "../../../lib/gifts";
import { createGiftIdea, listGiftIdeasByFriendId, GiftIdea } from "../../../lib/giftIdeas";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function FriendDetailPage({ params }: PageProps) {
  const [friendId, setFriendId] = useState<string>("");
  const [friend, setFriend] = useState<Friend | null>(null);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [giftIdeas, setGiftIdeas] = useState<GiftIdea[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingIdea, setSavingIdea] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [notes, setNotes] = useState("");
  const [likes, setLikes] = useState("");
  const [dislikes, setDislikes] = useState("");

  const [ideaTitle, setIdeaTitle] = useState("");
  const [ideaLink, setIdeaLink] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [ideaNotes, setIdeaNotes] = useState("");

  useEffect(() => {
    async function resolveParamsAndLoad() {
      const resolvedParams = await params;
      setFriendId(resolvedParams.id);
    }

    resolveParamsAndLoad();
  }, [params]);

  useEffect(() => {
    if (!friendId) return;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const [friendData, giftsData, ideasData] = await Promise.all([
          getFriendById(friendId),
          listGiftsByFriendId(friendId),
          listGiftIdeasByFriendId(friendId),
        ]);

        setFriend(friendData);
        setGifts(giftsData);
        setGiftIdeas(ideasData);

        if (friendData) {
          setName(friendData.name || "");
          setRelationship(friendData.relationship || "");
          setNotes(friendData.notes || "");
          setLikes(friendData.likes || "");
          setDislikes(friendData.dislikes || "");
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load friend details.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [friendId]);

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();

    if (!friendId) return;
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    try {
      setSavingProfile(true);
      setError(null);

      const updated = await updateFriend(friendId, {
        name: name.trim(),
        relationship: relationship.trim(),
        notes: notes.trim(),
        likes: likes.trim(),
        dislikes: dislikes.trim(),
      });

      setFriend(updated);
    } catch (err) {
      console.error(err);
      setError("Failed to save friend profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleIdeaSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!friendId) return;
    if (!ideaTitle.trim()) {
      setError("Gift idea title is required.");
      return;
    }

    try {
      setSavingIdea(true);
      setError(null);

      await createGiftIdea({
        friend_id: friendId,
        idea_title: ideaTitle.trim(),
        link: ideaLink.trim(),
        price_range: priceRange.trim(),
        notes: ideaNotes.trim(),
      });

      const refreshedIdeas = await listGiftIdeasByFriendId(friendId);
      setGiftIdeas(refreshedIdeas);

      setIdeaTitle("");
      setIdeaLink("");
      setPriceRange("");
      setIdeaNotes("");
    } catch (err) {
      console.error(err);
      setError("Failed to add gift idea.");
    } finally {
      setSavingIdea(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl p-6">
        <p>Loading friend details...</p>
      </main>
    );
  }

  if (!friend) {
    return (
      <main className="mx-auto max-w-5xl p-6">
        <p className="mb-4">Friend not found.</p>
        <Link href="/friends" className="rounded-lg border px-4 py-2">
          Back to Friends
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link href="/friends" className="text-sm text-gray-600 underline">
            ← Back to Friends
          </Link>
          <h1 className="mt-2 text-3xl font-bold">{friend.name}</h1>
        </div>
      </div>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border p-4 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">Profile</h2>

          <form onSubmit={handleProfileSave} className="grid gap-3">
            <input
              className="rounded-lg border p-3"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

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
              disabled={savingProfile}
              className="rounded-lg bg-black px-4 py-3 text-white disabled:opacity-50"
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border p-4 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">Add Gift Idea</h2>

          <form onSubmit={handleIdeaSubmit} className="grid gap-3">
            <input
              className="rounded-lg border p-3"
              placeholder="Idea title"
              value={ideaTitle}
              onChange={(e) => setIdeaTitle(e.target.value)}
            />

            <input
              className="rounded-lg border p-3"
              placeholder="Link"
              value={ideaLink}
              onChange={(e) => setIdeaLink(e.target.value)}
            />

            <input
              className="rounded-lg border p-3"
              placeholder="Price range"
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
            />

            <textarea
              className="rounded-lg border p-3"
              placeholder="Notes"
              value={ideaNotes}
              onChange={(e) => setIdeaNotes(e.target.value)}
            />

            <button
              type="submit"
              disabled={savingIdea}
              className="rounded-lg bg-black px-4 py-3 text-white disabled:opacity-50"
            >
              {savingIdea ? "Saving..." : "Add Gift Idea"}
            </button>
          </form>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border p-4 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold">Gifts From {friend.name}</h2>

        {gifts.length === 0 ? (
          <p className="text-gray-600">No gifts from this friend yet.</p>
        ) : (
          <div className="grid gap-4">
            {gifts.map((gift) => (
              <div key={gift.id} className="rounded-xl border p-4">
                <h3 className="text-lg font-semibold">{gift.gift_name}</h3>
                <div className="mt-2 space-y-1 text-sm text-gray-700">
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
                      <span className="font-medium">Date received:</span> {gift.date_received}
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
        )}
      </section>

      <section className="mt-6 rounded-2xl border p-4 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold">Gift Ideas For {friend.name}</h2>

        {giftIdeas.length === 0 ? (
          <p className="text-gray-600">No gift ideas saved yet.</p>
        ) : (
          <div className="grid gap-4">
            {giftIdeas.map((idea) => (
              <div key={idea.id} className="rounded-xl border p-4">
                <h3 className="text-lg font-semibold">{idea.idea_title}</h3>
                <div className="mt-2 space-y-1 text-sm text-gray-700">
                  {idea.price_range && (
                    <p>
                      <span className="font-medium">Price range:</span> {idea.price_range}
                    </p>
                  )}
                  {idea.link && (
                    <p>
                      <span className="font-medium">Link:</span>{" "}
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
                  {idea.notes && (
                    <p>
                      <span className="font-medium">Notes:</span> {idea.notes}
                    </p>
                  )}
                  <p>
                    <span className="font-medium">Status:</span> {idea.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}