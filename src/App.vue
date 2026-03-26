<script setup lang="ts">
import { ref, computed } from "vue";
import { useUsage } from "./composables/useUsage";
import type { LimitItem } from "./types/usage";

const {
  token,
  data,
  loading,
  error,
  lastUpdated,
  autoPoll,
  refreshing,
  saveToken,
  fetchUsage,
  manualRefresh,
  togglePolling,
} = useUsage();

const showTokenInput = ref(false);
const tempToken = ref("");

function openTokenInput() {
  tempToken.value = token.value;
  showTokenInput.value = true;
}

function applyToken() {
  saveToken(tempToken.value.trim());
  showTokenInput.value = false;
  fetchUsage();
}

const timeLimit = computed(() =>
  data.value?.limits.find((l: LimitItem) => l.type === "TIME_LIMIT")
);

const tokenLimit = computed(() =>
  data.value?.limits.find((l: LimitItem) => l.type === "TOKENS_LIMIT")
);

function formatCountdown(ms: number): string {
  const now = Date.now();
  const diff = ms - now;
  if (diff <= 0) return "即将重置";
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(
    s
  ).padStart(2, "0")}`;
}

function formatTime(date: Date | null): string {
  if (!date) return "--:--:--";
  return date.toLocaleTimeString("zh-CN", { hour12: false });
}

const circumference = 2 * Math.PI * 54;

function dashOffset(percent: number): number {
  return circumference - (percent / 100) * circumference;
}

const modelLabels: Record<string, string> = {
  "search-prime": "Search",
  "web-reader": "Web Reader",
  zread: "ZRead",
};

const levelColors: Record<string, { bg: string; text: string }> = {
  pro: { bg: "linear-gradient(135deg, #667eea, #764ba2)", text: "#fff" },
  free: { bg: "#f0f0f0", text: "#666" },
};
</script>

<template>
  <div class="app" :class="{ refreshing }">
    <!-- Header -->
    <header class="header">
      <div class="header-left">
        <button class="icon-btn" title="设置 Token" @click="openTokenInput">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </button>
        <h1 class="title">BigMode Usage</h1>
        <span
          v-if="data"
          class="level-badge"
          :style="{
            background: levelColors[data.level]?.bg || '#f0f0f0',
            color: levelColors[data.level]?.text || '#666',
          }"
        >
          {{ data.level.toUpperCase() }}
        </span>
      </div>
      <div class="header-right">
        <span class="poll-status" :class="{ active: autoPoll }">
          <span class="poll-dot"></span>
          {{ autoPoll ? "自动刷新" : "已暂停" }}
        </span>
        <button
          class="icon-btn poll-toggle"
          :title="autoPoll ? '暂停自动刷新' : '开启自动刷新'"
          @click="togglePolling"
        >
          <svg v-if="autoPoll" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="6" y="4" width="4" height="16" />
            <rect x="14" y="4" width="4" height="16" />
          </svg>
          <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
        </button>
        <button
          class="icon-btn refresh-btn"
          :class="{ spinning: loading }"
          title="手动刷新"
          @click="manualRefresh"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
        </button>
      </div>
    </header>

    <!-- Token setup prompt -->
    <div v-if="!token" class="setup-card">
      <div class="setup-icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#667eea" stroke-width="1.5">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </div>
      <h2>设置 API Token</h2>
      <p>请输入你的 BigMode API Token 以查看用量信息</p>
      <div class="token-row">
        <input
          v-model="tempToken"
          type="password"
          placeholder="粘贴你的 Token..."
          class="token-input"
          @keyup.enter="applyToken"
        />
        <button class="btn-primary" @click="applyToken">连接</button>
      </div>
    </div>

    <!-- Token modal -->
    <Teleport to="body">
      <div v-if="showTokenInput" class="modal-overlay" @click.self="showTokenInput = false">
        <div class="modal">
          <h3>API Token</h3>
          <input
            v-model="tempToken"
            type="password"
            placeholder="粘贴你的 Token..."
            class="token-input"
            @keyup.enter="applyToken"
          />
          <div class="modal-actions">
            <button class="btn-ghost" @click="showTokenInput = false">取消</button>
            <button class="btn-primary" @click="applyToken">保存</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Error -->
    <div v-if="error" class="error-bar">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="15" y1="9" x2="9" y2="15" />
        <line x1="9" y1="9" x2="15" y2="15" />
      </svg>
      {{ error }}
    </div>

    <!-- Dashboard -->
    <main v-if="data" class="dashboard">
      <div class="cards">
        <!-- Time Limit Card -->
        <div v-if="timeLimit" class="card" style="--accent: #667eea; --accent-light: #667eea22">
          <div class="card-header">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span class="card-title">调用次数</span>
          </div>

          <div class="card-body">
            <div class="ring-container">
              <svg class="ring" viewBox="0 0 120 120">
                <circle class="ring-bg" cx="60" cy="60" r="54" />
                <circle
                  class="ring-progress"
                  cx="60" cy="60" r="54"
                  :stroke-dasharray="circumference"
                  :stroke-dashoffset="dashOffset(timeLimit.percentage)"
                />
              </svg>
              <div class="ring-text">
                <span class="ring-value">{{ timeLimit.percentage }}</span>
                <span class="ring-unit">%</span>
              </div>
            </div>

            <div class="stats">
              <div class="stat-row">
                <span class="stat-label">已用</span>
                <span class="stat-value">{{ timeLimit.currentValue }}</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">总量</span>
                <span class="stat-value dim">{{ timeLimit.usage }}</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">剩余</span>
                <span class="stat-value green">{{ timeLimit.remaining }}</span>
              </div>
            </div>
          </div>

          <!-- Usage details -->
          <div v-if="timeLimit.usageDetails?.length" class="usage-details">
            <div class="detail-title">明细</div>
            <div
              v-for="d in timeLimit.usageDetails"
              :key="d.modelCode"
              class="detail-row"
            >
              <span class="detail-name">{{ modelLabels[d.modelCode] || d.modelCode }}</span>
              <div class="detail-bar-wrap">
                <div
                  class="detail-bar"
                  :style="{ width: timeLimit.currentValue ? (d.usage / timeLimit.currentValue * 100) + '%' : '0%' }"
                />
              </div>
              <span class="detail-count">{{ d.usage }}</span>
            </div>
          </div>

          <div class="card-footer">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
            <span>重置于 {{ formatCountdown(timeLimit.nextResetTime) }}</span>
          </div>
        </div>

        <!-- Token Limit Card -->
        <div v-if="tokenLimit" class="card" style="--accent: #f093fb; --accent-light: #f093fb22">
          <div class="card-header">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span class="card-title">Token 用量</span>
          </div>

          <div class="card-body">
            <div class="ring-container">
              <svg class="ring" viewBox="0 0 120 120">
                <circle class="ring-bg" cx="60" cy="60" r="54" />
                <circle
                  class="ring-progress"
                  cx="60" cy="60" r="54"
                  :stroke-dasharray="circumference"
                  :stroke-dashoffset="dashOffset(tokenLimit.percentage)"
                />
              </svg>
              <div class="ring-text">
                <span class="ring-value">{{ tokenLimit.percentage }}</span>
                <span class="ring-unit">%</span>
              </div>
            </div>

            <div class="stats">
              <div class="stat-row">
                <span class="stat-label">用量</span>
                <span class="stat-value">{{ tokenLimit.percentage }}%</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">额度</span>
                <span class="stat-value dim">{{ tokenLimit.unit }} × {{ tokenLimit.number }}M</span>
              </div>
            </div>
          </div>

          <div class="card-footer">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
            <span>重置于 {{ formatCountdown(tokenLimit.nextResetTime) }}</span>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="footer">
        <span v-if="lastUpdated">
          最后更新 {{ formatTime(lastUpdated) }}
        </span>
        <span v-else class="dim">等待数据...</span>
        <span v-if="autoPoll" class="dim">· 每 10s 自动刷新</span>
      </div>
    </main>

    <!-- Loading skeleton -->
    <main v-if="loading && !data" class="dashboard">
      <div class="cards">
        <div class="card skeleton" v-for="i in 2" :key="i">
          <div class="skeleton-bar w60"></div>
          <div class="skeleton-circle"></div>
          <div class="skeleton-bar w80"></div>
          <div class="skeleton-bar w40"></div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
/* ── Layout ─────────────────────────────── */
.app {
  min-height: 100vh;
  background: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI",
    Roboto, sans-serif;
  color: #1a1a2e;
  transition: opacity 0.2s;
}
.app.refreshing {
  animation: flash 0.4s ease;
}
@keyframes flash {
  0% { opacity: 1; }
  30% { opacity: 0.7; }
  100% { opacity: 1; }
}

/* ── Header ─────────────────────────────── */
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 32px 0;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.title {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
  letter-spacing: -0.3px;
}
.level-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 20px;
  letter-spacing: 0.5px;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.poll-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #999;
  margin-right: 8px;
}
.poll-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ccc;
  transition: background 0.3s;
}
.poll-status.active .poll-dot {
  background: #4ade80;
  animation: pulse-dot 2s ease infinite;
}
@keyframes pulse-dot {
  0%, 100% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.5); }
  50% { box-shadow: 0 0 0 4px rgba(74, 222, 128, 0); }
}
.icon-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid #eee;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #666;
  transition: all 0.2s;
  padding: 0;
  box-shadow: none;
}
.icon-btn:hover {
  border-color: #667eea;
  color: #667eea;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.15);
}
.refresh-btn.spinning svg {
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ── Setup Card ─────────────────────────── */
.setup-card {
  max-width: 400px;
  margin: 80px auto 0;
  text-align: center;
  animation: fadeUp 0.5s ease;
}
.setup-icon {
  margin-bottom: 16px;
}
.setup-card h2 {
  font-size: 18px;
  margin: 0 0 8px;
}
.setup-card p {
  font-size: 13px;
  color: #888;
  margin: 0 0 24px;
}
.token-row {
  display: flex;
  gap: 8px;
}
.token-input {
  flex: 1;
  padding: 10px 14px;
  border: 1.5px solid #e0e0e0;
  border-radius: 10px;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s;
  color: #1a1a2e;
  background: #fafafa;
  box-shadow: none;
}
.token-input:focus {
  border-color: #667eea;
  background: #fff;
}
.btn-primary {
  padding: 10px 20px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: none;
}
.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}
.btn-ghost {
  padding: 10px 20px;
  border: 1.5px solid #e0e0e0;
  border-radius: 10px;
  background: #fff;
  color: #666;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: none;
}
.btn-ghost:hover {
  border-color: #ccc;
}

/* ── Modal ──────────────────────────────── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  animation: fadeIn 0.2s ease;
}
.modal {
  background: #fff;
  border-radius: 16px;
  padding: 28px;
  width: 380px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  animation: scaleIn 0.25s ease;
}
.modal h3 {
  margin: 0 0 16px;
  font-size: 16px;
}
.modal .token-input {
  width: 100%;
  margin-bottom: 16px;
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

/* ── Error ──────────────────────────────── */
.error-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 16px 32px;
  padding: 10px 16px;
  background: #fff1f0;
  border: 1px solid #ffa39e;
  border-radius: 10px;
  color: #cf1322;
  font-size: 13px;
  animation: fadeUp 0.3s ease;
}

/* ── Dashboard ──────────────────────────── */
.dashboard {
  padding: 24px 32px 32px;
  animation: fadeUp 0.4s ease;
}
.cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

/* ── Card ───────────────────────────────── */
.card {
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 16px;
  padding: 24px;
  transition: all 0.3s ease;
  animation: fadeUp 0.5s ease backwards;
}
.card:nth-child(1) { animation-delay: 0.05s; }
.card:nth-child(2) { animation-delay: 0.15s; }
.card:hover {
  border-color: var(--accent-light, #f0f0f0);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.06);
  transform: translateY(-2px);
}
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
}
.card-title {
  font-size: 14px;
  font-weight: 600;
  color: #555;
}
.card-body {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 20px;
}

/* ── Ring Progress ──────────────────────── */
.ring-container {
  position: relative;
  width: 120px;
  height: 120px;
  flex-shrink: 0;
}
.ring {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}
.ring-bg {
  fill: none;
  stroke: #f5f5f5;
  stroke-width: 8;
}
.ring-progress {
  fill: none;
  stroke: var(--accent);
  stroke-width: 8;
  stroke-linecap: round;
  transition: stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1);
}
.ring-text {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
}
.ring-value {
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -1px;
  color: var(--accent);
}
.ring-unit {
  font-size: 18px;
  font-weight: 600;
  color: #aaa;
  margin-left: 2px;
  line-height: 1;
  align-self: center;
}

/* ── Stats ──────────────────────────────── */
.stats {
  flex: 1;
}
.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
}
.stat-row + .stat-row {
  border-top: 1px solid #f8f8f8;
}
.stat-label {
  font-size: 13px;
  color: #999;
}
.stat-value {
  font-size: 15px;
  font-weight: 700;
  color: #1a1a2e;
  font-variant-numeric: tabular-nums;
}
.stat-value.dim { color: #bbb; }
.stat-value.green { color: #4ade80; }

/* ── Usage Details ──────────────────────── */
.usage-details {
  border-top: 1px solid #f5f5f5;
  padding-top: 16px;
}
.detail-title {
  font-size: 12px;
  font-weight: 600;
  color: #bbb;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 10px;
}
.detail-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}
.detail-name {
  font-size: 12px;
  color: #888;
  width: 80px;
  flex-shrink: 0;
}
.detail-bar-wrap {
  flex: 1;
  height: 6px;
  background: #f5f5f5;
  border-radius: 3px;
  overflow: hidden;
}
.detail-bar {
  height: 100%;
  background: var(--accent);
  border-radius: 3px;
  transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 2px;
}
.detail-count {
  font-size: 12px;
  font-weight: 700;
  color: #555;
  width: 28px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

/* ── Card Footer ────────────────────────── */
.card-footer {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #f8f8f8;
  font-size: 12px;
  color: #bbb;
}

/* ── Footer ─────────────────────────────── */
.footer {
  text-align: center;
  margin-top: 24px;
  font-size: 12px;
  color: #ccc;
}
.dim { color: #ccc; }

/* ── Skeleton ───────────────────────────── */
.skeleton .skeleton-bar {
  height: 14px;
  border-radius: 6px;
  background: linear-gradient(90deg, #f5f5f5 25%, #eee 50%, #f5f5f5 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  margin-bottom: 12px;
}
.skeleton .skeleton-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(90deg, #f5f5f5 25%, #eee 50%, #f5f5f5 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  margin: 16px auto;
}
.w60 { width: 60%; }
.w80 { width: 80%; }
.w40 { width: 40%; }
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* ── Animations ─────────────────────────── */
@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>

<style>
/* Global reset */
*, *::before, *::after {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 0;
  background: #ffffff;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
</style>
