<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm sticky-top">
    <div class="container-fluid">
      <!-- Logo/Brand -->
      <router-link :to="dashboardRoute" class="navbar-brand dess-brand" @click="closeMobileNav" :aria-label="userRole === 'researcher' ? 'Case Repository home' : 'DESS home'">
        <span v-if="userRole === 'researcher'" class="repository-brand"><i class="bi bi-journal-richtext"></i><span>CASE <strong>REPOSITORY</strong></span></span>
        <img v-else src="/img/dess-logo.svg" alt="DESS — Digital Evidence Storage System" class="dess-brand-logo" />
      </router-link>

      <!-- Toggle Button for Mobile -->
      <button
        class="navbar-toggler"
        type="button"
        aria-controls="navbarNav"
        :aria-expanded="isMobileNavOpen"
        aria-label="Toggle navigation"
        @click="toggleMobileNav"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <!-- Navigation Menu -->
      <div id="navbarNav" class="collapse navbar-collapse" :class="{ show: isMobileNavOpen }">
        <ul class="navbar-nav ms-auto align-items-lg-center gap-2">
          <!-- Role-based navigation -->
          <li class="nav-item" v-if="userRole === 'investigator'">
            <router-link to="/investigator" class="nav-link" active-class="active" @click="closeMobileNav">
              <i class="bi bi-speedometer2"></i> Dashboard
            </router-link>
          </li>
          <li class="nav-item" v-else-if="userRole === 'researcher'">
            <router-link to="/researcher" class="nav-link" active-class="active" @click="closeMobileNav">
              <i class="bi bi-book"></i> Repository
            </router-link>
          </li>
          <li class="nav-item" v-else-if="userRole === 'admin'">
            <router-link to="/admin" class="nav-link" active-class="active" @click="closeMobileNav">
              <i class="bi bi-gear"></i> Admin Panel
            </router-link>
          </li>

          <li class="nav-item" v-if="isAuthenticated && userRole === 'investigator'">
            <router-link to="/repository-access-requests" class="nav-link" active-class="active" @click="closeMobileNav">
              <i class="bi bi-shield-check"></i> Research access requests
            </router-link>
          </li>

          <li class="nav-item" v-if="isAuthenticated && userRole === 'researcher'">
            <router-link to="/research-workspace" class="nav-link" active-class="active" @click="closeMobileNav">
              <i class="bi bi-journal-bookmark"></i> Research Workspace
            </router-link>
          </li>

          <li class="nav-item" v-if="isAuthenticated && (userRole === 'researcher' || userRole === 'investigator')">
            <router-link to="/organizations" class="nav-link" active-class="active" @click="closeMobileNav">
              <i class="bi bi-buildings"></i> Organisations
            </router-link>
          </li>

          <li class="nav-item" v-if="isAuthenticated && userRole === 'admin'">
            <router-link to="/organizations" class="nav-link" active-class="active" @click="closeMobileNav">
              <i class="bi bi-buildings"></i> Organisations
            </router-link>
          </li>

          <!-- Archives (for authenticated users) -->
          <li class="nav-item" v-if="isAuthenticated && userRole === 'investigator'">
            <router-link to="/archives" class="nav-link" active-class="active" @click="closeMobileNav">
              <i class="bi bi-archive"></i> Archives
            </router-link>
          </li>

          <!-- Create Case Button (for investigators) -->
          <li class="nav-item" v-if="isAuthenticated && userRole === 'investigator'">
            <button type="button" class="btn btn-success" @click="showCreateCaseModal" title="Create New Case">
              <i class="bi bi-plus-circle"></i> Create Case
            </button>
          </li>

          <!-- Divider -->
          <li class="nav-item" v-if="isAuthenticated">
            <div class="vr"></div>
          </li>

          <!-- Notifications Button -->
          <li class="nav-item" v-if="isAuthenticated && userRole !== 'admin'">
            <div class="position-relative">
              <button
                type="button"
                class="btn btn-outline-light position-relative"
                @click="toggleNotifications"
                title="Notifications"
              >
                <i class="bi bi-bell"></i> Notifications
                <span v-if="showNotificationBadges && notificationCount > 0" class="badge bg-danger position-absolute top-0 start-100 translate-middle">
                  {{ notificationCount }}
                </span>
              </button>
              <ul v-if="showNotificationsDropdown" class="dropdown-menu dropdown-menu-end notification-dropdown d-block show" style="position: absolute; right: 0;">
                <li class="notification-menu-heading">
                  <strong>Notifications</strong>
                  <button v-if="unreadNotificationCount" type="button" @click="markAllNotificationsRead">Mark all read</button>
                </li>
                <li v-if="notifications.length === 0" class="dropdown-item text-muted">
                  <i class="bi bi-inbox"></i> No notifications
                </li>
                <li v-for="notification in notifications" :key="notification._id" class="notification-menu-item">
                  <button class="notification-open" :class="{ unread: !notification.readAt }" type="button" @click="openNotification(notification)">
                    <span class="notification-indicator" :class="`notification-${notifTypeClass(notification.kind)}`"></span>
                    <span class="notification-content">
                      <strong>{{ notification.title }}</strong>
                      <small>{{ notification.body }}</small>
                      <time>{{ formatTime(notification.createdAt) }}</time>
                    </span>
                  </button>
                  <button class="notification-dismiss" type="button" :aria-label="`Dismiss ${notification.title}`" @click="dismissNotification(notification)">
                    <i class="bi bi-x-lg" aria-hidden="true"></i>
                  </button>
                </li>
              </ul>
            </div>
          </li>

          <!-- Messages Button -->
          <li class="nav-item" v-if="isAuthenticated">
            <button
              type="button"
              class="btn btn-outline-light position-relative"
              @click="openMessages"
              title="Messages"
            >
              <i class="bi bi-chat-dots"></i> Messages
              <span v-if="showNotificationBadges && unreadMessagesCount > 0" class="badge bg-danger position-absolute top-0 start-100 translate-middle">
                {{ unreadMessagesCount }}
              </span>
            </button>
          </li>

          <!-- Profile Dropdown -->
          <li class="nav-item" v-if="isAuthenticated">
            <div class="position-relative">
              <button class="btn btn-outline-light" type="button" @click="toggleProfile" title="Profile">
                <i class="bi bi-person-circle"></i> {{ userName }}
              </button>
              <ul v-if="showProfileDropdown" class="dropdown-menu dropdown-menu-end profile-dropdown d-block show" style="position: absolute; right: 0;">
                <li>
                  <h6 class="dropdown-header">{{ userName }}</h6>
                </li>
                <li>
                  <small class="dropdown-header text-muted">{{ userRole }}</small>
                </li>
                <li><hr class="dropdown-divider" /></li>
                <li>
                  <a class="dropdown-item" role="button" @click="goToProfileAndClose">
                    <i class="bi bi-person"></i> My Profile
                  </a>
                </li>
                <li>
                  <a class="dropdown-item" role="button" @click="goToSettingsAndClose">
                    <i class="bi bi-gear"></i> Settings
                  </a>
                </li>
                <li><hr class="dropdown-divider" /></li>
                <li>
                  <button @click="logoutAndClose" class="dropdown-item text-danger" type="button">
                    <i class="bi bi-box-arrow-right"></i> Logout
                  </button>
                </li>
              </ul>
            </div>
          </li>

          <!-- Login Button (for unauthenticated users) -->
          <li class="nav-item" v-if="!isAuthenticated">
            <router-link to="/login" class="btn btn-success" @click="closeMobileNav">
              <i class="bi bi-box-arrow-in-right"></i> Login
            </router-link>
          </li>
        </ul>
      </div>
    </div>

    <!-- Messages Modal -->
    <div v-if="showMessagesModal" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-xl modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Messages</h5>
            <button type="button" class="btn-close" @click="closeMessages"></button>
          </div>
                <div class="modal-body">
                  <div v-if="userMessages.length === 0" class="text-center py-5 text-muted">
                    <i class="bi bi-inbox" style="font-size: 3rem;"></i>
                    <p class="mt-3">No messages yet</p>
                  </div>
                  <div v-else class="messages-container">
                    <div v-for="message in userMessages" :key="message._id" class="message-item card mb-3">
                      <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                          <div>
                            <h6 class="card-subtitle mb-1">
                              <strong>{{ message.senderName }}</strong>
                              <small class="text-muted">({{ message.senderEmail }})</small>
                            </h6>
                            <h5 class="card-title">{{ message.subject }}</h5>
                          </div>
                          <span v-if="!message.read" class="badge bg-primary">New</span>
                        </div>
                        <p class="card-text">{{ message.content }}</p>
                        <div class="d-flex justify-content-between align-items-center">
                          <small class="text-muted">
                            <i class="bi bi-clock"></i> {{ formatTime(message.createdAt) }}
                          </small>
                          <small class="badge" :class="message.priority === 'urgent' ? 'bg-danger' : message.priority === 'high' ? 'bg-warning' : 'bg-secondary'">
                            {{ message.priority }}
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import axios from 'axios';
import { API_CONFIG } from '@/config';

