'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  PhoneIcon,
  KeyIcon,
  UserIcon,
  HeartIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import apiClient from '../../lib/api'
import { useAuth } from '../../contexts/AuthContext'

export default function AuthPage() {
  const router = useRouter()
  const { login, setAuthentication, viewMode } = useAuth()
  const [step, setStep] = useState('phone') // 'phone', 'otp', 'profile'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [tempToken, setTempToken] = useState('') // 儲存註冊流程中的 token
  const [formData, setFormData] = useState({
    phoneNumber: '',
    otp: '',
    realName: '',
    birthDate: '',
    gender: ''
  })

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.phoneNumber) {
      setError('請輸入手機號碼')
      return
    }

    setLoading(true)
    setError('')
    
    try {
      await apiClient.requestOTP(formData.phoneNumber)
      setStep('otp')
      alert('驗證碼已發送！(測試環境請使用: 1234)')
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '發送驗證碼失敗'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.otp) {
      setError('請輸入驗證碼')
      return
    }

    if (!formData.phoneNumber) {
      setError('手機號碼遺失，請重新輸入')
      setStep('phone')
      return
    }

    setLoading(true)
    setError('')

    try {
      console.log('發送登入請求:', { phoneNumber: formData.phoneNumber, otp: formData.otp })
      const response = await apiClient.login(formData.phoneNumber, formData.otp)
      
      if (response.isNewUser) {
        // 新用戶需要完善資料，設置 token 並儲存以便後續使用
        apiClient.saveToken(response.token)
        setTempToken(response.token)
        setStep('profile')
      } else {
        // 登入成功
        setAuthentication(response.user, response.token)
        if (response.user?.role === 'super_admin' || response.user?.role === 'admin') {
          router.push(viewMode === 'user' ? '/' : '/admin')
        } else {
          router.push('/')
        }
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '登入失敗'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.realName || !formData.birthDate || !formData.gender) {
      setError('請填寫所有必填欄位')
      return
    }

    setLoading(true)
    setError('')

    try {
      // 更新用戶資料
      const updateData = {
        real_name: formData.realName,
        birth_date: formData.birthDate,
        gender: formData.gender
      }
      
      console.log('發送資料更新請求:', updateData)
      const updatedUser = await apiClient.updateProfile(updateData)
      console.log('資料更新成功:', updatedUser)
      
      // 完成登入 - 使用之前儲存的 token 和更新後的用戶資料
      if (tempToken) {
        setAuthentication(updatedUser, tempToken)
        console.log('註冊完成，跳轉')
        if ((updatedUser as any)?.role === 'super_admin' || (updatedUser as any)?.role === 'admin') {
          router.push(viewMode === 'user' ? '/' : '/admin')
        } else {
          router.push('/')
        }
      } else {
        throw new Error('認證 token 遺失')
      }
    } catch (error: unknown) {
      console.error('完整註冊流程錯誤:', error)
      const errorMessage = error instanceof Error ? error.message : '註冊失敗'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    setError('')
  }

  const goBack = () => {
    if (step === 'otp') {
      setStep('phone')
    } else if (step === 'profile') {
      setStep('otp')
    } else {
      router.push('/')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* 返回按鈕 */}
        <div className="flex justify-start">
          <button
            onClick={goBack}
            className="inline-flex items-center text-red-600 hover:text-red-800 font-medium"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            返回
          </button>
        </div>

        {/* 標題 */}
        <div className="text-center">
          <div className="flex justify-center items-center mb-6">
            <HeartSolidIcon className="h-12 w-12 text-red-500 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">樂活學伴</h1>
          </div>
          <h2 className="text-xl text-gray-600">
            {step === 'phone' && '登入或註冊'}
            {step === 'otp' && '驗證手機號碼'}
            {step === 'profile' && '完善個人資料'}
          </h2>
        </div>

        {/* 錯誤訊息 */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        {/* 手機號碼輸入 */}
        {step === 'phone' && (
          <form onSubmit={handleRequestOTP} className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div>
                <label htmlFor="phone" className="block text-lg font-medium text-gray-700 mb-2">
                  手機號碼
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <PhoneIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="phone"
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 text-lg border border-gray-300 rounded-md placeholder-gray-500 focus:outline-none focus:ring-red-500 focus:border-red-500"
                    placeholder="請輸入手機號碼"
                    disabled={loading}
                  />
                </div>
                <p className="mt-2 text-sm text-gray-500">
                  我們將發送驗證碼到您的手機
                </p>
              </div>

                <button
                  type="submit"
                  disabled={loading || !formData.phoneNumber}
                  className="w-full mt-6 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? '發送中...' : '登入/註冊'}
                </button>
            </div>
          </form>
        )}

        {/* 驗證碼輸入 */}
        {step === 'otp' && (
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div>
                <label htmlFor="otp" className="block text-lg font-medium text-gray-700 mb-2">
                  驗證碼
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <KeyIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="otp"
                    type="text"
                    maxLength={4}
                    value={formData.otp}
                    onChange={(e) => handleInputChange('otp', e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 text-lg text-center tracking-widest border border-gray-300 rounded-md placeholder-gray-500 focus:outline-none focus:ring-red-500 focus:border-red-500"
                    placeholder="請輸入4位數驗證碼"
                    disabled={loading}
                  />
                </div>
                <p className="mt-2 text-sm text-gray-500">
                  驗證碼已發送至 {formData.phoneNumber}
                </p>
                <p className="mt-1 text-sm text-blue-600">
                  測試環境請使用: 1234
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || !formData.otp}
                className="w-full mt-6 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '驗證中...' : '確認驗證碼'}
              </button>

              <button
                type="button"
                onClick={() => setStep('phone')}
                className="w-full mt-3 flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-base font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                重新輸入手機號碼
              </button>
            </div>
          </form>
        )}

        {/* 個人資料完善 */}
        {step === 'profile' && (
          <form onSubmit={handleCompleteProfile} className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
              <div>
                <label htmlFor="realName" className="block text-lg font-medium text-gray-700 mb-2">
                  真實姓名 *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="realName"
                    type="text"
                    value={formData.realName}
                    onChange={(e) => handleInputChange('realName', e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 text-lg border border-gray-300 rounded-md placeholder-gray-500 focus:outline-none focus:ring-red-500 focus:border-red-500"
                    placeholder="請輸入您的真實姓名"
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="birthDate" className="block text-lg font-medium text-gray-700 mb-2">
                  出生日期 *
                </label>
                <input
                  id="birthDate"
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => handleInputChange('birthDate', e.target.value)}
                  className="block w-full py-3 px-3 text-lg border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
                  disabled={loading}
                  min="1930-01-01"
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <label className="block text-lg font-medium text-gray-700 mb-2">
                  性別 *
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => handleInputChange('gender', 'male')}
                    className={`py-3 px-4 text-lg border rounded-md ${
                      formData.gender === 'male'
                        ? 'border-red-500 bg-red-50 text-red-700'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                    disabled={loading}
                  >
                    男性
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('gender', 'female')}
                    className={`py-3 px-4 text-lg border rounded-md ${
                      formData.gender === 'female'
                        ? 'border-red-500 bg-red-50 text-red-700'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                    disabled={loading}
                  >
                    女性
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !formData.realName || !formData.birthDate || !formData.gender}
                className="w-full mt-6 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '註冊中...' : '完成註冊'}
              </button>
            </div>
          </form>
        )}

        {/* 提示文字 */}
        <div className="text-center">
          <p className="text-sm text-gray-500">
            註冊即表示您同意我們的
            <a href="#" className="text-red-600 hover:text-red-800 ml-1">服務條款</a>
            及
            <a href="#" className="text-red-600 hover:text-red-800 ml-1">隱私政策</a>
          </p>
        </div>
      </div>
    </div>
  )
}
