// Issue #5: Build the Browse Page with Profile Cards
// TODO:
//   - Query all users where is_confirmed = true from Supabase
//   - Exclude the current session user (stored in sessionStorage)
//   - Render a responsive grid of profile cards (face photo + excerpt + tags)
//   - Seed at least 5 demo accounts so the grid is never empty
//   - Handle empty state gracefully
//   - Card design should match the full profile page layout

export default function BrowsePage() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-2xl font-semibold mb-6">Browse Profiles</h1>

      {/* TODO: Replace with real profile cards fetched from Supabase (Issue #5) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5].map((n) => (
          <div
            key={n}
            className="bg-gray-100 rounded-2xl p-4 space-y-3"
          >
            <div className="bg-gray-200 rounded-xl h-48 flex items-center justify-center text-gray-400">
              Photo {n}
            </div>
            <p className="text-gray-400 text-sm">Profile description placeholder...</p>
            <div className="flex flex-wrap gap-1">
              <span className="px-2 py-0.5 bg-gray-200 rounded-full text-xs text-gray-500">
                tag
              </span>
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
