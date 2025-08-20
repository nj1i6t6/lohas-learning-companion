'use client'

import { useState, useEffect } from 'react'
import Image from "next/image"
import { 
  CalendarDaysIcon, 
  UserGroupIcon, 
  AcademicCapIcon,
  MapPinIcon,
  ClockIcon,
  StarIcon,
  HeartIcon,
  PhoneIcon
} from '@heroicons/react/24/outline'
import apiClient from '../lib/api'
import { useAuth } from '../contexts/AuthContext'

type Organizer = { nickname?: string }
type FeaturedEvent = {
  id: string | number
  title: string
  description?: string
  organizer?: Organizer
  start_time: string | Date
  end_time?: string | Date
  location_address?: string
  price?: number
  participants?: number
  max_participants?: number
  rating?: number
  category?: string
}

// 分類數據（用於顯示）
const categories = [
  { name: '數位生活', icon: AcademicCapIcon, count: 24 },
  { name: '健康樂活', icon: HeartIcon, count: 18 },
  { name: '興趣探索', icon: StarIcon, count: 32 },
  { name: '心靈成長', icon: UserGroupIcon, count: 15 }
]

// 登入Modal組件
function LoginModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [step, setStep] = useState(1); // 1: 輸入手機號, 2: 輸入驗證碼
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) {
      setError('請輸入手機號碼');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await apiClient.requestOTP(phoneNumber);
      setStep(2);
      alert('驗證碼已發送！\n測試用驗證碼: 1234');
    } catch (error) {
      const msg = error instanceof Error ? error.message : '發送驗證碼失敗';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) {
      setError('請輸入驗證碼');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login(phoneNumber, otp);
      onClose();
      setStep(1);
      setPhoneNumber('');
      setOtp('');
      alert('登入成功！歡迎來到樂活學伴');
    } catch (error) {
      const msg = error instanceof Error ? error.message : '登入失敗';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const resetModal = () => {
    setStep(1);
    setPhoneNumber('');
    setOtp('');
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 relative">
        <button
          onClick={resetModal}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl"
        >
          ✕
        </button>

        <h3 className="text-title mb-6 text-center">
          {step === 1 ? '歡迎登入樂活學伴' : '請輸入驗證碼'}
        </h3>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestOTP} className="space-y-4">
            <div>
              <label className="form-label">手機號碼</label>
              <input 
                type="tel" 
                className="form-input" 
                placeholder="請輸入手機號碼"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                disabled={loading}
              />
            </div>
            <button 
              type="submit" 
              className="btn-primary w-full"
              disabled={loading}
            >
              {loading ? '發送中...' : '發送驗證碼'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="form-label">驗證碼</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="請輸入6位數驗證碼"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                disabled={loading}
                maxLength={6}
              />
              <p className="text-sm text-gray-500 mt-1">
                已發送至 {phoneNumber}
              </p>
            </div>
            <button 
              type="submit" 
              className="btn-primary w-full"
              disabled={loading}
            >
              {loading ? '登入中...' : '確認登入'}
            </button>
            <button 
              type="button" 
              onClick={() => setStep(1)}
              className="w-full text-blue-600 hover:text-blue-800"
              disabled={loading}
            >
              返回重新輸入手機號碼
            </button>
          </form>
        )}
        
        <div className="mt-6 text-center">
          <p className="text-gray-600 text-sm">
            新用戶會自動註冊帳號
          </p>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [featuredEvents, setFeaturedEvents] = useState<FeaturedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    loadFeaturedEvents();
  }, []);

  const loadFeaturedEvents = async () => {
    try {
      const response = await apiClient.getEvents({ limit: 3 });
      setFeaturedEvents(response.events || []);
    } catch (error) {
      console.error('載入活動失敗:', error);
      // 如果API失敗，使用模擬數據
  setFeaturedEvents([
        {
          id: 1,
          title: '手機攝影技巧分享',
          description: '學習如何用手機拍出美麗的照片，記錄生活美好時光',
          organizer: { nickname: '張老師' },
          start_time: '2024-08-25T14:00:00',
          end_time: '2024-08-25T16:00:00',
          location_address: '台北市文山區',
          price: 300,
          participants: 12,
          max_participants: 15,
          rating: 4.8,
          category: '數位生活'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleEventRegister = async (eventId: string | number, eventTitle: string) => {
    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }

    try {
      await apiClient.registerEvent(eventId);
      alert(`報名成功！\n活動：${eventTitle}`);
      // 重新載入活動數據
      loadFeaturedEvents();
    } catch (error) {
      const msg = error instanceof Error ? error.message : '報名失敗';
      alert(`報名失敗：${msg}`);
    }
  };

  const formatDateTime = (dateTimeString: string | Date) => {
    const date = new Date(dateTimeString);
    return date.toLocaleDateString('zh-TW') + ' ' + date.toLocaleTimeString('zh-TW', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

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
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <span className="text-gray-700">
                    歡迎，{user?.nickname || '用戶'}
                  </span>
                  <button 
                    onClick={logout}
                    className="btn-secondary"
                  >
                    登出
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => setIsLoginModalOpen(true)}
                  className="btn-primary"
                >
                  登入
                </button>
              )}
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
              <button 
                onClick={() => alert('功能開發中：探索活動\n將顯示所有可參加的活動')}
                className="btn-secondary bg-white text-blue-600 hover:bg-gray-50"
              >
                <UserGroupIcon className="w-6 h-6 mr-2" />
                探索活動
              </button>
              <button 
                onClick={() => alert('功能開發中：線上課程\n將顯示所有線上學習內容')}
                className="btn-secondary bg-white text-blue-600 hover:bg-gray-50"
              >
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
              <div 
                key={category.name} 
                className="card-hover cursor-pointer text-center"
                onClick={() => alert(`瀏覽 ${category.name} 分類\n功能開發中，敬請期待！`)}
              >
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
            <button 
              onClick={() => alert('查看全部活動\n功能開發中，將顯示完整活動列表')}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              查看全部 →
            </button>
          </div>
          
          {loading ? (
            <div className="text-center py-12">
              <div className="text-lg text-gray-600">載入活動中...</div>
            </div>
          ) : (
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
                  <p className="text-gray-600 mb-4 line-clamp-2">{event.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-gray-600">
                      <CalendarDaysIcon className="w-5 h-5 mr-2" />
                      <span>{formatDateTime(event.start_time)}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <MapPinIcon className="w-5 h-5 mr-2" />
                      <span>{event.location_address}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <UserGroupIcon className="w-5 h-5 mr-2" />
                      <span>{event.participants}/{event.max_participants} 人</span>
                    </div>
                    {event.organizer && (
                      <div className="flex items-center text-gray-600">
                        <span className="text-sm">主辦：{event.organizer.nickname}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <StarIcon className="w-5 h-5 text-yellow-400 fill-current" />
                      <span className="ml-1 text-gray-600">{event.rating}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">
                        {event.price === 0 ? '免費' : `$${event.price}`}
                      </div>
                      <button 
                        onClick={() => handleEventRegister(event.id, event.title)}
                        className="btn-primary mt-2"
                      >
                        {isAuthenticated ? '立即報名' : '登入報名'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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

      {/* 登入Modal */}
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
      />
    </div>
  )
}
