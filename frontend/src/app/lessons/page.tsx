'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { isLessonLocked, getLessonStatus } from 'src/utils/lessonSteps'
import { useLessons } from 'src/hooks/useApi'

interface Lesson {
  id: string
  title: string
  description: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  steps: any[]
  estimatedTime: string
}

export default function LessonsPage() {
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all')
  const { lessons, isLoading, error } = useLessons()

  const lessonsArray = Array.isArray(lessons) ? lessons : Object.values(lessons || {})
  const filteredLessons = selectedDifficulty === 'all' 
    ? lessonsArray 
    : lessonsArray.filter(lesson => lesson.difficulty === selectedDifficulty)

  useEffect(() => {
    console.log(123, lessons);
  }, [lessons])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading lessons...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Lessons</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Drawing Lessons</h1>
          <p className="text-gray-600 mb-6">Choose a lesson to start your drawing journey</p>
          
          <div className="flex gap-2 mb-8">
            <button
              onClick={() => setSelectedDifficulty('all')}
              className={`px-4 py-2 rounded-lg ${
                selectedDifficulty === 'all' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setSelectedDifficulty('beginner')}
              className={`px-4 py-2 rounded-lg ${
                selectedDifficulty === 'beginner' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Beginner
            </button>
            <button
              onClick={() => setSelectedDifficulty('intermediate')}
              className={`px-4 py-2 rounded-lg ${
                selectedDifficulty === 'intermediate' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Intermediate
            </button>
            <button
              onClick={() => setSelectedDifficulty('advanced')}
              className={`px-4 py-2 rounded-lg ${
                selectedDifficulty === 'advanced' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Advanced
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {!!filteredLessons.length && filteredLessons.map((lesson: Lesson, index: number) => {
            const isLocked = isLessonLocked(lesson.id);
            const status = getLessonStatus(lesson.id);
            
            return (
              <div 
                key={lesson.id + '_' + index} 
                className={`bg-white rounded-lg shadow-lg p-6 ${
                  isLocked ? 'opacity-60' : ''
                }`}
              >
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {lesson.title}
                    </h3>
                    {isLocked && (
                      <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded">
                        🔒 Locked
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 mb-4">{lesson.description}</p>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                    <span className={`px-2 py-1 rounded ${
                      lesson.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
                      lesson.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {lesson.difficulty}
                    </span>
                    <span>{lesson.steps?.length} steps</span>
                    <span>{lesson.estimatedTime} minutes</span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  {isLocked ? (
                    <div className="flex-1 bg-gray-300 text-gray-500 text-center py-2 px-4 rounded-lg cursor-not-allowed">
                      Complete previous lessons
                    </div>
                  ) : (
                    <>
                      <Link
                        href={`/room/${lesson.id}?lesson=${lesson.id}`}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center py-2 px-4 rounded-lg transition-colors"
                      >
                        Start Lesson
                      </Link>
                      <Link
                        href={`/multiplayer?lesson=${lesson.id}`}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white text-center py-2 px-4 rounded-lg transition-colors"
                      >
                        Multiplayer
                      </Link>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  )
}
