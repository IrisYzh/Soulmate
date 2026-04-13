// Issue #6: Build Group Matching View and Scene Recommendation
// TODO:
//   - Call group matching logic (rule-based tag overlap, see ARCHITECTURE.md §6)
//   - Display 2–4 matched users: face photo, name, key lifestyle tags
//   - Show scene recommendation: name + description + activity type
//   - Scene lookup table is defined in ARCHITECTURE.md §6
//   - Pre-seed group records for demo users so the view is never empty

export default function GroupPage() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-2xl font-semibold mb-2">Your Group Match</h1>
      <p className="text-gray-500 mb-8">People who share your vibe.</p>

      {/* TODO: Replace with real matched group (Issue #6) */}
      <section className="mb-8">
        <h2 className="text-lg font-medium mb-4">Matched Members</h2>
        <div className="flex gap-4 flex-wrap">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex flex-col items-center gap-2">
              <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center text-gray-400 text-sm">
                User {n}
              </div>
              <span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-500">
                tag
              </span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-medium mb-3">Suggested Scene</h2>
        <div className="bg-gray-50 rounded-2xl p-6">
          <p className="font-semibold text-gray-700">Scene name placeholder</p>
          <p className="text-gray-500 text-sm mt-1">
            Scene description will appear here based on shared lifestyle tags.
          </p>
        </div>
      </section>
    </main>
  )
}
