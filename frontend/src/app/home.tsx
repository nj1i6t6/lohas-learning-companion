'use client'

import { useState } from 'react'
import { 
  CalendarDaysIcon, 
  UserGroupIcon, 
  AcademicCapIcon,
  MapPinIcon,
  StarIcon,
  HeartIcon,
  PhoneIcon
} from '@heroicons/react/24/outline'

// 模擬數據
const featuredEvents = [
  {
    id: 1,
    title: '手機攝影技巧分享',
    description: '學習如何用手機拍出美麗的照片，記錄生活美好時光',
    instructor: '張老師',
    date: '2024-08-25',
    time: '14:00-16:00',
    location: '台北市文山區',
    price: 300,
    participants: 12,
    maxParticipants: 15,
    rating: 4.8,
    category: '數位生活'
  },
  {
    id: 2,
    title: '太極拳晨練班',
    description: '在公園裡一起練習太極拳，強身健體，結交朋友',
    instructor: '李師傅',
    date: '2024-08-26',
    time: '07:00-08:30',
    location: '大安森林公園',
    price: 0,
    participants: 8,
    maxParticipants: 20,
    rating: 4.9,
    category: '健康樂活'
  },
  {
    id: 3,
    title: '咖啡品嚐與沖泡課程',
    description: '品嚐不同產地的咖啡，學習基本沖泡技巧',
    instructor: '陳老闆',
    date: '2024-08-27',
    time: '15:00-17:00',
    location: '信義區咖啡館',
    price: 800,
    participants: 6,
    maxParticipants: 10,
    rating: 4.7,
    category: '興趣探索'
  }
]

const categories = [
  { name: '數位生活', icon: AcademicCapIcon, count: 24 },
  { name: '健康樂活', icon: HeartIcon, count: 18 },
  { name: '興趣探索', icon: StarIcon, count: 32 },
  { name: '心靈成長', icon: UserGroupIcon, count: 15 }
]

export default function HomePage() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 導航列 */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="container-main">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">樂活學伴</h1>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#" className="nav-link">首頁</a>
              <a href="#" className="nav-link">活動探索</a>
              <a href="#" className="nav-link">線上課程</a>
              <a href="#" className="nav-link">我的社團</a>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setIsLoginModalOpen(true)}
                className="btn-primary"
              >
                登入
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 主橫幅 */}
      <section className="bg-gradient-to-r from-blue-500 to-blue-600 text-white py-20">
        <div className="container-main">
          <div className="text-center">
            <h2 className="text-display mb-6">
              歡迎來到樂活學伴
            </h2>
            <p className="text-subtitle mb-8 max-w-2xl mx-auto">
              專為熟齡朋友設計的學習與社交平台<br />
              在這裡學習新知識，結交新朋友，享受充實的第二人生
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="btn-secondary bg-white text-blue-600 hover:bg-gray-50">
                <UserGroupIcon className="w-6 h-6 mr-2" />
                探索活動
              </button>
              <button className="btn-secondary bg-white text-blue-600 hover:bg-gray-50">
                <AcademicCapIcon className="w-6 h-6 mr-2" />
                線上課程
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 分類導覽 */}
      <section className="py-16">
        <div className="container-main">
          <h3 className="text-title text-center mb-12">熱門學習分類</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((category) => (
              <div key={category.name} className="card-hover cursor-pointer text-center">
                <category.icon className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                <h4 className="text-lg font-medium mb-2">{category.name}</h4>
                <p className="text-caption">{category.count} 個活動</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 精選活動 */}
      <section className="py-16 bg-white">
        <div className="container-main">
          <div className="flex justify-between items-center mb-12">
            <h3 className="text-title">本週精選活動</h3>
            <a href="#" className="text-blue-600 hover:text-blue-800 font-medium">
              查看全部 →
            </a>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredEvents.map((event) => (
              <div key={event.id} className="card-hover">
                <div className="aspect-video bg-gray-200 rounded-lg mb-4 flex items-center justify-center">
                  <span className="text-gray-500">活動圖片</span>
                </div>
                <div className="mb-3">
                  <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                    {event.category}
                  </span>
                </div>
                <h4 className="text-xl font-semibold mb-2">{event.title}</h4>
                <p className="text-gray-600 mb-4">{event.description}</p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-gray-600">
                    <CalendarDaysIcon className="w-5 h-5 mr-2" />
                    <span>{event.date} {event.time}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <MapPinIcon className="w-5 h-5 mr-2" />
                    <span>{event.location}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <UserGroupIcon className="w-5 h-5 mr-2" />
                    <span>{event.participants}/{event.maxParticipants} 人</span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <StarIcon className="w-5 h-5 text-yellow-400" />
                    <span className="ml-1 text-gray-600">{event.rating}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">
                      {event.price === 0 ? '免費' : `$${event.price}`}
                    </div>
                    <button className="btn-primary mt-2">
                      立即報名
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 平台特色 */}
      <section className="py-16 bg-gray-50">
        <div className="container-main">
          <h3 className="text-title text-center mb-12">為什麼選擇樂活學伴？</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserGroupIcon className="w-8 h-8 text-blue-600" />
              </div>
              <h4 className="text-xl font-semibold mb-4">安全社交</h4>
              <p className="text-gray-600">
                實名認證、平安通報機制，讓您安心參與各種活動，結交志同道合的朋友
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AcademicCapIcon className="w-8 h-8 text-blue-600" />
              </div>
              <h4 className="text-xl font-semibold mb-4">優質學習</h4>
              <p className="text-gray-600">
                專為熟齡族群設計的課程內容，從數位生活到興趣探索，讓學習變得輕鬆有趣
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <HeartIcon className="w-8 h-8 text-blue-600" />
              </div>
              <h4 className="text-xl font-semibold mb-4">貼心設計</h4>
              <p className="text-gray-600">
                大字體、簡潔介面、語音輔助，每個細節都為您的舒適體驗而設計
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 頁尾 */}
      <footer className="bg-gray-800 text-white py-12">
        <div className="container-main">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h5 className="text-xl font-bold mb-4">樂活學伴</h5>
              <p className="text-gray-300">
                讓學習與社交變得更簡單、更安全、更有趣
              </p>
            </div>
            <div>
              <h6 className="font-semibold mb-4">快速連結</h6>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-white">活動探索</a></li>
                <li><a href="#" className="hover:text-white">線上課程</a></li>
                <li><a href="#" className="hover:text-white">成為團長</a></li>
                <li><a href="#" className="hover:text-white">幫助中心</a></li>
              </ul>
            </div>
            <div>
              <h6 className="font-semibold mb-4">客服支援</h6>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-center">
                  <PhoneIcon className="w-5 h-5 mr-2" />
                  <span>0800-123-456</span>
                </li>
                <li>服務時間：週一至週五 9:00-18:00</li>
              </ul>
            </div>
            <div>
              <h6 className="font-semibold mb-4">關注我們</h6>
              <p className="text-gray-300">
                加入我們的社群，獲得最新活動資訊
              </p>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-300">
            <p>&copy; 2024 樂活學伴. 版權所有.</p>
          </div>
        </div>
      </footer>

      {/* 簡易登入Modal */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-title mb-6 text-center">歡迎登入樂活學伴</h3>
            <form className="space-y-4">
              <div>
                <label className="form-label">手機號碼</label>
                <input 
                  type="tel" 
                  className="form-input" 
                  placeholder="請輸入手機號碼"
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                發送驗證碼
              </button>
            </form>
            <button 
              onClick={() => setIsLoginModalOpen(false)}
              className="mt-4 btn-outline w-full"
            >
              取消
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
