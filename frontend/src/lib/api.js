// API配置：可用環境變數切換（預設指向 Express mock: http://localhost:3001）
// 若使用 NestJS（有全域前綴 /api），請在啟動前端前設定：
//   $env:NEXT_PUBLIC_API_BASE_URL = "http://localhost:3001/api"
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';

// HTTP客戶端
class ApiClient {
  constructor() {
    this.token = null;
    this.loadToken();
  }

  loadToken() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('authToken');
    }
  }

  saveToken(token) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', token);
    }
  }

  removeToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken');
    }
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    if (this.token) {
      config.headers.Authorization = `Bearer ${this.token}`;
    }

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || '請求失敗');
      }

      return data;
    } catch (error) {
      console.error('API請求錯誤:', error);
      throw error;
    }
  }

  // 認證相關
  async requestOTP(phone_number) {
    return this.request('/auth/request-otp', {
      method: 'POST',
      body: { phone_number },
    });
  }

  async login(phone_number, otp) {
    console.log('API login 被調用:', { phone_number, otp })
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: { phone_number, otp_code: otp },
    });

    if (response.token) {
      this.saveToken(response.token);
    }

    return response;
  }

  async logout() {
    this.removeToken();
  }

  // 用戶相關
  async getCurrentUser() {
    return this.request('/users/me');
  }

  async updateUser(userData) {
    return this.request('/users/me', {
      method: 'PUT',
      body: userData,
    });
  }

  async updateProfile(userData) {
    return this.request('/users/me', {
      method: 'PUT',
      body: userData,
    });
  }

  async getUser(userId) {
    return this.request(`/users/${userId}`);
  }

  // 活動相關
  async getEvents(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/events?${queryString}`);
  }

  async getEvent(eventId) {
    return this.request(`/events/${eventId}`);
  }

  async createEvent(data) {
    return this.request('/events', { method: 'POST', body: data });
  }

  async updateEvent(eventId, data) {
    return this.request(`/events/${eventId}`, { method: 'PUT', body: data });
  }

  async registerEvent(eventId) {
    return this.request(`/events/${eventId}/register`, {
      method: 'POST',
    });
  }

  async getUserEvents() {
    return this.request('/users/me/events');
  }

  // 分類和標籤
  async getCategories() {
    return this.request('/categories');
  }

  async getTags() {
    return this.request('/tags');
  }

  // 社團相關
  async getGroups() {
    return this.request('/groups');
  }

  async getUserGroups() {
    return this.request('/users/me/groups');
  }

  // 平安通報
  async reportSafety(data) {
    return this.request('/safety/report', {
      method: 'POST',
      body: data,
    });
  }

  // 健康檢查
  async health() {
    return this.request('/health');
  }

  // 管理員相關
  async getAllUsers() {
    return this.request('/admin/users');
  }

  async updateUserStatus(userId, status) {
    return this.request(`/admin/users/${userId}/status`, {
      method: 'PUT',
      body: { status },
    });
    }

  async addAdmin(phone_number, nickname) {
    return this.request('/admin/add-admin', {
      method: 'POST',
      body: { phone_number, nickname },
    });
  }

  async getPendingEvents() {
    return this.request('/admin/events/pending');
  }

  async approveEvent(eventId) {
    return this.request(`/admin/events/${eventId}/approve`, { method: 'POST' });
  }

  async rejectEvent(eventId) {
    return this.request(`/admin/events/${eventId}/reject`, { method: 'POST' });
  }

  async getKycRequests() {
    return this.request('/admin/kyc-requests');
  }

  async approveKyc(userId) {
    return this.request(`/admin/kyc-requests/${userId}/approve`, { method: 'POST' });
  }

  async rejectKyc(userId) {
    return this.request(`/admin/kyc-requests/${userId}/reject`, { method: 'POST' });
  }

  async getAdminStats() {
    return this.request('/admin/stats');
  }

  // 社交/互動
  async favoriteEvent(eventId) {
    return this.request(`/events/${eventId}/favorite`, { method: 'POST' });
  }
  async unfavoriteEvent(eventId) {
    return this.request(`/events/${eventId}/favorite`, { method: 'DELETE' });
  }
  async getMyFavorites() {
    return this.request('/users/me/favorites');
  }
  async followUser(userId) {
    return this.request(`/users/${userId}/follow`, { method: 'POST' });
  }
  async unfollowUser(userId) {
    return this.request(`/users/${userId}/follow`, { method: 'DELETE' });
  }
  async getMyFollows() {
    return this.request('/users/me/follows');
  }

  // 群組貼文
  async joinGroup(groupId) {
    return this.request(`/groups/${groupId}/join`, { method: 'POST' });
  }
  async getGroupPosts(groupId) {
    return this.request(`/groups/${groupId}/posts`);
  }
  async addGroupPost(groupId, content) {
    return this.request(`/groups/${groupId}/posts`, { method: 'POST', body: { content } });
  }

  // 通知
  async markNotificationRead(notificationId) {
    return this.request(`/notifications/${notificationId}/read`, { method: 'POST' });
  }

  // 評價
  async getReviews(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/reviews?${qs}`);
  }
  async addReview(data) {
    return this.request('/reviews', { method: 'POST', body: data });
  }

  // 支付（模擬）
  async createOrder(event_id, amount) {
    return this.request('/payments/create-order', { method: 'POST', body: { event_id, amount } });
  }
  async mockPay(event_id) {
    return this.request('/payments/mock-pay', { method: 'POST', body: { event_id } });
  }
}

// 導出單例實例
const apiClient = new ApiClient();
export default apiClient;
