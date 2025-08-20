// 記憶體資料庫實現 - 模擬完整的 PostgreSQL 功能
import { v4 as uuidv4 } from 'uuid';

export interface User {
  id: string;
  phone_number: string;
  nickname?: string;
  full_name?: string;
  profile_picture_url?: string;
  interests: string[];
  role: 'member' | 'group_leader' | 'brand_ambassador' | 'admin';
  status: 'active' | 'suspended' | 'pending_kyc' | 'kyc_rejected';
  reputation_score: number;
  created_at: Date;
}

export interface UserKyc {
  user_id: string;
  document_front_url: string;
  document_back_url: string;
  submitted_at: Date;
  review_status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: string;
  reviewed_at?: Date;
  rejection_reason?: string;
}

export interface EmergencyContact {
  id: string;
  user_id: string;
  contact_name: string;
  contact_phone: string;
  is_default: boolean;
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  type: 'online_course' | 'offline_activity';
  category_id?: string;
  organizer_id: string;
  start_time: Date;
  end_time: Date;
  location_address?: string;
  location_lat?: number;
  location_lng?: number;
  online_url?: string;
  price: number;
  max_participants?: number;
  status: 'draft' | 'pending_approval' | 'approved' | 'completed' | 'cancelled';
  cover_image_url?: string;
  recurring_rule?: string;
  created_at: Date;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  description?: string;
}

export interface Tag {
  id: string;
  name: string;
}

export interface Registration {
  id: string;
  user_id: string;
  event_id: string;
  payment_status: 'pending' | 'paid' | 'refunded' | 'waitlisted';
  attended_status: 'pending' | 'checked_in' | 'absent';
  registered_at: Date;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  cover_image_url?: string;
  creator_id: string;
  status: 'public' | 'private';
  created_at: Date;
}

export interface GroupMembership {
  user_id: string;
  group_id: string;
  role: 'member' | 'admin';
  joined_at: Date;
}

export interface GroupPost {
  id: string;
  group_id: string;
  user_id: string;
  content: string;
  created_at: Date;
}

export interface Review {
  id: string;
  reviewer_id: string;
  target_id: string;
  target_type: 'user' | 'event';
  rating: number; // 1-5
  comment?: string;
  created_at: Date;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  content: string;
  link_url?: string;
  is_read: boolean;
  created_at: Date;
}

export interface Transaction {
  id: string;
  registration_id?: string;
  user_id: string;
  amount: number;
  type: 'payment' | 'refund' | 'withdrawal';
  status: 'succeeded' | 'failed' | 'pending';
  payment_gateway?: string;
  gateway_transaction_id?: string;
  created_at: Date;
}

// 記憶體資料庫類
export class MemoryDatabase {
  private static instance: MemoryDatabase;
  
  public users: Map<string, User> = new Map();
  public userKycs: Map<string, UserKyc> = new Map();
  public emergencyContacts: Map<string, EmergencyContact> = new Map();
  public events: Map<string, Event> = new Map();
  public categories: Map<string, Category> = new Map();
  public tags: Map<string, Tag> = new Map();
  public registrations: Map<string, Registration> = new Map();
  public groups: Map<string, Group> = new Map();
  public groupMemberships: Map<string, GroupMembership> = new Map();
  public groupPosts: Map<string, GroupPost> = new Map();
  public reviews: Map<string, Review> = new Map();
  public notifications: Map<string, Notification> = new Map();
  public transactions: Map<string, Transaction> = new Map();
  
  // 索引映射 - 提升查詢效能
  public usersByPhone: Map<string, string> = new Map(); // phone -> user_id
  public eventsByOrganizer: Map<string, Set<string>> = new Map(); // organizer_id -> event_ids
  public eventsByCategory: Map<string, Set<string>> = new Map(); // category_id -> event_ids
  public registrationsByUser: Map<string, Set<string>> = new Map(); // user_id -> registration_ids
  public registrationsByEvent: Map<string, Set<string>> = new Map(); // event_id -> registration_ids
  public groupMembershipsByUser: Map<string, Set<string>> = new Map(); // user_id -> group_ids
  public groupMembershipsByGroup: Map<string, Set<string>> = new Map(); // group_id -> user_ids
  public emergencyContactsByUser: Map<string, Set<string>> = new Map(); // user_id -> contact_ids
  
