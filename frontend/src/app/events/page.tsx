'use client'

import { useState, useEffect } from 'react'
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  CalendarDaysIcon,
  MapPinIcon,
  UserGroupIcon,
  StarIcon,
  HeartIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline'
import apiClient from '../../lib/api'
import { useAuth } from '../../contexts/AuthContext'

// 活動類型定義
interface Event {
  id: string | number;
  title: string;
  description: string;
  organizer?: { nickname: string; reputation_score?: number };
  start_time: string;
  end_time: string;
  location_address: string;
  price: number;
  participants: number;
  max_participants: number;
  rating: number;
  category: string;
}

const categories = [
  { name: '全部', value: '' },
  { name: '數位生活', value: '數位生活' },
  { name: '健康樂活', value: '健康樂活' },
  { name: '興趣探索', value: '興趣探索' },
  { name: '心靈成長', value: '心靈成長' }
];

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const { isAuthenticated } = useAuth();

  // 分頁狀態
  const [currentPage, setCurrentPage] = useState(1);
  const [totalEvents, setTotalEvents] = useState(0);
  const eventsPerPage = 9;

  useEffect(() => {
    loadEvents();
  }, [currentPage, selectedCategory, searchTerm]);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const params: any = {
        limit: eventsPerPage,
        offset: (currentPage - 1) * eventsPerPage
      };

      if (selectedCategory) {
        params.category = selectedCategory;
      }

      if (searchTerm) {
        params.search = searchTerm;
      }

      const response = await apiClient.getEvents(params);
      setEvents(response.events || []);
      setTotalEvents(response.total || 0);
    } catch (error) {
      console.error('載入活動失敗:', error);
      // 使用模擬數據
      const mockEvents = [
        {
          id: 1,
          title: '手機攝影技巧分享',
          description: '學習如何用手機拍出美麗的照片，記錄生活美好時光。從基本構圖到進階後製，讓您的攝影技巧更上一層樓。',
          organizer: { nickname: '張老師', reputation_score: 150 },
          start_time: '2024-08-25T14:00:00',
          end_time: '2024-08-25T16:00:00',
          location_address: '台北市文山區木柵路三段220號',
          price: 300,
          participants: 12,
          max_participants: 15,
          rating: 4.8,
          category: '數位生活'
        },
        {
          id: 2,
          title: '太極拳晨練班',
          description: '在公園裡一起練習太極拳，強身健體，結交朋友。適合初學者，老師會耐心指導每個動作。',
          organizer: { nickname: '李師傅', reputation_score: 180 },
          start_time: '2024-08-26T07:00:00',
          end_time: '2024-08-26T08:30:00',
          location_address: '大安森林公園',
          price: 0,
          participants: 8,
          max_participants: 20,
          rating: 4.9,
          category: '健康樂活'
        },
        {
          id: 3,
          title: '咖啡品嚐與沖泡課程',
          description: '品嚐不同產地的咖啡，學習基本沖泡技巧。從咖啡豆的選擇到沖泡的細節，讓您在家也能享受好咖啡。',
          organizer: { nickname: '陳老闆', reputation_score: 160 },
          start_time: '2024-08-27T15:00:00',
          end_time: '2024-08-27T17:00:00',
          location_address: '信義區松高路12號',
          price: 800,
          participants: 6,
          max_participants: 10,
          rating: 4.7,
          category: '興趣探索'
        }
      ];
      setEvents(mockEvents);
      setTotalEvents(mockEvents.length);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (eventId: string | number, eventTitle: string) => {
    if (!isAuthenticated) {
      alert('請先登入才能報名活動');
      return;
    }

    try {
      await apiClient.registerEvent(eventId);
      alert(`報名成功！\n活動：${eventTitle}`);
      loadEvents(); // 重新載入活動列表
    } catch (error: any) {
      alert(`報名失敗：${error.message || '未知錯誤'}`);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    loadEvents();
  };

  const formatDateTime = (dateTimeString: string) => {
    const date = new Date(dateTimeString);
    return {
      date: date.toLocaleDateString('zh-TW'),
      time: date.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })
    };
  };

  const totalPages = Math.ceil(totalEvents / eventsPerPage);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 頁面標題 */}
      <div className="bg-white shadow-sm">
        <div className="container-main py-6">
          <h1 className="text-display">活動探索</h1>
          <p className="text-gray-600 mt-2">發現有趣的學習活動，結交志同道合的朋友</p>
        </div>
      </div>

      <div className="container-main py-8">
        {/* 搜尋和篩選區 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <form onSubmit={handleSearch} className="flex gap-4 mb-4">
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜尋活動名稱或關鍵字..."
                  className="form-input pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <button type="submit" className="btn-primary">
              搜尋
            </button>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="btn-secondary"
            >
              <FunnelIcon className="w-5 h-5 mr-2" />
              篩選
            </button>
          </form>

          {/* 篩選選項 */}
          {showFilters && (
            <div className="border-t pt-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="form-label">分類</label>
                  <select
                    className="form-input"
                    value={selectedCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    {categories.map(category => (
                      <option key={category.value} value={category.value}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 快速分類按鈕 */}
          <div className="flex flex-wrap gap-2 mt-4">
            {categories.map(category => (
              <button
                key={category.value}
                onClick={() => {
                  setSelectedCategory(category.value);
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-full text-sm ${
                  selectedCategory === category.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* 搜尋結果統計 */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-600">
            找到 {totalEvents} 個活動
            {selectedCategory && ` (分類：${selectedCategory})`}
            {searchTerm && ` (搜尋：${searchTerm})`}
          </p>
          <p className="text-gray-600">
            第 {currentPage} 頁，共 {totalPages} 頁
          </p>
        </div>

        {/* 活動列表 */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-lg text-gray-600">載入活動中...</div>
          </div>
        ) : events.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {events.map((event) => {
              const dateTime = formatDateTime(event.start_time);
              return (
                <div key={event.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  <div className="aspect-video bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-500">活動圖片</span>
                  </div>
                  <div className="p-6">
                    <div className="mb-3">
                      <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {event.category}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{event.title}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-2">{event.description}</p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-gray-600 text-sm">
                        <CalendarDaysIcon className="w-4 h-4 mr-2" />
                        <span>{dateTime.date} {dateTime.time}</span>
                      </div>
                      <div className="flex items-center text-gray-600 text-sm">
                        <MapPinIcon className="w-4 h-4 mr-2" />
                        <span className="truncate">{event.location_address}</span>
                      </div>
                      <div className="flex items-center text-gray-600 text-sm">
                        <UserGroupIcon className="w-4 h-4 mr-2" />
                        <span>{event.participants}/{event.max_participants} 人</span>
                      </div>
                      {event.organizer && (
                        <div className="flex items-center text-gray-600 text-sm">
                          <span>主辦：{event.organizer.nickname}</span>
                          {event.organizer.reputation_score && (
                            <div className="ml-2 flex items-center">
                              <StarIcon className="w-4 h-4 text-yellow-400" />
                              <span className="text-xs">{event.organizer.reputation_score}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center">
                      <div>
                        <div className="flex items-center mb-1">
                          <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="ml-1 text-sm text-gray-600">{event.rating}</span>
                        </div>
                        <div className="text-2xl font-bold text-blue-600">
                          {event.price === 0 ? '免費' : `$${event.price}`}
                        </div>
                      </div>
                      <button 
                        onClick={() => handleRegister(event.id, event.title)}
                        className="btn-primary"
                        disabled={event.participants >= event.max_participants}
                      >
                        {event.participants >= event.max_participants ? '已滿員' : '立即報名'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg mb-4">沒有找到符合條件的活動</p>
            <button 
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
                setCurrentPage(1);
                loadEvents();
              }}
              className="btn-secondary"
            >
              清除篩選條件
            </button>
          </div>
        )}

        {/* 分頁導航 */}
        {totalPages > 1 && (
          <div className="flex justify-center">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                上一頁
              </button>
              
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-2 border rounded-lg ${
                      currentPage === pageNum
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                下一頁
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
