import Link from "next/link"

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 text-center">
      <h1 className="text-4xl font-bold tracking-tight mb-4">Soulmate AI</h1>
      <p className="text-gray-500 max-w-sm mb-10 text-lg leading-relaxed">
        Upload two photos. Let AI reveal your personality and find people who share your vibe.
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <Link
          href="/upload"
          className="px-8 py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-700 transition-colors"
        >
          Get Started →
        </Link>
        <Link
          href="/browse"
          className="px-8 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
        >
          Browse Profiles
        </Link>
      </div>
    </main>
  )
}
