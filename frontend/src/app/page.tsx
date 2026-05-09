import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-gray-900 mb-6">
            canvaspaint
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Learn to draw with step-by-step lessons and collaborate with others in real-time multiplayer sessions.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/lessons"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
            >
              Start Learning
            </Link>
            <Link 
              href="/multiplayer"
              className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
            >
              Join Multiplayer
            </Link>
          </div>
        </div>

        <div className="mt-20 grid md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-3">Step-by-Step Lessons</h3>
            <p className="text-gray-600">
              Learn drawing techniques with structured lessons that guide you through each step.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-3">Real-time Multiplayer</h3>
            <p className="text-gray-600">
              Draw together with up to 4 friends in collaborative sessions with live stroke sharing.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-3">AI Validation</h3>
            <p className="text-gray-600">
              Get instant feedback on your strokes with AI-powered accuracy validation.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}


