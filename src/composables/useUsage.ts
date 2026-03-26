import { ref, onMounted, onUnmounted } from "vue";
import type { UsageData } from "../types/usage";

const API_URL = "https://bigmodel.cn/api/monitor/usage/quota/limit";

export function useUsage() {
  const token = ref(localStorage.getItem("bigmode_token") || "");
  const data = ref<UsageData | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const lastUpdated = ref<Date | null>(null);
  const autoPoll = ref(true);
  const refreshing = ref(false);

  let timer: ReturnType<typeof setInterval> | null = null;

  function saveToken(t: string) {
    token.value = t;
    localStorage.setItem("bigmode_token", t);
  }

  async function fetchUsage() {
    if (!token.value) {
      error.value = "请先设置 API Token";
      return;
    }
    loading.value = true;
    error.value = null;
    try {
      const res = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${token.value}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.code !== 200) throw new Error(json.msg || "请求失败");
      data.value = json.data;
      lastUpdated.value = new Date();
    } catch (e: any) {
      error.value = e.message || "网络错误";
    } finally {
      loading.value = false;
    }
  }

  async function manualRefresh() {
    refreshing.value = true;
    await fetchUsage();
    setTimeout(() => (refreshing.value = false), 600);
  }

  function startPolling() {
    stopPolling();
    if (!autoPoll.value) return;
    timer = setInterval(() => fetchUsage(), 10_000);
  }

  function stopPolling() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function togglePolling() {
    autoPoll.value = !autoPoll.value;
    if (autoPoll.value) {
      startPolling();
    } else {
      stopPolling();
    }
  }

  onMounted(() => {
    if (token.value) {
      fetchUsage().then(startPolling);
    }
  });

  onUnmounted(stopPolling);

  return {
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
  };
}