const router = useRouter();
const route = useRoute();

const isAuthenticated = ref(false);
const userName = ref('');
const userRole = ref('');
const unreadMessagesCount = ref(0);
const showNotificationBadges = ref(true);
const showMessagesModal = ref(false);
const showProfileDropdown = ref(false);
const isMobileNavOpen = ref(false);
const dashboardRoute = computed(() => {
  if (!isAuthenticated.value) return '/';
  if (userRole.value === 'researcher') return '/researcher';
  if (userRole.value === 'admin') return '/admin';
  return '/investigator';
});
// Messages state
const userMessages = ref<any[]>([]);

const getToken = () => sessionStorage.getItem('dess_token') || '';

function toggleMobileNav() {
  isMobileNavOpen.value = !isMobileNavOpen.value;
  if (!isMobileNavOpen.value) {
    showNotificationsDropdown.value = false;
    showProfileDropdown.value = false;
  }
}

function closeMobileNav() {
  isMobileNavOpen.value = false;
}

async function loadMessages() {
  const token = getToken();
  if (!token) {
    userMessages.value = [];
    unreadMessagesCount.value = 0;
    return;
  }

  const headers = { Authorization: `Bearer ${token}` };

  try {
    const response = await fetch(API_CONFIG.endpoints.messages, {
      credentials: 'include',
      headers
    });
    if (!response.ok) {
      throw new Error(`Messages request failed (${response.status})`);
    }

    const data = await response.json();
    userMessages.value = Array.isArray(data) ? data : [];

    // Notify listeners (e.g., InvestigatorDashboard) that messages were loaded.
    window.dispatchEvent(new CustomEvent('messages-loaded', { detail: userMessages.value }));

    const unreadResp = await fetch(`${API_CONFIG.endpoints.messages}/unread-count`, {
      credentials: 'include',
      headers
    });
    if (!unreadResp.ok) {
      throw new Error(`Unread-count request failed (${unreadResp.status})`);
    }

    const unreadData = await unreadResp.json();
    unreadMessagesCount.value = Number(unreadData.unreadCount) || 0;
  } catch (err) {
    console.error('Error loading messages:', err);
  }
}

