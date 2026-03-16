export default function Home() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-4 text-3xl font-bold">Gift Tracker</h1>
      <p className="mb-4 text-gray-700">
        Keep track of gifts you’ve received, notes about friends, and ideas for future gifts.
      </p>
      <div className="rounded-2xl border p-4 shadow-sm">
        <p className="text-gray-700">
          Use the navigation bar to manage friends, log gifts, and search across everything.
        </p>
      </div>
    </main>
  );
}