  private constructor() {
    this.initializeData();
  }
  
  public static getInstance(): MemoryDatabase {
    if (!MemoryDatabase.instance) {
      MemoryDatabase.instance = new MemoryDatabase();
    }
    return MemoryDatabase.instance;
  }
  
  private initializeData() {
    // 初始化分類
    this.createCategory('數位生活', '📱', '學習使用手機、電腦和各種 App');
    this.createCategory('健康樂活', '🏃', '保健養生、運動健身、心理健康');
    this.createCategory('興趣探索', '🎨', '攝影、烹飪、手工藝、音樂等興趣');
    this.createCategory('心靈成長', '🧘', '冥想、讀書會、人生智慧分享');
    
    // 初始化標籤
    const commonTags = [
      '初學者友善', '小班制', '戶外活動', '室內課程', '免費',
      '手機教學', '健康養生', '社交聚會', '藝術創作', '運動健身'
    ];
    commonTags.forEach(tag => this.createTag(tag));
    
    // 創建測試管理員用戶
    const adminId = this.createUserInternal('0900000000', '系統管理員', 'admin');
    
    // 創建幾個測試活動
    this.createSampleEvents();
  }
  
  // 輔助方法
  private createCategory(name: string, icon?: string, description?: string): string {
    const id = uuidv4();
    this.categories.set(id, {
      id,
      name,
      icon,
      description
    });
    return id;
  }
  
  private createTag(name: string): string {
    const id = uuidv4();
    this.tags.set(id, { id, name });
    return id;
  }
  
  private createUserInternal(phone: string, nickname: string, role: User['role'] = 'member'): string {
    const id = uuidv4();
    const user: User = {
      id,
      phone_number: phone,
      nickname,
      interests: [],
      role,
      status: 'active',
      reputation_score: 100,
      created_at: new Date()
    };
    
    this.users.set(id, user);
    this.usersByPhone.set(phone, id);
    return id;
  }
  
  private createSampleEvents() {
    const categories = Array.from(this.categories.values());
    const adminId = Array.from(this.users.values()).find(u => u.role === 'admin')?.id;
    
    if (!adminId || categories.length === 0) return;
    
    const sampleEvents = [
      {
        title: '手機攝影入門班',
        description: '用手機拍出專業級照片，從構圖到後製一次學會',
        category: categories[0].id,
        price: 800,
        max_participants: 15
      },
      {
        title: '樂齡瑜珈體驗課',
        description: '專為熟齡族群設計的溫和瑜珈，改善身體柔軟度',
        category: categories[1].id,
        price: 0,
        max_participants: 12
      },
      {
        title: '社區健行趣',
        description: '一起走訪台北市區步道，享受大自然與好友相伴',
        category: categories[1].id,
        price: 0,
        max_participants: 20
      }
    ];
    
    sampleEvents.forEach((sample, index) => {
      const eventId = uuidv4();
      const startTime = new Date();
      startTime.setDate(startTime.getDate() + 7 + index * 2); // 一周後開始，間隔兩天
      const endTime = new Date(startTime);
      endTime.setHours(startTime.getHours() + 2);
      
      const event: Event = {
        id: eventId,
        title: sample.title,
        description: sample.description,
        type: 'offline_activity',
        category_id: sample.category,
        organizer_id: adminId,
        start_time: startTime,
        end_time: endTime,
        location_address: '台北市信義區信義路五段7號',
        price: sample.price,
        max_participants: sample.max_participants,
        status: 'approved',
        created_at: new Date()
      };
      
      this.events.set(eventId, event);
      
      // 更新索引
      if (!this.eventsByOrganizer.has(adminId)) {
        this.eventsByOrganizer.set(adminId, new Set());
      }
      this.eventsByOrganizer.get(adminId)!.add(eventId);
      
      if (sample.category) {
        if (!this.eventsByCategory.has(sample.category)) {
          this.eventsByCategory.set(sample.category, new Set());
        }
        this.eventsByCategory.get(sample.category)!.add(eventId);
      }
    });
  }
  