function goToProfile() {
  showProfileDropdown.value = false;
  router.push(userRole.value === 'researcher' ? '/researcher-profile' : '/profile');
}

function goToSettings() {
  showProfileDropdown.value = false;
  router.push('/settings');
}

interface Notification {
  _id: string;
  kind: string;
  title: string;
  body: string;
  readAt?: string;
  createdAt: string;
  caseId?: string;
  link?: string;
}

const notifications = ref<Notification[]>([]);
const unreadNotificationCount = ref(0);
const notificationCount = computed(() => unreadNotificationCount.value);
const showNotificationsDropdown = ref(false);
let notificationTimer: ReturnType<typeof setInterval> | undefined;

function syncUiPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem('dess_settings') || '{}');
    showNotificationBadges.value = saved.showNotificationBadges !== false;
  } catch {
    showNotificationBadges.value = true;
  }
}

function handleSettingsUpdated() {
  syncUiPreferences();
}

function checkAuth() {
  const token = sessionStorage.getItem('dess_token');
  const user = sessionStorage.getItem('user');
  
  if (token && user) {
    isAuthenticated.value = true;
    try {
      const userData = JSON.parse(user);
      userName.value = userData.name || 'User';
      userRole.value = userData.role || '';
    } catch (e) {
      isAuthenticated.value = false;
    }
  } else {
    isAuthenticated.value = false;
  }
}

