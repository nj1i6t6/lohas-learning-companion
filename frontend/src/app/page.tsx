'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  HeartIcon,
  CalendarDaysIcon,
  UserGroupIcon,
  ShieldCheckIcon,
  MapPinIcon,
  ClockIcon,
  CurrencyDollarIcon,
  StarIcon,
  PhoneIcon,
  EnvelopeIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import apiClient from '../lib/api'
import { useAuth } from '../contexts/AuthContext'

// 簡化的活動型別（符合首頁使用欄位）
type Organizer = { nickname?: string }
type EventItem = {
  id: string | number
  title: string
  description?: string
  organizer?: Organizer
  start_time: string | Date
  end_time?: string | Date
  location_address?: string
  price?: number
  status?: 'approved' | 'pending_approval' | 'rejected' | 'closed' | string
}

export default function HomePage() {
  const { user, viewMode } = useAuth()
  const [featuredEvents, setFeaturedEvents] = useState<EventItem[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadFeaturedEvents()
  }, [])

  const loadFeaturedEvents = async () => {
    setLoading(true)
    try {
      const response = await apiClient.getEvents({ limit: 6 })
      setFeaturedEvents(response.events || [])
    } catch (error) {
      console.error('載入精選活動失敗:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string | Date) => {
    const date = new Date(dateString)
    return {
      month: date.getMonth() + 1,
      day: date.getDate(),
      time: date.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-red-50 to-orange-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="text-center">
            <div className="flex justify-center items-center mb-6">
              <HeartSolidIcon className="h-16 w-16 text-red-500 mr-4" />
              <h1 className="text-4xl lg:text-6xl font-bold text-gray-900">
                樂活學伴
              </h1>
            </div>
            <p className="text-xl lg:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
              專為銀髮族設計的學習與社交平台<br />
              讓每一天都充滿學習的樂趣與同伴的溫暖
            </p>
            
            {!user ? (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/auth"
                  className="inline-flex items-center px-8 py-4 border border-transparent text-lg font-medium rounded-md text-white bg-red-600 hover:bg-red-700 transition-colors duration-200"
                >
                  立即註冊
                  <ArrowRightIcon className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  href="/events"
                  className="inline-flex items-center px-8 py-4 border border-red-300 text-lg font-medium rounded-md text-red-600 bg-white hover:bg-red-50 transition-colors duration-200"
                >
                  瀏覽活動
                </Link>
              </div>
            ) : (
              <div className="bg-white rounded-lg p-6 max-w-md mx-auto border-2 border-red-100">
                <p className="text-lg text-gray-800 mb-4">
                  歡迎回來，<span className="font-semibold text-red-600">{user.display_name || user.real_name || '朋友'}</span>！
                </p>
                <div className="flex gap-4">
                  {viewMode === 'user' ? (
                    <>
                      <Link
                        href="/events"
                        className="flex-1 bg-red-600 text-white px-4 py-2 rounded-md text-center hover:bg-red-700 transition-colors"
                      >
                        參加活動
                      </Link>
                      <Link
                        href="/profile"
                        className="flex-1 border border-red-300 text-red-600 px-4 py-2 rounded-md text-center hover:bg-red-50 transition-colors"
                      >
                        個人資料
                      </Link>
                    </>
                  ) : (
                    (user.role === 'admin' || user.role === 'super_admin') && (
                      <Link
                        href="/admin"
                        className="flex-1 border border-red-300 text-red-600 px-4 py-2 rounded-md text-center hover:bg-red-50 transition-colors"
                      >
                        管理後台
                      </Link>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 平台特色 */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">為什麼選擇樂活學伴？</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              我們深度了解銀髮族的需求，提供安全、友善、專業的學習環境
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldCheckIcon className="h-8 w-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">安全可靠</h3>
              <p className="text-gray-600">
                身分認證機制、緊急聯絡人設定，確保每位長者的安全
              </p>
            </div>

            <div className="text-center p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserGroupIcon className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">專業團長</h3>
              <p className="text-gray-600">
                經過認證的團長帶領，專業知識與豐富經驗
              </p>
            </div>

            <div className="text-center p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CalendarDaysIcon className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">豐富活動</h3>
              <p className="text-gray-600">
                健康養生、藝術文化、運動休閒，多元化學習內容
              </p>
            </div>

            <div className="text-center p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <HeartIcon className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">溫暖社群</h3>
              <p className="text-gray-600">
                結交志同道合的朋友，一起享受學習的樂趣
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 精選活動 */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">精選活動</h2>
              <p className="text-lg text-gray-600">
                參加我們精心挑選的優質活動，開啟學習新體驗
              </p>
            </div>
            <Link
              href="/events"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-red-600 bg-red-100 hover:bg-red-200 transition-colors"
            >
              查看所有活動
              <ArrowRightIcon className="ml-2 h-5 w-5" />
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="spinner border-4 border-gray-200 border-t-4 border-t-red-600 rounded-full w-8 h-8 mx-auto animate-spin"></div>
              <p className="mt-4 text-gray-500">載入中...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredEvents.slice(0, 6).map((event) => {
                const dateInfo = formatDate(event.start_time)
                return (
                  <div key={event.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center mb-2">
                            <div className="bg-red-100 text-red-600 rounded-lg p-2 mr-3">
                              <span className="text-sm font-bold">{dateInfo.month}/{dateInfo.day}</span>
                            </div>
                            <div className="text-sm text-gray-500">
                              <ClockIcon className="h-4 w-4 inline mr-1" />
                              {dateInfo.time}
                            </div>
                          </div>
                          <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-2">
                            {event.title}
                          </h3>
                        </div>
                      </div>

                      <p className="text-gray-600 mb-4 line-clamp-2">
                        {event.description}
                      </p>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-gray-500">
                          <MapPinIcon className="h-4 w-4 mr-2" />
                          {event.location_address}
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <UserGroupIcon className="h-4 w-4 mr-2" />
                          {event.organizer?.nickname || '匿名主辦'}
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <CurrencyDollarIcon className="h-4 w-4 mr-2" />
                          {event.price === 0 ? '免費' : `NT$ ${event.price}`}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <StarIcon
                              key={star}
                              className="h-4 w-4 text-yellow-400 fill-current"
                            />
                          ))}
                          <span className="ml-2 text-sm text-gray-500">5.0</span>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          event.status === 'approved' ? 'bg-green-100 text-green-800' :
                          event.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {event.status === 'approved' ? '開放報名' : 
                           event.status === 'pending_approval' ? '審核中' : '已結束'}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {featuredEvents.length === 0 && !loading && (
            <div className="text-center py-12">
              <CalendarDaysIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">暫無活動</h3>
              <p className="mt-1 text-sm text-gray-500">
                敬請期待更多精彩活動
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 成功案例 */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">學員心得分享</h2>
            <p className="text-lg text-gray-600">
              聽聽我們學員的真實體驗與收穫
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4">
                  <span className="text-lg font-semibold text-red-600">王</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">王阿姨</h4>
                  <p className="text-sm text-gray-500">65歲，退休教師</p>
                </div>
              </div>
              <p className="text-gray-700">
                "參加了書法班和太極拳課程，不僅學到新技能，還認識了很多好朋友。老師們都很有耐心，讓我重新找到學習的樂趣！"
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                  <span className="text-lg font-semibold text-blue-600">李</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">李先生</h4>
                  <p className="text-sm text-gray-500">70歲，退休工程師</p>
                </div>
              </div>
              <p className="text-gray-700">
                "透過這個平台學會了使用智慧手機和電腦，現在可以和孫子視訊通話了！數位學習班真的很實用。"
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
                  <span className="text-lg font-semibold text-green-600">陳</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">陳奶奶</h4>
                  <p className="text-sm text-gray-500">68歲，家庭主婦</p>
                </div>
              </div>
              <p className="text-gray-700">
                "健康講座讓我學到很多養生知識，園藝課程讓我在家也能種植花草。生活變得更充實有意義！"
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 聯絡我們 */}
      <div className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">需要協助嗎？</h2>
            <p className="text-lg text-gray-300">
              我們的客服團隊隨時為您服務
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <PhoneIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">電話諮詢</h3>
              <p className="text-gray-300 mb-4">週一至週五 9:00-18:00</p>
              <a href="tel:0800-123-456" className="text-red-400 hover:text-red-300 font-semibold">
                0800-123-456
              </a>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <EnvelopeIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">電子郵件</h3>
              <p className="text-gray-300 mb-4">24小時內回覆</p>
              <a href="mailto:support@lohas-learning.com" className="text-blue-400 hover:text-blue-300 font-semibold">
                support@lohas-learning.com
              </a>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPinIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">服務據點</h3>
              <p className="text-gray-300 mb-4">歡迎親臨參觀</p>
              <p className="text-green-400 font-semibold">
                台北市信義區信義路五段7號
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
