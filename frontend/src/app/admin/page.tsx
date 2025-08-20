'use client'

import { useState, useEffect } from 'react'
import { 
  UserGroupIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  DocumentCheckIcon
} from '@heroicons/react/24/outline'
import apiClient from '../../lib/api'
import { useAuth } from '../../contexts/AuthContext'

type UserItem = {
  id: string
  nickname: string
  phone_number: string
  role: 'member' | 'group_leader' | 'admin' | 'super_admin'
  status: 'active' | 'pending_kyc' | 'kyc_rejected' | 'suspended'
  created_at: string | Date
}

export default function AdminPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [loading, setLoading] = useState(false)
  const [users, setUsers] = useState<UserItem[]>([])
  const [events, setEvents] = useState<any[]>([])
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalEvents: 0,
    pendingKyc: 0,
    pendingEvents: 0
  })
  const [kycList, setKycList] = useState<any[]>([])
  const [addAdminForm, setAddAdminForm] = useState({ phone_number: '', nickname: '' })

  // 檢查管理員權限
  useEffect(() => {
  if (user && user.role !== 'admin' && user.role !== 'super_admin') {
      alert('您沒有管理員權限')
      window.location.href = '/'
      return
    }
    
    if (user) {
      loadDashboardData()
    }
  }, [user])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      // 載入用戶列表
  const usersData = await apiClient.getAllUsers()
  setUsers(usersData as UserItem[])
      
      // 載入活動列表
  const eventsData = await apiClient.getEvents({ limit: 100 })
  setEvents((eventsData as any).events || [])
      // 載入 KYC
      const kyc = await apiClient.getKycRequests()
      setKycList(kyc as any[])
      
      // 計算統計數據
      setStats({
        totalUsers: (usersData as any[]).length,
        totalEvents: ((eventsData as any).events?.length) || 0,
        pendingKyc: (kyc as any[]).filter((k: any) => k.status === 'pending').length,
        pendingEvents: ((eventsData as any).events?.filter((e: any) => e.status === 'pending_approval').length) || 0
      })
    } catch (error) {
      console.error('載入管理資料失敗:', error)
      const msg = error instanceof Error ? error.message : '未知錯誤'
      alert('載入資料失敗：' + msg)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateUserStatus = async (userId: string, status: UserItem['status']) => {
    setLoading(true)
    try {
      await apiClient.updateUserStatus(userId, status)
      await loadDashboardData() // 重新載入資料
      alert(`用戶狀態已更新為 ${status}`)
    } catch (error) {
      const msg = error instanceof Error ? error.message : '未知錯誤'
      alert('更新失敗：' + msg)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleString('zh-TW')
  }

  const getUserStatusBadge = (status: UserItem['status']) => {
    const badges: Record<UserItem['status'], { color: string; text: string }> = {
      active: { color: 'bg-green-100 text-green-800', text: '正常' },
      pending_kyc: { color: 'bg-yellow-100 text-yellow-800', text: '待審核' },
      kyc_rejected: { color: 'bg-red-100 text-red-800', text: '審核未通過' },
      suspended: { color: 'bg-gray-100 text-gray-800', text: '已停權' }
    }
    
    const badge = badges[status] || badges.active
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.color}`}>
        {badge.text}
      </span>
    )
  }

  const getRoleBadge = (role: UserItem['role']) => {
    const badges: Record<'member' | 'group_leader' | 'admin' | 'super_admin', { color: string; text: string }> = {
      member: { color: 'bg-blue-100 text-blue-800', text: '一般會員' },
      group_leader: { color: 'bg-purple-100 text-purple-800', text: '認證團長' },
      admin: { color: 'bg-red-100 text-red-800', text: '管理員' },
      super_admin: { color: 'bg-red-200 text-red-900', text: '超級管理員' },
    }
    
    const badge = badges[role] || badges.member
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.color}`}>
        {badge.text}
      </span>
    )
  }

  if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="mt-2 text-xl font-semibold text-gray-900">權限不足</h2>
          <p className="mt-1 text-gray-600">您需要管理員權限才能訪問此頁面</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 頁面標題 */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center">
              <ChartBarIcon className="h-8 w-8 text-red-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">管理後台</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-5">
          {/* 側邊欄 */}
          <aside className="py-6 px-2 sm:px-6 lg:py-0 lg:px-0 lg:col-span-3">
            <nav className="space-y-1">
              {[
                { id: 'dashboard', name: '總覽', icon: ChartBarIcon },
                { id: 'users', name: '用戶管理', icon: UserGroupIcon },
                ...(user.role === 'super_admin' ? [{ id: 'addAdmin', name: '新增管理員', icon: UserGroupIcon }] : []),
                { id: 'events', name: '活動管理', icon: CalendarDaysIcon },
                { id: 'kyc', name: 'KYC 審核', icon: DocumentCheckIcon }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full group rounded-md px-3 py-2 flex items-center text-sm font-medium ${
                    activeTab === item.id
                      ? 'bg-red-50 text-red-700'
                      : 'text-gray-900 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <item.icon className={`flex-shrink-0 -ml-1 mr-3 h-6 w-6 ${
                    activeTab === item.id ? 'text-red-500' : 'text-gray-400'
                  }`} />
                  <span className="truncate">{item.name}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* 主要內容 */}
          <div className="space-y-6 sm:px-6 lg:px-0 lg:col-span-9">
            {/* 總覽 */}
            {activeTab === 'dashboard' && (
              <div>
                {/* 統計卡片 */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <UserGroupIcon className="h-6 w-6 text-gray-400" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">總用戶數</dt>
                            <dd className="text-lg font-medium text-gray-900">{stats.totalUsers}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <CalendarDaysIcon className="h-6 w-6 text-gray-400" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">總活動數</dt>
                            <dd className="text-lg font-medium text-gray-900">{stats.totalEvents}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <DocumentCheckIcon className="h-6 w-6 text-yellow-400" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">待審核 KYC</dt>
                            <dd className="text-lg font-medium text-gray-900">{stats.pendingKyc}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <ExclamationTriangleIcon className="h-6 w-6 text-red-400" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">待審核活動</dt>
                            <dd className="text-lg font-medium text-gray-900">{stats.pendingEvents}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 快速操作 */}
                <div className="bg-white shadow rounded-lg mt-6">
                  <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">快速操作</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <button
                        onClick={() => setActiveTab('kyc')}
                        className="relative rounded-lg border-2 border-dashed border-yellow-300 p-6 hover:border-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      >
                        <DocumentCheckIcon className="mx-auto h-8 w-8 text-yellow-400" />
                        <span className="mt-2 block text-sm font-medium text-gray-900">
                          審核 KYC 申請
                        </span>
                        {stats.pendingKyc > 0 && (
                          <span className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-red-500 flex items-center justify-center text-xs font-medium text-white">
                            {stats.pendingKyc}
                          </span>
                        )}
                      </button>

                      <button
                        onClick={() => setActiveTab('events')}
                        className="relative rounded-lg border-2 border-dashed border-blue-300 p-6 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <CalendarDaysIcon className="mx-auto h-8 w-8 text-blue-400" />
                        <span className="mt-2 block text-sm font-medium text-gray-900">
                          審核活動申請
                        </span>
                        {stats.pendingEvents > 0 && (
                          <span className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-red-500 flex items-center justify-center text-xs font-medium text-white">
                            {stats.pendingEvents}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 用戶管理 */}
            {activeTab === 'users' && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-6">用戶管理</h3>
                  
                  {loading ? (
                    <div className="text-center py-8">
                      <div className="spinner border-4 border-blue-200 border-t-4 border-t-blue-600 rounded-full w-8 h-8 mx-auto animate-spin"></div>
                      <p className="mt-2 text-gray-500">載入中...</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              用戶
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              角色
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              狀態
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              註冊時間
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              操作
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {users.map((u) => (
                            <tr key={u.id}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {u.nickname}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {u.phone_number}
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {getRoleBadge(u.role)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {getUserStatusBadge(u.status)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {formatDate(u.created_at)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex space-x-2">
                                  {(() => {
                                    const isSelf = u.id === (user?.id);
                                    const targetIsSuper = u.role === 'super_admin';
                                    const canSuspend = u.status === 'active' && !targetIsSuper;
                                    const canActivate = u.status !== 'active';
                                    return (
                                      <>
                                        {canSuspend && (
                                          <button
                                            onClick={() => handleUpdateUserStatus(u.id, 'suspended')}
                                            className="text-red-600 hover:text-red-900"
                                            disabled={isSelf}
                                            title={isSelf ? '不可變更自己的狀態' : undefined}
                                          >
                                            停權
                                          </button>
                                        )}
                                        {canActivate && (
                                          <button
                                            onClick={() => handleUpdateUserStatus(u.id, 'active')}
                                            className="text-green-600 hover:text-green-900"
                                            disabled={isSelf}
                                            title={isSelf ? '不可變更自己的狀態' : undefined}
                                          >
                                            啟用
                                          </button>
                                        )}
                                      </>
                                    );
                                  })()}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 新增管理員（僅超級管理員） */}
            {activeTab === 'addAdmin' && user.role === 'super_admin' && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6 max-w-xl">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-6">新增管理員</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">手機號碼</label>
                      <input
                        type="tel"
                        className="mt-1 form-input w-full"
                        placeholder="例如：0901234567"
                        value={addAdminForm.phone_number}
                        onChange={(e) => setAddAdminForm({ ...addAdminForm, phone_number: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">暱稱（可選）</label>
                      <input
                        type="text"
                        className="mt-1 form-input w-full"
                        placeholder="管理員暱稱"
                        value={addAdminForm.nickname}
                        onChange={(e) => setAddAdminForm({ ...addAdminForm, nickname: e.target.value })}
                      />
                    </div>
                    <button
                      className="btn-primary"
                      onClick={async () => {
                        try {
                          setLoading(true)
                          await apiClient.addAdmin(addAdminForm.phone_number, addAdminForm.nickname)
                          setAddAdminForm({ phone_number: '', nickname: '' })
                          await loadDashboardData()
                          alert('已新增/升級管理員')
                        } catch (err) {
                          const msg = err instanceof Error ? err.message : '未知錯誤'
                          alert('操作失敗：' + msg)
                        } finally {
                          setLoading(false)
                        }
                      }}
                    >
                      建立管理員
                    </button>
                    <p className="text-sm text-gray-500">只有超級管理員（電話 {"0902030602"}）可見此分頁</p>
                  </div>
                </div>
              </div>
            )}

            {/* 活動管理 */}
            {activeTab === 'events' && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-6">活動管理</h3>
                  
                  <div className="space-y-4">
                    {events.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">暫無活動</p>
                    ) : (
                      events.map((event) => (
                        <div key={event.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="text-lg font-medium text-gray-900">{event.title}</h4>
                              <p className="text-gray-600 mt-1">{event.description}</p>
                              <div className="mt-2 text-sm text-gray-500">
                                <p>主辦者：{event.organizer?.nickname}</p>
                                <p>時間：{formatDate(event.start_time)}</p>
                                <p>地點：{event.location_address}</p>
                                <p>費用：{event.price === 0 ? '免費' : `NT$ ${event.price}`}</p>
                              </div>
                            </div>
                            <div className="ml-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                event.status === 'approved' ? 'bg-green-100 text-green-800' :
                                event.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {event.status === 'approved' ? '已核准' : 
                                 event.status === 'pending_approval' ? '待審核' : '已拒絕'}
                              </span>
                            </div>
                          </div>
                          
                          {event.status === 'pending_approval' && (
                            <div className="mt-4 flex space-x-2">
                              <button
                                onClick={async () => {
                                  try {
                                    setLoading(true)
                                    await apiClient.approveEvent(event.id)
                                    await loadDashboardData()
                                  } finally {
                                    setLoading(false)
                                  }
                                }}
                                className="bg-green-600 text-white px-3 py-1 rounded-md text-sm hover:bg-green-700"
                              >
                                <CheckCircleIcon className="h-4 w-4 inline mr-1" />
                                核准
                              </button>
                              <button
                                onClick={async () => {
                                  try {
                                    setLoading(true)
                                    await apiClient.rejectEvent(event.id)
                                    await loadDashboardData()
                                  } finally {
                                    setLoading(false)
                                  }
                                }}
                                className="bg-red-600 text-white px-3 py-1 rounded-md text-sm hover:bg-red-700"
                              >
                                <XCircleIcon className="h-4 w-4 inline mr-1" />
                                拒絕
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* KYC 審核 */}
            {activeTab === 'kyc' && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-6">KYC 審核</h3>
                  {kycList.length === 0 ? (
                    <div className="text-center py-8">
                      <DocumentCheckIcon className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">暫無待審核申請</h3>
                      <p className="mt-1 text-sm text-gray-500">當有新的團長申請時，會在這裡顯示</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {kycList.map((k) => (
                        <div key={k.user_id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="text-gray-900 font-medium">使用者：{k.user_id}</p>
                              <p className="text-gray-600 text-sm">狀態：{k.status}</p>
                            </div>
                            <div className="space-x-2">
                              <button
                                onClick={async () => { setLoading(true); await apiClient.approveKyc(k.user_id); await loadDashboardData(); setLoading(false); }}
                                className="bg-green-600 text-white px-3 py-1 rounded-md text-sm hover:bg-green-700"
                              >
                                通過
                              </button>
                              <button
                                onClick={async () => { setLoading(true); await apiClient.rejectKyc(k.user_id); await loadDashboardData(); setLoading(false); }}
                                className="bg-red-600 text-white px-3 py-1 rounded-md text-sm hover:bg-red-700"
                              >
                                駁回
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