async function logout() {
  try {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
  } catch (e) {
    console.warn('Logout request failed', e);
  }
  sessionStorage.removeItem('dess_token');
  sessionStorage.removeItem('user');
  sessionStorage.removeItem('dess_user_role');
  notifications.value = [];
  unreadNotificationCount.value = 0;
  showMessagesModal.value = false;
  closeMobileNav();
  router.push('/');
}

async function openMessages() {
  closeMobileNav();
  showNotificationsDropdown.value = false;
  showProfileDropdown.value = false;
  await router.push('/messages');
}

function closeMessages() {
  showMessagesModal.value = false;
}

function showCreateCaseModal() {
  closeMobileNav();
  showNotificationsDropdown.value = false;
  showProfileDropdown.value = false;
  router.push({ path: '/archives', query: { createCase: 'true' } });
}

function formatTime(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - dateObj.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  
  return dateObj.toLocaleDateString();
}

function notifTypeClass(kind: string): string {
  if (kind.includes('DELETION') || kind === 'CASE_CLOSED') return 'warning';
  if (kind === 'EVIDENCE_UPLOAD' || kind === 'EVIDENCE_VISIBILITY') return 'success';
  if (kind === 'CASE_CHAT_MESSAGE') return 'info';
  return 'info';
}

async function loadNotifications() {
  if (!isAuthenticated.value) {
    notifications.value = [];
    unreadNotificationCount.value = 0;
    return;
  }
  try {
    const response = await axios.get('/api/notifications?limit=30', { headers: { Authorization: `Bearer ${getToken()}` }, withCredentials: true });
    notifications.value = response.data.notifications || [];
    unreadNotificationCount.value = response.data.unreadCount || 0;
  } catch (err) {
    console.error('Error loading notifications:', err);
  }
}

function toggleNotifications() {
  showNotificationsDropdown.value = !showNotificationsDropdown.value;
  showProfileDropdown.value = false;
  if (showNotificationsDropdown.value) void loadNotifications();
}

function toggleProfile() {
  showProfileDropdown.value = !showProfileDropdown.value;
  showNotificationsDropdown.value = false;
}

async function openNotification(notification: Notification) {
  if (!notification.readAt) {
    await axios.patch(`/api/notifications/${notification._id}/read`, {}, { headers: { Authorization: `Bearer ${getToken()}` } });
    notification.readAt = new Date().toISOString();
    unreadNotificationCount.value = Math.max(0, unreadNotificationCount.value - 1);
  }
  showNotificationsDropdown.value = false;
  closeMobileNav();
  if (notification.link) await router.push(notification.link);
}

async function dismissNotification(notification: Notification) {
  await axios.delete(`/api/notifications/${notification._id}`, { headers: { Authorization: `Bearer ${getToken()}` } });
  notifications.value = notifications.value.filter(item => item._id !== notification._id);
  if (!notification.readAt) unreadNotificationCount.value = Math.max(0, unreadNotificationCount.value - 1);
}

async function markAllNotificationsRead() {
  await axios.patch('/api/notifications/read-all', {}, { headers: { Authorization: `Bearer ${getToken()}` } });
  const readAt = new Date().toISOString();
  notifications.value = notifications.value.map(notification => ({ ...notification, readAt }));
  unreadNotificationCount.value = 0;
}

function goToProfileAndClose() {
  goToProfile();
  showProfileDropdown.value = false;
}

function goToSettingsAndClose() {
  goToSettings();
  showProfileDropdown.value = false;
}

function logoutAndClose() {
  logout();
  showProfileDropdown.value = false;
}

function closeDropdowns() {
  // Close Bootstrap dropdowns after navigation
  const dropdownElements = document.querySelectorAll('[data-bs-toggle="dropdown"]');
  dropdownElements.forEach((el: any) => {
    const instance = (window as any).bootstrap?.Dropdown?.getInstance(el);
    if (instance) {
      instance.hide();
    }
  });
}

