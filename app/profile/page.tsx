// Issue #4: Build the User Profile Page
// TODO:
//   - Read user row from Supabase by ID (passed via URL search param or stored in sessionStorage)
//   - Render face photo and space photo (via pre-signed GET URLs)
//   - Display AI-generated description and lifestyle tags as visual chips
//   - If no confirmed profile exists, redirect to /upload
//   - This page is the design reference for Browse card layout

export default function ProfilePage() {
  return (
    <main className="min-h-screen flex flex-col items-center p-8">
      <h1 className="text-2xl font-semibold mb-6">Your Profile</h1>

      {/* TODO: Replace with real profile data (Issue #4) */}
      <div className="w-full max-w-md space-y-6">
        <div className="bg-gray-100 rounded-2xl h-64 flex items-center justify-center text-gray-400">
          Face photo
        </div>
        <div className="bg-gray-100 rounded-2xl h-48 flex items-center justify-center text-gray-400">
          Space photo
        </div>
        <div className="bg-gray-50 rounded-xl p-4">
          <p className="text-gray-400 italic">AI-generated description will appear here.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {["tag 1", "tag 2"].map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 bg-gray-200 rounded-full text-sm text-gray-500"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </main>
  )
}
