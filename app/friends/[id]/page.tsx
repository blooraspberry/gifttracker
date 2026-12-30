"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getFriendById, updateFriend, Friend } from "../../../lib/friends";
import { listGiftsByFriendId, Gift } from "../../../lib/gifts";
import { createGiftIdea, listGiftIdeasByFriendId, GiftIdea, updateGiftIdea } from "../../../lib/giftIdeas";
import { isDemoMode } from "../../../lib/demoMode";
import { demoSummary } from "../../../lib/demoStore";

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
  const [datePurchased, setDatePurchased] = useState("");
  const [dateGifted, setDateGifted] = useState("");
  const [pricePaid, setPricePaid] = useState("");
  const [aiSummary, setAiSummary] = useState<{
    summary: string;
    giftStrategy: string[];
    avoid: string[];
  } | null>(null);
  
  const [generatingSummary, setGeneratingSummary] = useState(false);


  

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
        date_purchased: datePurchased || undefined,
        date_gifted: dateGifted || undefined,
        price_paid: pricePaid ? Number(pricePaid) : null,
      });
  
      const refreshedIdeas = await listGiftIdeasByFriendId(friendId);
      setGiftIdeas(refreshedIdeas);
  
      setIdeaTitle("");
      setIdeaLink("");
      setPriceRange("");
      setIdeaNotes("");
      setDatePurchased("");
      setDateGifted("");
      setPricePaid("");
    } catch (err) {
      console.error(err);
      setError("Failed to add gift idea.");
    } finally {
      setSavingIdea(false);
    }
  }

  async function handleGiftIdeaFieldUpdate(
    ideaId: string,
    updates: {
      status?: string;
      date_purchased?: string | null;
      date_gifted?: string | null;
      price_paid?: number | null;
    }
  ) {
    try {
      setError(null);

      await updateGiftIdea(ideaId, updates);

      if (!friendId) return;
      const refreshedIdeas = await listGiftIdeasByFriendId(friendId);
      setGiftIdeas(refreshedIdeas);
    } catch (err) {
      console.error(err);
      setError("Failed to update gift idea.");
    }
  }

  async function handleGenerateSummary() {
    if (!friend) return;

    if (isDemoMode) {
      setAiSummary(demoSummary(friend, giftIdeas));
      return;
    }
  
    try {
      setGeneratingSummary(true);
      setError(null);
  
      const res = await fetch("/api/ai/friend-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          friend,
          gifts,
          giftIdeas,
        }),
      });
  
      const data = await res.json();
  
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate summary.");
      }
  
      setAiSummary(data);
    } catch (err) {
      console.error(err);
      setError("Failed to generate AI summary.");
    } finally {
      setGeneratingSummary(false);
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

                <section className="mb-6 rounded-2xl border p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
            <div>
            <h2 className="text-xl font-semibold">AI Summary</h2>
            <p className="text-sm text-gray-600">
                {isDemoMode
                  ? "Sample output built from the profile. The full app uses a local AI model."
                  : "Generate a quick taste profile and gift strategy."}
            </p>
            </div>

            <button
            type="button"
            onClick={handleGenerateSummary}
            disabled={generatingSummary}
            className="rounded-lg bg-black px-4 py-3 text-white disabled:opacity-50"
            >
            {generatingSummary ? "Generating..." : "Generate AI Summary"}
            </button>
        </div>

        {aiSummary && (
            <div className="mt-4 space-y-4">
            <div>
                <h3 className="font-medium">Summary</h3>
                <p className="mt-1 text-sm text-gray-700">{aiSummary.summary}</p>
            </div>

            <div>
                <h3 className="font-medium">Gift Strategy</h3>
                <ul className="mt-1 list-disc pl-5 text-sm text-gray-700">
                {aiSummary.giftStrategy.map((item, idx) => (
                    <li key={idx}>{item}</li>
                ))}
                </ul>
            </div>

            <div>
                <h3 className="font-medium">Avoid</h3>
                <ul className="mt-1 list-disc pl-5 text-sm text-gray-700">
                {aiSummary.avoid.map((item, idx) => (
                    <li key={idx}>{item}</li>
                ))}
                </ul>
            </div>
            </div>
        )}
        </section>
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

            <input
            type="date"
            className="rounded-lg border p-3"
            value={datePurchased}
            onChange={(e) => setDatePurchased(e.target.value)}
            />

            <input
            type="date"
            className="rounded-lg border p-3"
            value={dateGifted}
            onChange={(e) => setDateGifted(e.target.value)}
            />

            <input
            type="number"
            step="0.01"
            className="rounded-lg border p-3"
            placeholder="Price paid"
            value={pricePaid}
            onChange={(e) => setPricePaid(e.target.value)}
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
            {giftIdeas.length === 0 ? (
  <p className="text-gray-600">No gift ideas saved yet.</p>
) : (
  <div className="grid gap-4">
    {giftIdeas.map((idea) => (
      <div key={idea.id} className="rounded-xl border p-4">
        <h3 className="text-lg font-semibold">{idea.idea_title}</h3>

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Status</label>
            <select
              className="w-full rounded-lg border p-2"
              value={idea.status}
              onChange={(e) => {
                const newStatus = e.target.value;

                handleGiftIdeaFieldUpdate(idea.id, {
                  status: newStatus,
                  date_purchased:
                    newStatus === "purchased" && !idea.date_purchased
                      ? new Date().toISOString().slice(0, 10)
                      : idea.date_purchased,
                  date_gifted:
                    newStatus === "gifted" && !idea.date_gifted
                      ? new Date().toISOString().slice(0, 10)
                      : idea.date_gifted,
                });
              }}
            >
              <option value="idea">Idea</option>
              <option value="purchased">Purchased</option>
              <option value="gifted">Gifted</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Price paid</label>
            <input
              type="number"
              step="0.01"
              className="w-full rounded-lg border p-2"
              value={idea.price_paid ?? ""}
              onChange={(e) =>
                handleGiftIdeaFieldUpdate(idea.id, {
                  price_paid: e.target.value ? Number(e.target.value) : null,
                })
              }
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Date purchased</label>
            <input
              type="date"
              className="w-full rounded-lg border p-2"
              value={idea.date_purchased ?? ""}
              onChange={(e) =>
                handleGiftIdeaFieldUpdate(idea.id, {
                  date_purchased: e.target.value || null,
                })
              }
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Date gifted</label>
            <input
              type="date"
              className="w-full rounded-lg border p-2"
              value={idea.date_gifted ?? ""}
              onChange={(e) =>
                handleGiftIdeaFieldUpdate(idea.id, {
                  date_gifted: e.target.value || null,
                })
              }
            />
          </div>
        </div>

        <div className="mt-3 space-y-1 text-sm text-gray-700">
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
        </div>
      </div>
    ))}
  </div>
)}
          </div>
        )}
      </section>
    </main>
  );
}