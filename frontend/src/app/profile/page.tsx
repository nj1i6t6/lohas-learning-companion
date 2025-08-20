'use client'

import { useState, useEffect } from 'react'
import { 
  UserIcon,
  CalendarDaysIcon,
  UserGroupIcon,
  HeartIcon,
  CogIcon,
  PhoneIcon,
  ShieldCheckIcon,
  StarIcon
} from '@heroicons/react/24/outline'
import { useAuth } from '../../contexts/AuthContext'
import apiClient from '../../lib/api'

export default function ProfilePage() {
  const { user, isAuthenticated, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  type UserEventItem = { registration: { id: string | number; payment_status: string }; event?: { title?: string; description?: string } }
  type UserGroupItem = { membership: { group_id: string | number; role: string }; group?: { name?: string; description?: string } }
  type EmergencyContact = { id: string | number; contact_name: string; contact_phone: string; is_default?: boolean }
  const [userEvents, setUserEvents] = useState<UserEventItem[]>([]);
  const [userGroups, setUserGroups] = useState<UserGroupItem[]>([]);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(false);

  // 個人資料編輯狀態
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState<{ nickname: string; interests: string[] }>({
    nickname: '',
    interests: []
  });

  // 緊急聯絡人表單
  type ContactForm = { contact_name: string; contact_phone: string; is_default: boolean }
  const [contactForm, setContactForm] = useState<ContactForm>({
    contact_name: '',
    contact_phone: '',
    is_default: false
  });

  useEffect(() => {
    if (isAuthenticated && user) {
      setFormData({
        nickname: (user as any).nickname || '',
        interests: ((user as any).interests || []) as string[]
      });
      loadUserData();
    }
  }, [isAuthenticated, user]);

  const loadUserData = async () => {
    setLoading(true);
    try {
      // 載入用戶活動
  const eventsResponse = await apiClient.getUserEvents();
  setUserEvents((eventsResponse || []) as UserEventItem[]);

      // 載入用戶社團
  const groupsResponse = await apiClient.getUserGroups();
  setUserGroups((groupsResponse || []) as UserGroupItem[]);

      // 載入緊急聯絡人
  const contactsResponse = await apiClient.request('/users/me/emergency-contacts');
  setEmergencyContacts((contactsResponse || []) as EmergencyContact[]);
    } catch (error) {
      console.error('載入用戶數據失敗:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      await updateUser(formData);
      setEditMode(false);
      alert('個人資料更新成功！');
    } catch (error: any) {
      alert(`更新失敗：${error.message}`);
    }
  };

  const handleAddEmergencyContact = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.request('/users/me/emergency-contacts', {
        method: 'POST',
        body: contactForm
      });
      setContactForm({ contact_name: '', contact_phone: '', is_default: false });
      loadUserData();
      alert('緊急聯絡人新增成功！');
    } catch (error: any) {
      alert(`新增失敗：${error.message}`);
    }
  };

  const handleApplyForGroupLeader = async () => {
    try {
      await apiClient.request('/users/me/kyc', {
        method: 'POST',
        body: {
          document_front_url: 'mock-front.jpg',
          document_back_url: 'mock-back.jpg'
        }
      });
      alert('申請成為團長的申請已提交！\n我們會在3個工作天內審核您的申請。');
    } catch (error: any) {
      alert(`申請失敗：${error.message}`);
    }
  };

  const handleSafetyReport = async (type: string) => {
    try {
      await apiClient.reportSafety({
        type,
        message: `用戶手動觸發 ${type} 通報`
      });
      alert(`平安通報已發送！\n已通知您的緊急聯絡人。`);
    } catch (error: any) {
      alert(`通報失敗：${error.message}`);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">請先登入</h2>
          <p className="text-gray-600 mb-6">您需要登入才能查看個人中心</p>
          <button 
            onClick={() => window.location.href = '/'}
            className="btn-primary"
          >
            返回首頁
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 頁面標題 */}
      <div className="bg-white shadow-sm">
        <div className="container-main py-6">
          <h1 className="text-display">個人中心</h1>
          <p className="text-gray-600 mt-2">管理您的個人資料和活動</p>
        </div>
      </div>

      <div className="container-main py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* 側邊導航 */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserIcon className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="font-semibold text-lg">{user?.nickname}</h3>
                <p className="text-gray-600">{user?.phone_number}</p>
                <div className="flex items-center justify-center mt-2">
                  <span className="inline-block px-2 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                    {user?.role === 'group_leader' ? '認證團長' : '一般會員'}
                  </span>
                </div>
              </div>

              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full text-left px-4 py-2 rounded-lg flex items-center ${
                    activeTab === 'profile' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <UserIcon className="w-5 h-5 mr-3" />
                  個人資料
                </button>
                <button
                  onClick={() => setActiveTab('events')}
                  className={`w-full text-left px-4 py-2 rounded-lg flex items-center ${
                    activeTab === 'events' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <CalendarDaysIcon className="w-5 h-5 mr-3" />
                  我的活動
                </button>
                <button
                  onClick={() => setActiveTab('groups')}
                  className={`w-full text-left px-4 py-2 rounded-lg flex items-center ${
                    activeTab === 'groups' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <UserGroupIcon className="w-5 h-5 mr-3" />
                  我的社團
                </button>
                <button
                  onClick={() => setActiveTab('safety')}
                  className={`w-full text-left px-4 py-2 rounded-lg flex items-center ${
                    activeTab === 'safety' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <ShieldCheckIcon className="w-5 h-5 mr-3" />
                  安全設置
                </button>
                <button
                  onClick={() => setActiveTab('apply')}
                  className={`w-full text-left px-4 py-2 rounded-lg flex items-center ${
                    activeTab === 'apply' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <StarIcon className="w-5 h-5 mr-3" />
                  申請團長
                </button>
              </nav>
            </div>
          </div>

          {/* 主要內容 */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm p-6">
              {/* 個人資料標籤 */}
              {activeTab === 'profile' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-title">個人資料</h2>
                    <button
                      onClick={() => editMode ? handleUpdateProfile() : setEditMode(true)}
                      className="btn-primary"
                    >
                      {editMode ? '保存' : '編輯'}
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="form-label">暱稱</label>
                      {editMode ? (
                        <input
                          type="text"
                          className="form-input"
                          value={formData.nickname}
                          onChange={(e) => setFormData({...formData, nickname: e.target.value})}
                        />
                      ) : (
                        <p className="text-lg">{user?.nickname}</p>
                      )}
                    </div>

                    <div>
                      <label className="form-label">手機號碼</label>
                      <p className="text-lg">{user?.phone_number}</p>
                      <p className="text-sm text-gray-500">手機號碼無法修改</p>
                    </div>

                    <div>
                      <label className="form-label">會員等級</label>
                      <div className="flex items-center">
                        <span className="text-lg mr-2">{user?.role === 'group_leader' ? '認證團長' : '一般會員'}</span>
                        <div className="flex items-center">
                          <StarIcon className="w-5 h-5 text-yellow-400" />
                          <span className="ml-1">{user?.reputation_score || 100}分</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="form-label">興趣標籤</label>
                      {editMode ? (
                        <div className="flex flex-wrap gap-2">
                          {['手機攝影', '太極拳', '咖啡', '戶外健行', '書法', '園藝'].map(interest => (
                            <button
                              key={interest}
                              onClick={() => {
                                const newInterests = formData.interests.includes(interest)
                                  ? formData.interests.filter(i => i !== interest)
                                  : [...formData.interests, interest];
                                setFormData({...formData, interests: newInterests});
                              }}
                              className={`px-3 py-1 rounded-full text-sm ${
                                formData.interests.includes(interest)
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {interest}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {(user?.interests as string[] | undefined)?.map((interest: string) => (
                            <span key={interest} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                              {interest}
                            </span>
                          )) || <span className="text-gray-500">尚未設置興趣標籤</span>}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 我的活動標籤 */}
              {activeTab === 'events' && (
                <div>
                  <h2 className="text-title mb-6">我的活動</h2>
                  {loading ? (
                    <div className="text-center py-8">載入中...</div>
                  ) : userEvents.length > 0 ? (
                    <div className="space-y-4">
                      {userEvents.map((item: any) => (
                        <div key={item.registration.id} className="border rounded-lg p-4">
                          <h4 className="font-semibold">{item.event?.title}</h4>
                          <p className="text-gray-600 text-sm mt-1">{item.event?.description}</p>
                          <div className="flex justify-between items-center mt-3">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              item.registration.payment_status === 'paid' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {item.registration.payment_status === 'paid' ? '已付款' : '待付款'}
                            </span>
                            <button className="text-blue-600 hover:text-blue-800 text-sm">
                              查看詳情
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500">您還沒有參加任何活動</p>
                      <button 
                        onClick={() => window.location.href = '/'}
                        className="btn-primary mt-4"
                      >
                        探索活動
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 我的社團標籤 */}
              {activeTab === 'groups' && (
                <div>
                  <h2 className="text-title mb-6">我的社團</h2>
                  {loading ? (
                    <div className="text-center py-8">載入中...</div>
                  ) : userGroups.length > 0 ? (
                    <div className="space-y-4">
                      {userGroups.map((item: any) => (
                        <div key={item.membership.group_id} className="border rounded-lg p-4">
                          <h4 className="font-semibold">{item.group?.name}</h4>
                          <p className="text-gray-600 text-sm mt-1">{item.group?.description}</p>
                          <div className="flex justify-between items-center mt-3">
                            <span className="text-sm text-gray-500">
                              身份：{item.membership.role === 'admin' ? '管理員' : '成員'}
                            </span>
                            <button className="text-blue-600 hover:text-blue-800 text-sm">
                              進入社團
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500">您還沒有加入任何社團</p>
                      <button className="btn-primary mt-4">
                        探索社團
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 安全設置標籤 */}
              {activeTab === 'safety' && (
                <div>
                  <h2 className="text-title mb-6">安全設置</h2>
                  
                  {/* 緊急聯絡人 */}
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold mb-4">緊急聯絡人</h3>
                    <div className="space-y-3 mb-4">
                      {emergencyContacts.map((contact: any) => (
                        <div key={contact.id} className="flex justify-between items-center p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{contact.contact_name}</p>
                            <p className="text-gray-600">{contact.contact_phone}</p>
                          </div>
                          {contact.is_default && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                              預設
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleAddEmergencyContact} className="border-t pt-4">
                      <h4 className="font-medium mb-3">新增緊急聯絡人</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="form-label">姓名</label>
                          <input
                            type="text"
                            className="form-input"
                            value={contactForm.contact_name}
                            onChange={(e) => setContactForm({...contactForm, contact_name: e.target.value})}
                            required
                          />
                        </div>
                        <div>
                          <label className="form-label">手機號碼</label>
                          <input
                            type="tel"
                            className="form-input"
                            value={contactForm.contact_phone}
                            onChange={(e) => setContactForm({...contactForm, contact_phone: e.target.value})}
                            required
                          />
                        </div>
                      </div>
                      <div className="mt-3">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            className="mr-2"
                            checked={contactForm.is_default}
                            onChange={(e) => setContactForm({...contactForm, is_default: e.target.checked})}
                          />
                          設為預設聯絡人
                        </label>
                      </div>
                      <button type="submit" className="btn-primary mt-3">
                        新增聯絡人
                      </button>
                    </form>
                  </div>

                  {/* 平安通報 */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">平安通報</h3>
                    <p className="text-gray-600 mb-4">在參與活動時，可以向緊急聯絡人發送平安通報</p>
                    <div className="flex gap-4">
                      <button 
                        onClick={() => handleSafetyReport('arrived')}
                        className="btn-secondary bg-green-600 text-white hover:bg-green-700"
                      >
                        我已平安抵達
                      </button>
                      <button 
                        onClick={() => handleSafetyReport('departed')}
                        className="btn-secondary bg-blue-600 text-white hover:bg-blue-700"
                      >
                        我已安全離開
                      </button>
                      <button 
                        onClick={() => handleSafetyReport('emergency')}
                        className="btn-secondary bg-red-600 text-white hover:bg-red-700"
                      >
                        緊急求助SOS
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 申請團長標籤 */}
              {activeTab === 'apply' && (
                <div>
                  <h2 className="text-title mb-6">申請成為團長</h2>
                  
                  {user?.role === 'group_leader' ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <StarIcon className="w-8 h-8 text-green-600" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">您已經是認證團長</h3>
                      <p className="text-gray-600">可以創建和管理活動</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="bg-blue-50 p-6 rounded-lg">
                        <h3 className="font-semibold mb-3">成為團長的好處</h3>
                        <ul className="space-y-2 text-gray-700">
                          <li>• 可以創建和管理自己的活動</li>
                          <li>• 建立個人品牌和聲譽</li>
                          <li>• 獲得活動收入分成</li>
                          <li>• 享有平台推廣支持</li>
                          <li>• 免費活動保險保障</li>
                        </ul>
                      </div>

                      <div className="border-l-4 border-yellow-400 pl-4">
                        <h4 className="font-medium text-yellow-800">申請要求</h4>
                        <p className="text-yellow-700 text-sm mt-1">
                          需要提交身份證明文件進行實名認證，審核時間約3個工作天
                        </p>
                      </div>

                      <button 
                        onClick={handleApplyForGroupLeader}
                        className="btn-primary"
                      >
                        提交申請
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