  // 公共方法 - 用戶管理
  public createUser(phone: string, nickname?: string): User {
    if (this.usersByPhone.has(phone)) {
      throw new Error('用戶已存在');
    }
    
    const id = uuidv4();
    const user: User = {
      id,
      phone_number: phone,
      nickname: nickname || `用戶${phone.slice(-4)}`,
      interests: [],
      role: 'member',
      status: 'active',
      reputation_score: 100,
      created_at: new Date()
    };
    
    this.users.set(id, user);
    this.usersByPhone.set(phone, id);
    return user;
  }
  
  public getUserByPhone(phone: string): User | null {
    const userId = this.usersByPhone.get(phone);
    return userId ? this.users.get(userId) || null : null;
  }
  
  public getUserById(id: string): User | null {
    return this.users.get(id) || null;
  }
  
  public updateUser(id: string, updates: Partial<User>): User | null {
    const user = this.users.get(id);
    if (!user) return null;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }
  
  // 活動管理
  public createEvent(eventData: Omit<Event, 'id' | 'created_at'>): Event {
    const id = uuidv4();
    const event: Event = {
      ...eventData,
      id,
      created_at: new Date()
    };
    
    this.events.set(id, event);
    
    // 更新索引
    if (!this.eventsByOrganizer.has(event.organizer_id)) {
      this.eventsByOrganizer.set(event.organizer_id, new Set());
    }
    this.eventsByOrganizer.get(event.organizer_id)!.add(id);
    
    if (event.category_id) {
      if (!this.eventsByCategory.has(event.category_id)) {
        this.eventsByCategory.set(event.category_id, new Set());
      }
      this.eventsByCategory.get(event.category_id)!.add(id);
    }
    
    return event;
  }
  
  public getEventById(id: string): Event | null {
    return this.events.get(id) || null;
  }
  
  public getEventsByFilters(filters: {
    category_id?: string;
    organizer_id?: string;
    status?: Event['status'];
    type?: Event['type'];
    limit?: number;
    offset?: number;
  }): Event[] {
    let events = Array.from(this.events.values());
    
    if (filters.category_id) {
      events = events.filter(e => e.category_id === filters.category_id);
    }
    
    if (filters.organizer_id) {
      events = events.filter(e => e.organizer_id === filters.organizer_id);
    }
    
    if (filters.status) {
      events = events.filter(e => e.status === filters.status);
    }
    
    if (filters.type) {
      events = events.filter(e => e.type === filters.type);
    }
    
    // 按開始時間排序
    events.sort((a, b) => a.start_time.getTime() - b.start_time.getTime());
    
    // 分頁
    if (filters.offset !== undefined) {
      events = events.slice(filters.offset);
    }
    
    if (filters.limit !== undefined) {
      events = events.slice(0, filters.limit);
    }
    
    return events;
  }
  
  // 報名管理
  public createRegistration(userId: string, eventId: string): Registration {
    // 檢查是否已經報名
    const existingRegistration = Array.from(this.registrations.values())
      .find(r => r.user_id === userId && r.event_id === eventId);
    
    if (existingRegistration) {
      throw new Error('已經報名過此活動');
    }
    
    const event = this.getEventById(eventId);
    if (!event) {
      throw new Error('活動不存在');
    }
    
    // 檢查是否已滿員
    const existingRegistrations = Array.from(this.registrations.values())
      .filter(r => r.event_id === eventId && r.payment_status !== 'refunded');
    
    const paymentStatus = event.max_participants && 
      existingRegistrations.length >= event.max_participants ? 'waitlisted' : 'pending';
    
    const id = uuidv4();
    const registration: Registration = {
      id,
      user_id: userId,
      event_id: eventId,
      payment_status: paymentStatus,
      attended_status: 'pending',
      registered_at: new Date()
    };
    
    this.registrations.set(id, registration);
    
    // 更新索引
    if (!this.registrationsByUser.has(userId)) {
      this.registrationsByUser.set(userId, new Set());
    }
    this.registrationsByUser.get(userId)!.add(id);
    
    if (!this.registrationsByEvent.has(eventId)) {
      this.registrationsByEvent.set(eventId, new Set());
    }
    this.registrationsByEvent.get(eventId)!.add(id);
    
    return registration;
  }
  
  public getRegistrationsByUser(userId: string): Registration[] {
    const registrationIds = this.registrationsByUser.get(userId) || new Set();
    return Array.from(registrationIds)
      .map(id => this.registrations.get(id))
      .filter((r): r is Registration => r !== undefined);
  }
  
