'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { apiClient } from 'src/services/api'

interface Room {
  id: string
  name: string
  playerCount: number
  maxPlayers: number
  lessonId: string
  createdAt: string
}

export default function MultiplayerPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [roomId, setRoomId] = useState('')
  const [username, setUsername] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [availableRooms, setAvailableRooms] = useState<Room[]>([])
  const [isLoadingRooms, setIsLoadingRooms] = useState(false)
  
  const lessonId = searchParams.get('lesson') || 'lesson-1'

  // Загружаем доступные комнаты
  useEffect(() => {
    loadAvailableRooms()
  }, [lessonId])

  const loadAvailableRooms = async () => {
    setIsLoadingRooms(true)
    try {
      // Получаем список активных комнат с бекенда
      const rooms = await apiClient.getActiveRooms(lessonId) as Room[]
      setAvailableRooms(rooms)
    } catch (error) {
      console.error('Failed to load rooms:', error)
      setAvailableRooms([])
    } finally {
      setIsLoadingRooms(false)
    }
  }

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault()
    if (roomId && username) {
      router.push(`/room/${roomId}?lesson=${lessonId}&username=${username}&mode=multiplayer`)
    }
  }

  const handleJoinExistingRoom = (roomId: string) => {
    if (username) {
      router.push(`/room/${roomId}?lesson=${lessonId}&username=${username}&mode=multiplayer`)
    }
  }

  const handleCreateRoom = async () => {
    if (username) {
      try {
        const roomName = `Drawing Session ${Date.now()}`
        const room = await apiClient.createRoom(lessonId, roomName) as Room
        router.push(`/room/${room.id}?lesson=${lessonId}&username=${username}&mode=multiplayer`)
      } catch (error) {
        console.error('Failed to create room:', error)
        // Fallback to manual room creation
        const newRoomId = `room-${Date.now()}`
        router.push(`/room/${newRoomId}?lesson=${lessonId}&username=${username}&mode=multiplayer`)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
            Multiplayer Drawing
          </h1>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your username"
              required
            />
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Join Existing Room
              </h3>
              
              {/* Список доступных комнат */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Available Rooms
                </h4>
                {isLoadingRooms ? (
                  <div className="text-center py-4 text-gray-500">
                    Loading rooms...
                  </div>
                ) : availableRooms.length > 0 ? (
                  <div className="space-y-2">
                    {availableRooms.map((room) => (
                      <div
                        key={room.id}
                        className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                        onClick={() => handleJoinExistingRoom(room.id)}
                      >
                        <div>
                          <div className="font-medium text-gray-900">{room.name}</div>
                          <div className="text-sm text-gray-500">
                            {room.playerCount}/{room.maxPlayers} players
                          </div>
                        </div>
                        <div className="text-sm text-gray-400">
                          {room.playerCount < room.maxPlayers ? (
                            <span className="text-green-600">Join</span>
                          ) : (
                            <span className="text-red-600">Full</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    No rooms available
                  </div>
                )}
              </div>

              {/* Ручной ввод Room ID */}
              <div className="border-t pt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Or enter Room ID manually
                </h4>
                <form onSubmit={handleJoinRoom} className="space-y-3">
                  <div>
                    <input
                      type="text"
                      value={roomId}
                      onChange={(e) => setRoomId(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter room ID"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!roomId || !username}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-2 px-4 rounded-lg transition-colors"
                  >
                    Join Room
                  </button>
                </form>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Create New Room
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                Create a new room and invite friends to draw together
              </p>
              <button
                onClick={handleCreateRoom}
                disabled={!username}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-2 px-4 rounded-lg transition-colors"
              >
                Create Room
              </button>
            </div>
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/lessons"
              className="text-blue-600 hover:text-blue-700 text-sm"
            >
              ← Back to Lessons
            </Link>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            How Multiplayer Works
          </h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li>• Up to 4 players per room</li>
            <li>• See other players' strokes in real-time</li>
            <li>• Get AI feedback on your drawing accuracy</li>
            <li>• Collaborate on the same lesson together</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
