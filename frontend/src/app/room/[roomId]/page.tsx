'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { Room } from 'src/components/Room'
import { useSocketStore } from 'src/stores'

export default function RoomPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const roomId = params.roomId as string
  const lessonId = searchParams.get('lesson') || 'lesson-1'
  const username = searchParams.get('username') || 'Anonymous'
  const mode = searchParams.get('mode') || 'single'
  
  const [isLoading, setIsLoading] = useState(true)
  const { connect, isConnected } = useSocketStore()

  useEffect(() => {
    if (mode === 'multiplayer') {
      const userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      connect(roomId, userId, lessonId)
    }
    setIsLoading(false)
  }, [roomId, lessonId, mode, connect])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading room...</p>
        </div>
      </div>
    )
  }

  if (mode === 'multiplayer' && !isConnected) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse rounded-full h-12 w-12 bg-red-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Connecting to room...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-[1504px] mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              {mode === 'multiplayer' ? 'Multiplayer' : 'Single Player'} Drawing
            </h1>
            <p className="text-sm text-gray-600">
              Room: {roomId} | Lesson: {lessonId} | User: {username}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => window.history.back()}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              ← Back
            </button>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Clear Canvas
            </button>
          </div>
        </div>
      </div>
      
      <div className="max-w-[1504px] mx-auto px-4">
        <Room roomId={roomId} lessonId={lessonId} />
      </div>
    </div>
  )
}