  // 群組管理
  public createGroup(name: string, creatorId: string, description?: string): Group {
    const id = uuidv4();
    const group: Group = {
      id,
      name,
      description,
      creator_id: creatorId,
      status: 'public',
      created_at: new Date()
    };
    
    this.groups.set(id, group);
    
    // 自動加入創建者為管理員
    this.joinGroup(creatorId, id, 'admin');
    
    return group;
  }
  
  public joinGroup(userId: string, groupId: string, role: 'member' | 'admin' = 'member'): GroupMembership {
    const membershipKey = `${userId}-${groupId}`;
    
    if (this.groupMemberships.has(membershipKey)) {
      throw new Error('已經是群組成員');
    }
    
    const membership: GroupMembership = {
      user_id: userId,
      group_id: groupId,
      role,
      joined_at: new Date()
    };
    
    this.groupMemberships.set(membershipKey, membership);
    
    // 更新索引
    if (!this.groupMembershipsByUser.has(userId)) {
      this.groupMembershipsByUser.set(userId, new Set());
    }
    this.groupMembershipsByUser.get(userId)!.add(groupId);
    
    if (!this.groupMembershipsByGroup.has(groupId)) {
      this.groupMembershipsByGroup.set(groupId, new Set());
    }
    this.groupMembershipsByGroup.get(groupId)!.add(userId);
    
    return membership;
  }
  
  // 緊急聯絡人管理
  public createEmergencyContact(userId: string, contactName: string, contactPhone: string, isDefault = false): EmergencyContact {
    const id = uuidv4();
    const contact: EmergencyContact = {
      id,
      user_id: userId,
      contact_name: contactName,
      contact_phone: contactPhone,
      is_default: isDefault
    };
    
    this.emergencyContacts.set(id, contact);
    
    // 更新索引
    if (!this.emergencyContactsByUser.has(userId)) {
      this.emergencyContactsByUser.set(userId, new Set());
    }
    this.emergencyContactsByUser.get(userId)!.add(id);
    
    return contact;
  }
  
  public getEmergencyContactsByUser(userId: string): EmergencyContact[] {
    const contactIds = this.emergencyContactsByUser.get(userId) || new Set();
    return Array.from(contactIds)
      .map(id => this.emergencyContacts.get(id))
      .filter((c): c is EmergencyContact => c !== undefined);
  }
  
  // 通知管理
  public createNotification(userId: string, type: string, content: string, linkUrl?: string): Notification {
    const id = uuidv4();
    const notification: Notification = {
      id,
      user_id: userId,
      type,
      content,
      link_url: linkUrl,
      is_read: false,
      created_at: new Date()
    };
    
    this.notifications.set(id, notification);
    return notification;
  }
  
  public getNotificationsByUser(userId: string, limit = 20): Notification[] {
    return Array.from(this.notifications.values())
      .filter(n => n.user_id === userId)
      .sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
      .slice(0, limit);
  }
  
  // 獲取所有分類
  public getAllCategories(): Category[] {
    return Array.from(this.categories.values());
  }
  
  // 獲取所有標籤
  public getAllTags(): Tag[] {
    return Array.from(this.tags.values());
  }
  
  // 安全報告
  public createSafetyReport(userId: string, type: 'arrived' | 'departed' | 'emergency', eventId?: string, message?: string): Notification {
    const user = this.getUserById(userId);
    if (!user) throw new Error('用戶不存在');
    
    const emergencyContacts = this.getEmergencyContactsByUser(userId);
    
    let content = '';
    switch (type) {
      case 'arrived':
        content = `${user.nickname} 已安全抵達活動現場`;
        break;
      case 'departed':
        content = `${user.nickname} 已安全離開活動現場`;
        break;
      case 'emergency':
        content = `緊急通知：${user.nickname} 發送了求助訊號${message ? `，訊息：${message}` : ''}`;
        break;
    }
    
    // 模擬發送簡訊給緊急聯絡人
    console.log(`[模擬簡訊] 發送給緊急聯絡人: ${content}`);
    emergencyContacts.forEach(contact => {
      console.log(`[模擬簡訊] 發送至 ${contact.contact_phone}: ${content}`);
    });
    
    return this.createNotification(userId, `safety_${type}`, content);
  }
}