// Expose helper functions for other views to use
(window as any).navLoadMessages = loadMessages;
(window as any).navOpenMessages = openMessages;
(window as any).getNavToken = getToken;
(window as any).navLogout = logout;
(window as any).navGoToProfile = goToProfile;
(window as any).navGoToSettings = goToSettings;

onMounted(() => {
  checkAuth();
  syncUiPreferences();
  window.addEventListener('dess-settings-updated', handleSettingsUpdated);
  void loadNotifications();
  notificationTimer = setInterval(() => { void loadNotifications(); }, 60000);
  document.addEventListener('click', handleClickOutside);
});

onBeforeUnmount(() => {
  if (notificationTimer) clearInterval(notificationTimer);
  window.removeEventListener('dess-settings-updated', handleSettingsUpdated);
  document.removeEventListener('click', handleClickOutside);
});

function handleClickOutside(event: MouseEvent) {
  const target = event.target as HTMLElement;
  const navEl = document.querySelector('.navbar');
  if (navEl && !navEl.contains(target)) {
    showNotificationsDropdown.value = false;
    showProfileDropdown.value = false;
    closeMobileNav();
  }
}

watch(() => route.path, () => {
  closeMobileNav();
  checkAuth();
  if (isAuthenticated.value) void loadNotifications();
});

</script>

<style scoped>
.navbar {
  background: linear-gradient(135deg, var(--dess-navy-900) 0%, var(--dess-navy-950) 100%) !important;
  border-bottom: 2px solid var(--dess-navy-800);
}

.navbar-brand {
  font-size: 1.5rem;
  color: var(--dess-cyan-400) !important;
}

.navbar-brand i {
  margin-right: 0.5rem;
}

.nav-link {
  color: #e0e0e0 !important;
  transition: all 0.3s ease;
  font-weight: 500;
  border-radius: 0.5rem;
  padding: 0.5rem 1rem !important;
}

.nav-link:hover {
  color: var(--dess-cyan-400) !important;
  background-color: rgba(0, 212, 255, 0.1);
}

.nav-link.active {
  color: var(--dess-cyan-400) !important;
  background-color: rgba(0, 212, 255, 0.2);
  border-bottom: 2px solid var(--dess-cyan-400);
}

.dropdown-menu {
  background: linear-gradient(135deg, var(--dess-navy-900) 0%, var(--dess-navy-950) 100%);
  border: 1px solid var(--dess-navy-800);
  border-radius: 0.75rem;
  min-width: 300px;
}

.notification-dropdown {
  min-width: 350px;
  max-height: 400px;
  overflow-y: auto;
}

.notification-dropdown .dropdown-item {
  white-space: normal;
  border-bottom: 1px solid var(--dess-navy-800);
  padding: 0.75rem;
}

.notification-dropdown .dropdown-item:hover {
  background-color: rgba(0, 212, 255, 0.1);
}

.notification-menu-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.7rem 0.8rem;
  border-bottom: 1px solid var(--dess-navy-800);
  color: #e7f2ff;
  font-size: 0.78rem;
}

.notification-menu-heading button {
  padding: 0;
  border: 0;
  color: #74c8ff;
  background: transparent;
  cursor: pointer;
  font-size: 0.68rem;
}

.notification-menu-item {
  display: flex;
  align-items: stretch;
  border-bottom: 1px solid var(--dess-navy-800);
}

.notification-open {
  display: flex;
  min-width: 0;
  flex: 1;
  align-items: flex-start;
  gap: 0.55rem;
  padding: 0.7rem 0.6rem 0.7rem 0.8rem;
  border: 0;
  color: #c4d8ec;
  text-align: left;
  background: transparent;
  cursor: pointer;
}

.notification-open:hover,
.notification-open.unread { background: rgba(0, 110, 190, 0.12); }
.notification-indicator { width: 7px; height: 7px; flex: 0 0 7px; margin-top: 0.23rem; border-radius: 50%; background: #64bfff; }
.notification-success { background: #06d6a0; }
.notification-warning { background: #ffc96a; }
.notification-info { background: #64bfff; }
.notification-content { display: grid; min-width: 0; gap: 0.18rem; }
.notification-content strong { color: #e5f1ff; font-size: 0.68rem; }
.notification-content small { display: -webkit-box; overflow: hidden; color: #a4bad0; font-size: 0.63rem; line-height: 1.35; line-clamp: 2; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.notification-content time { color: #7997b5; font-size: 0.58rem; }
.notification-dismiss { width: 30px; flex: 0 0 30px; border: 0; color: #809bb5; background: transparent; cursor: pointer; font-size: 0.62rem; }
.notification-dismiss:hover { color: #ff9a9a; }

.profile-dropdown {
  min-width: 280px;
}

.dropdown-header {
  color: var(--dess-cyan-400);
  font-weight: 600;
}

.dropdown-item {
  color: #e0e0e0;
  transition: all 0.2s ease;
}

.dropdown-item:hover {
  background-color: rgba(0, 212, 255, 0.1);
  color: var(--dess-cyan-400);
}

.dropdown-item.text-danger:hover {
  background-color: rgba(220, 38, 38, 0.1);
  color: #ff6b6b;
}

.dropdown-divider {
  border-color: var(--dess-navy-800);
}

.btn-outline-light {
  border-color: #e0e0e0;
  color: #e0e0e0;
}

.btn-outline-light:hover {
  background-color: rgba(0, 212, 255, 0.1);
  border-color: var(--dess-cyan-400);
  color: var(--dess-cyan-400);
}

.btn-success {
  background: linear-gradient(135deg, var(--dess-teal-500) 0%, var(--dess-teal-600) 100%);
  border: none;
}

.btn-success:hover {
  background: linear-gradient(135deg, #0f8f86 0%, #0b706d 100%);
}

.vr {
  height: 1.5rem;
  background-color: var(--dess-navy-800);
}

.navbar-toggler {
  border-color: var(--dess-cyan-400);
}

.navbar-toggler:focus {
  box-shadow: 0 0 0 0.25rem rgba(56, 189, 248, 0.25);
}

.badge {
  font-size: 0.65rem;
  padding: 0.35rem 0.5rem;
}

.modal {
  display: block;
  position: fixed;
  z-index: 1050;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  overflow: auto;
}

.text-success {
  color: var(--dess-teal-300) !important;
}

.text-warning {
  color: #f59e0b !important;
}

.text-danger {
  color: #ef4444 !important;
}

.text-info {
  color: #06b6d4 !important;
}

@media (max-width: 991.98px) {
  .navbar-collapse.show { display: block; }
  .navbar-collapse { padding: 10px 0 14px; }
  .navbar-nav { align-items: stretch !important; }
  .navbar-nav > .nav-item { width: 100%; }
  .navbar-nav > .nav-item > .btn,
  .navbar-nav > .nav-item .position-relative > .btn {
    display: flex;
    width: 100%;
    min-height: 44px;
    align-items: center;
    justify-content: flex-start;
    text-align: left;
  }
  .nav-link { padding: 0.75rem 0 !important; }
  .navbar-nav .vr { display: none; }
  .notification-dropdown,.profile-dropdown {
    position: static !important;
    right: auto !important;
    width: 100%;
    max-width: 100%;
    max-height: 48vh;
    overflow-y: auto;
    margin: 7px 0 10px;
  }
  .dropdown-menu { min-width: 0; }
  .notification-menu-item { min-width: 0; }
}
.dess-brand { display: inline-flex; align-items: center; padding-top: .2rem; padding-bottom: .2rem; }
.repository-brand { display: inline-flex; align-items: center; gap: 10px; color: #e8f5ff; font-size: 1rem; letter-spacing: .08em; font-weight: 500; white-space: nowrap; }
.repository-brand i { color: #69d6cf; font-size: 1.65rem; }
.repository-brand strong { color: #69d6cf; font-weight: 800; }
.dess-brand-logo { display: block; width: 190px; max-width: 42vw; height: 48px; object-fit: contain; object-position: left center; }
@media (max-width: 575px) { .dess-brand-logo { width: 158px; height: 42px; } }
</style>
