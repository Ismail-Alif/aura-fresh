<script>
  import { onMount, onDestroy } from "svelte";
  import {
    Phone,
    MapPin,
    Clock,
    ShieldCheck,
    ShieldAlert,
    Loader2,
    Copy,
    Check,
    RefreshCw,
    Search,
    LogOut,
    Settings,
    ChevronDown,
    ChevronUp,
    ExternalLink,
    Truck,
    Sparkles,
    Archive,
    BarChart2,
    X,
    PhoneCall,
    Zap,
  } from "lucide-svelte";
  import { navigate } from "../lib/router";

  const STATUS_CONFIG = {
    in_review: {
      label: "In Review",
      badge: "bg-blue-500/10 text-blue-400 border-blue-500/25",
      bg: "bg-blue-500",
      dot: "bg-blue-400",
    },
    confirmed: {
      label: "Confirmed",
      badge: "bg-indigo-500/10 text-indigo-400 border-indigo-500/25",
      bg: "bg-indigo-500",
      dot: "bg-indigo-400",
    },
    processing: {
      label: "Processing",
      badge: "bg-purple-500/10 text-purple-400 border-purple-500/25",
      bg: "bg-purple-500",
      dot: "bg-purple-400",
    },
    delivered: {
      label: "Delivered",
      badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
      bg: "bg-emerald-500",
      dot: "bg-emerald-400",
    },
    hold: {
      label: "Hold",
      badge: "bg-amber-500/10 text-amber-400 border-amber-500/25",
      bg: "bg-amber-500",
      dot: "bg-amber-400",
    },
    cancelled: {
      label: "Cancelled",
      badge: "bg-red-500/10 text-red-400 border-red-500/25",
      bg: "bg-red-500",
      dot: "bg-red-400",
    },
    pending: {
      label: "Pending",
      badge: "bg-orange-500/10 text-orange-400 border-orange-500/25",
      bg: "bg-orange-500",
      dot: "bg-orange-400",
    },
    archived: {
      label: "Archived",
      badge: "bg-gray-500/10 text-gray-400 border-gray-500/25",
      bg: "bg-gray-500",
      dot: "bg-gray-400",
    },
  };

  function formatBengaliDate(isoString) {
    if (!isoString) return "";
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("bn-BD", {
        timeZone: "Asia/Dhaka",
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return isoString;
    }
  }

  function formatRelativeTime(isoString) {
    try {
      const d = new Date(isoString);
      const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
      if (diffSec < 60) return "এইমাত্র";
      const diffMin = Math.floor(diffSec / 60);
      if (diffMin < 60) return `${diffMin} মিনিট আগে`;
      const diffHours = Math.floor(diffMin / 60);
      if (diffHours < 24) return `${diffHours} ঘণ্টা আগে`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays} দিন আগে`;
    } catch {
      return "";
    }
  }

  function formatOrderTime(isoString) {
    try {
      return new Date(isoString).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return "";
    }
  }

  // Authentication State
  let authLoading = true;
  let currentUser = null;

  // Orders State
  let orders = [];
  let total = 0;
  let todayCount = 0;
  let todayRevenue = 0;
  let totalRevenue = 0;
  let statusCounts = {
    all: 0,
    pending: 0,
    in_review: 0,
    confirmed: 0,
    processing: 0,
    delivered: 0,
    cancelled: 0,
    hold: 0,
    archived: 0,
    suspected_fraud: 0,
  };

  // Query Filters
  let statusFilter = "all";
  let searchTerm = "";
  let page = 1;
  const limit = 50;
  let loadingOrders = false;

  // UI State
  let expandedOrders = {};
  let fraudLoadingPhones = {};
  let fraudStatsMap = {};
  let copiedId = null;
  let actionLoadingMap = {};

  // Modals
  let showSettingsModal = false;
  let showAdStatsModal = false;
  let systemSettings = {
    courier_mode: "auto_failover",
    capi_enabled: true,
    pixel_enabled: true,
  };
  let savingSettings = false;
  let adStatsData = null;
  let loadingAdStats = false;

  // Toast / Status Message
  let toastMessage = null;
  let toastTimer = null;
  let searchDebounceTimer = null;

  $: filterTabs = [
    {
      key: "all",
      label: "সব অর্ডার",
      count: statusCounts.all || total,
      color: "text-gray-300 border-white/10 bg-white/5",
    },
    {
      key: "in_review",
      label: "ইন-রিভিউ",
      count: statusCounts.in_review,
      color: "text-blue-400 border-blue-500/25 bg-blue-500/10",
    },
    {
      key: "confirmed",
      label: "কনফার্মড",
      count: statusCounts.confirmed,
      color: "text-indigo-400 border-indigo-500/25 bg-indigo-500/10",
    },
    {
      key: "delivered",
      label: "ডেলিভার্ড",
      count: statusCounts.delivered,
      color: "text-emerald-400 border-emerald-500/25 bg-emerald-500/10",
    },
    {
      key: "hold",
      label: "হোল্ড",
      count: statusCounts.hold,
      color: "text-amber-400 border-amber-500/25 bg-amber-500/10",
    },
    {
      key: "cancelled",
      label: "ক্যানসেল্ড",
      count: statusCounts.cancelled,
      color: "text-red-400 border-red-500/25 bg-red-500/10",
    },
    {
      key: "suspected_fraud",
      label: "সন্দেহজনক",
      count: statusCounts.suspected_fraud,
      color: "text-rose-400 border-rose-500/25 bg-rose-500/10",
    },
    {
      key: "archived",
      label: "আর্কাইভড",
      count: statusCounts.archived,
      color: "text-gray-400 border-gray-500/25 bg-gray-500/10",
    },
  ];

  function showToast(msg) {
    toastMessage = msg;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastMessage = null;
    }, 3500);
  }

  function getAuthHeaders() {
    if (typeof window === "undefined") return {};
    const t = localStorage.getItem("aurafresh_admin_token");
    return t ? { Authorization: `Bearer ${t}` } : {};
  }

  function getFraudData(order) {
    if (fraudStatsMap[order.phone]) return fraudStatsMap[order.phone];
    if (typeof order.courierSuccessCount === "number") {
      return {
        successCount: order.courierSuccessCount,
        cancelCount: order.courierCancelCount ?? 0,
        volumeBand: order.volumeBand,
        volumeRange: order.volumeRange,
      };
    }
    return null;
  }

  async function fetchOrders() {
    if (authLoading) return;
    loadingOrders = true;
    try {
      const params = new URLSearchParams();
      if (statusFilter && statusFilter !== "all") {
        params.append("status", statusFilter);
      }
      if (searchTerm.trim()) {
        params.append("search", searchTerm.trim());
      }
      params.append("page", String(page));
      params.append("limit", String(limit));

      const res = await fetch(`/api/dashboard/orders?${params.toString()}`, {
        headers: getAuthHeaders(),
      });
      if (res.status === 401) {
        navigate("/dashboard/login", { replace: true });
        return;
      }
      if (res.ok) {
        const data = await res.json();
        orders = data.orders || [];
        total = data.total || 0;
        if (data.statusCounts) statusCounts = data.statusCounts;
        if (typeof data.todayCount === "number") todayCount = data.todayCount;
        if (typeof data.todayRevenue === "number") todayRevenue = data.todayRevenue;
        if (typeof data.totalRevenue === "number") totalRevenue = data.totalRevenue;
      } else {
        showToast("অর্ডার ডাটা ফেচ করতে সমস্যা হয়েছে");
      }
    } catch (err) {
      console.error(err);
      showToast("নেটওয়ার্ক ত্রুটি, পুনরায় চেষ্টা করুন");
    } finally {
      loadingOrders = false;
    }
  }

  function scheduleOrdersFetch(delay = 300) {
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      fetchOrders();
    }, delay);
  }

  function selectStatusFilter(nextStatus) {
    statusFilter = nextStatus;
    page = 1;
    scheduleOrdersFetch(0);
  }

  function handleSearchInput() {
    page = 1;
    scheduleOrdersFetch(300);
  }

  function resetFilters() {
    searchTerm = "";
    statusFilter = "all";
    page = 1;
    scheduleOrdersFetch(0);
  }

  onMount(() => {
    fetch("/api/auth/me", { headers: getAuthHeaders() })
      .then((res) => {
        if (!res.ok) {
          navigate("/dashboard/login", { replace: true });
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!data) return;
        if (data.authenticated) {
          currentUser = data.user;
          authLoading = false;
          fetchOrders();
          fetch("/api/dashboard/settings", { headers: getAuthHeaders() })
            .then((res) => res.json())
            .then((data) => {
              const s = data?.settings || data;
              if (s && (typeof s.capi_enabled === "boolean" || typeof s.courier_mode === "string")) {
                systemSettings = {
                  courier_mode: s.courier_mode || "auto_failover",
                  capi_enabled: typeof s.capi_enabled === "boolean" ? s.capi_enabled : true,
                  pixel_enabled: typeof s.pixel_enabled === "boolean" ? s.pixel_enabled : true,
                };
              }
            })
            .catch(() => {});
        } else {
          navigate("/dashboard/login", { replace: true });
        }
      })
      .catch(() => {
        navigate("/dashboard/login", { replace: true });
      });
  });

  onDestroy(() => {
    if (toastTimer) clearTimeout(toastTimer);
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  });

  async function handleStatusChange(id, newStatus) {
    actionLoadingMap = { ...actionLoadingMap, [id]: true };
    try {
      const res = await fetch("/api/dashboard/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`স্ট্যাটাস পরিবর্তিত হয়েছে: ${newStatus}`);
        orders = orders.map((o) =>
          o.id === id || o._id === id ? { ...o, status: newStatus } : o
        );
        fetchOrders();
      } else {
        showToast(data.error || "স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে");
      }
    } catch {
      showToast("স্ট্যাটাস আপডেট ব্যর্থ হয়েছে");
    } finally {
      actionLoadingMap = { ...actionLoadingMap, [id]: false };
    }
  }

  async function handlePhoneConfirmToggle(id) {
    const key = `phone_${id}`;
    actionLoadingMap = { ...actionLoadingMap, [key]: true };
    try {
      const res = await fetch(`/api/dashboard/orders/${id}/confirm-phone`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const confirmed = data.order?.isPhoneConfirmed;
        showToast(
          confirmed
            ? "ফোন নম্বর নিশ্চিত করা হয়েছে ✅"
            : "ফোন নিশ্চিতকরণ বাতিল করা হয়েছে"
        );
        orders = orders.map((o) =>
          o.id === id || o._id === id ? { ...o, isPhoneConfirmed: confirmed } : o
        );
      }
    } catch {
      showToast("ফোন আপডেট ব্যর্থ হয়েছে");
    } finally {
      actionLoadingMap = { ...actionLoadingMap, [key]: false };
    }
  }

  async function handleRetryCourier(id) {
    const key = `courier_${id}`;
    actionLoadingMap = { ...actionLoadingMap, [key]: true };
    try {
      const res = await fetch(`/api/dashboard/orders/${id}/retry-courier`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      const cid = data.consignmentId || data.order?.consignmentId;
      const trk = data.trackingCode || data.order?.trackingCode;
      const st = data.status || data.order?.status;
      if (res.ok && cid) {
        showToast(`স্টেডফাস্টে পার্সেল বুকিং সফল: CN ${cid}`);
        orders = orders.map((o) =>
          o.id === id || o._id === id
            ? {
                ...o,
                consignmentId: String(cid),
                trackingCode: trk,
                status: st || o.status,
              }
            : o
        );
      } else {
        showToast(data.error || "কুরিয়ার পার্সেল তৈরি ব্যর্থ হয়েছে");
      }
    } catch {
      showToast("কুরিয়ার রিকোয়েস্ট ব্যর্থ হয়েছে");
    } finally {
      actionLoadingMap = { ...actionLoadingMap, [key]: false };
    }
  }

  async function handleRetryCapi(id) {
    const key = `capi_${id}`;
    actionLoadingMap = { ...actionLoadingMap, [key]: true };
    try {
      const res = await fetch(`/api/dashboard/orders/${id}/retry-capi`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast("মেটা সিএপিআই (Purchase) ইভেন্ট সফলভাবে পাঠানো হয়েছে 🚀");
        orders = orders.map((o) =>
          o.id === id || o._id === id
            ? {
                ...o,
                capiEventId: data.order?.capiEventId,
                capiLastError: null,
              }
            : o
        );
      } else {
        showToast(data.error || "মেটা সিএপিআই ইভেন্ট পাঠানো যায়নি");
      }
    } catch {
      showToast("মেটা সিএপিআই রিকোয়েস্ট ব্যর্থ হয়েছে");
    } finally {
      actionLoadingMap = { ...actionLoadingMap, [key]: false };
    }
  }

  async function handleArchiveToggle(id) {
    const key = `archive_${id}`;
    actionLoadingMap = { ...actionLoadingMap, [key]: true };
    try {
      const res = await fetch(`/api/dashboard/orders/${id}/archive`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const isArchived = data.order?.status === "archived";
        showToast(
          isArchived ? "অর্ডারটি আর্কাইভ করা হয়েছে" : "আর্কাইভ বাতিল করা হয়েছে"
        );
        orders = orders.map((o) =>
          o.id === id || o._id === id
            ? { ...o, status: data.order?.status || o.status }
            : o
        );
      }
    } catch {
      showToast("আর্কাইভ অপারেশন ব্যর্থ হয়েছে");
    } finally {
      actionLoadingMap = { ...actionLoadingMap, [key]: false };
    }
  }

  async function handleCheckFraud(phone) {
    if (!phone) return;
    fraudLoadingPhones = { ...fraudLoadingPhones, [phone]: true };
    try {
      const res = await fetch(
        `/api/dashboard/fraud-check/${encodeURIComponent(phone)}`,
        { headers: getAuthHeaders() }
      );
      const data = await res.json();
      const stats = data.stats || data;
      if (res.ok && data.success && typeof stats?.successCount === "number") {
        fraudStatsMap = { ...fraudStatsMap, [phone]: stats };
        showToast(
          `ভেরিফিকেশন সম্পন্ন: ${stats.successCount} ডেলিভারি / ${stats.cancelCount} ক্যানসেল`
        );
      } else {
        showToast("স্টেডফাস্ট ডাটা পাওয়া যায়নি");
      }
    } catch {
      showToast("ফ্রড ভেরিফিকেশন ব্যর্থ হয়েছে");
    } finally {
      fraudLoadingPhones = { ...fraudLoadingPhones, [phone]: false };
    }
  }

  function handleCopy(text, id) {
    if (!text) return;
    navigator.clipboard.writeText(text);
    copiedId = id;
    setTimeout(() => {
      if (copiedId === id) copiedId = null;
    }, 2000);
  }

  function toggleExpanded(id) {
    expandedOrders = { ...expandedOrders, [id]: !expandedOrders[id] };
  }

  async function handleLogout() {
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem("aurafresh_admin_token");
      }
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: getAuthHeaders(),
      });
    } finally {
      navigate("/dashboard/login");
    }
  }

  async function handleSaveSettings() {
    savingSettings = true;
    try {
      const res = await fetch("/api/dashboard/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(systemSettings),
      });
      if (res.ok) {
        showToast("সিস্টেম সেটিংস সফলভাবে সংরক্ষিত হয়েছে ✅");
        showSettingsModal = false;
      } else {
        showToast("সেটিংস সেভ করতে সমস্যা হয়েছে");
      }
    } catch {
      showToast("সেটিংস সেভ ব্যর্থ হয়েছে");
    } finally {
      savingSettings = false;
    }
  }

  async function handleOpenAdStats() {
    showAdStatsModal = true;
    loadingAdStats = true;
    try {
      const res = await fetch("/api/dashboard/ad-stats", {
        headers: getAuthHeaders(),
      });
      const raw = await res.json();
      const s = raw?.stats || raw;
      if (s) {
        const campaignMap = {};
        let adOrdersCount = typeof s.adOrders === "number" ? s.adOrders : 0;

        if (Array.isArray(s.campaigns)) {
          adOrdersCount = 0;
          for (const item of s.campaigns) {
            if (item?.campaignId) {
              const count = item?._count?.id ?? 0;
              campaignMap[item.campaignId] = count;
              adOrdersCount += count;
            }
          }
        } else if (s.campaigns && typeof s.campaigns === "object") {
          Object.assign(campaignMap, s.campaigns);
        }

        adStatsData = {
          totalOrders: s.totalOrders || 0,
          adOrders: adOrdersCount,
          regularOrders: s.regularOrders,
          newCustomerOrders: s.newCustomerOrders,
          fraudOrders: s.fraudOrders,
          campaigns: campaignMap,
        };
      } else {
        adStatsData = null;
      }
    } catch {
      showToast("অ্যাড পরিসংখ্যান লোড করা যায়নি");
    } finally {
      loadingAdStats = false;
    }
  }

  $: totalPages = Math.max(1, Math.ceil((total || 0) / limit));
</script>

{#if authLoading}
  <div
    class="min-h-screen w-full bg-[#0d111d] flex flex-col items-center justify-center gap-3"
  >
    <Loader2 class="w-8 h-8 text-emerald-400 animate-spin" />
    <span class="text-xs text-gray-400 font-mono">লগইন ভেরিফাই হচ্ছে...</span>
  </div>
{:else}
  <div
    class="min-h-screen bg-[#0b0f19] text-[#f3f4f6] selection:bg-emerald-500/30 selection:text-emerald-300"
  >
    <!-- Toast Notification Banner -->
    {#if toastMessage}
      <div
        class="fixed top-5 right-5 z-50 bg-[#161d30] border border-emerald-500/30 text-emerald-300 px-4 py-2.5 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2 backdrop-blur-md animate-fade-in"
      >
        <Sparkles class="w-4 h-4 text-emerald-400 shrink-0" />
        <span>{toastMessage}</span>
      </div>
    {/if}

    <!-- Main Container -->
    <div
      class="max-w-[1700px] mx-auto p-3 sm:p-5 lg:p-6 transition-all duration-300"
    >
      <!-- ==================== 1. Unified Header, Stats & Filters Container ==================== -->
      <div
        class="bg-[#161d30] border border-white/5 rounded-2xl p-4 sm:p-5 mb-5 shadow-xl flex flex-col gap-4 relative overflow-hidden"
      >
        <!-- Top Decorative Gradient Accent Bar -->
        <div
          class="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-emerald-500 via-teal-400 to-indigo-500"
        ></div>

        <!-- Top Bar: Title, Date, Live Counters & Action Buttons -->
        <div
          class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <!-- Left: Brand & Date -->
          <div>
            <div class="flex items-center gap-2.5">
              <div
                class="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-md shadow-emerald-500/20"
              >
                <ShieldCheck class="w-4 h-4 text-[#0b0f19]" />
              </div>
              <div>
                <h1
                  class="text-lg font-black text-white tracking-tight flex items-center gap-2"
                >
                  <span>Aura Fresh Orders Dashboard</span>
                  <span
                    class="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  >
                    Live
                  </span>
                </h1>
              </div>
            </div>
            <div
              class="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-gray-400 font-medium"
            >
              <span class="text-emerald-400 font-bold">
                {formatBengaliDate(new Date().toISOString())}
              </span>
              <span class="text-gray-600">•</span>
              <span>
                আজকের অর্ডার: <strong class="text-white">{todayCount}</strong> টি (৳{todayRevenue.toLocaleString()})
              </span>
              <span class="text-gray-600">•</span>
              <span>
                সর্বমোট: <strong class="text-white">{statusCounts.all || total}</strong> টি (৳{totalRevenue.toLocaleString()})
              </span>
              {#if currentUser}
                <span class="text-gray-600">•</span>
                <span class="text-gray-400 font-mono hidden sm:inline">
                  Admin: <strong class="text-emerald-300">{currentUser.email}</strong>
                </span>
              {/if}
            </div>
          </div>

          <!-- Right: Actions (Refresh, Ad Stats, Settings, Logout) -->
          <div class="flex items-center gap-2 self-end md:self-auto">
            <button
              on:click={fetchOrders}
              disabled={loadingOrders}
              title="রিফ্রেশ করুন"
              class="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 flex items-center justify-center transition shadow-sm cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                class={`w-4 h-4 ${loadingOrders ? "animate-spin text-emerald-400" : ""}`}
              />
            </button>

            <button
              on:click={handleOpenAdStats}
              title="মেটা অ্যাড পরিসংখ্যান"
              class="w-9 h-9 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 flex items-center justify-center transition shadow-sm cursor-pointer"
            >
              <BarChart2 class="w-4 h-4" />
            </button>

            <button
              on:click={() => (showSettingsModal = true)}
              title="সিস্টেম কুরিয়ার ও সিএপিআই সেটিংস"
              class="w-9 h-9 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 flex items-center justify-center transition shadow-sm cursor-pointer"
            >
              <Settings class="w-4 h-4" />
            </button>

            <button
              on:click={handleLogout}
              title="লগআউট করুন"
              class="w-9 h-9 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 flex items-center justify-center transition shadow-sm cursor-pointer"
            >
              <LogOut class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- Quick-Filter Metric Pills (Tabs) -->
        <div
          class="flex items-center gap-1.5 overflow-x-auto pb-1 pt-2 no-scrollbar text-xs font-semibold"
        >
          {#each filterTabs as tab (tab.key)}
            {@const active = statusFilter === tab.key}
            <button
              on:click={() => selectStatusFilter(tab.key)}
              class={`px-3 py-1.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? "bg-emerald-500 text-[#0b0f19] border-emerald-400 font-bold shadow-md shadow-emerald-500/20"
                  : `${tab.color} hover:bg-white/10`
              }`}
            >
              <span>{tab.label}</span>
              <span
                class={`text-[11px] px-1.5 py-0.5 rounded-md font-mono ${
                  active
                    ? "bg-black/20 text-black font-extrabold"
                    : "bg-black/30 text-white"
                }`}
              >
                {tab.count || 0}
              </span>
            </button>
          {/each}
        </div>

        <!-- Search & Filters Row -->
        <div
          class="flex flex-col sm:flex-row items-center gap-2.5 pt-2 border-t border-white/5"
        >
          <div class="relative w-full sm:flex-1">
            <Search
              class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
            />
            <input
              type="text"
              bind:value={searchTerm}
              on:input={handleSearchInput}
              placeholder="নাম, ফোন নম্বর (01...), কনসাইনমেন্ট আইডি দিয়ে খুঁজুন..."
              class="w-full pl-9 pr-8 py-2 bg-[#0d111d] border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 transition"
            />
            {#if searchTerm}
              <button
                on:click={() => {
                  searchTerm = "";
                  page = 1;
                  scheduleOrdersFetch(0);
                }}
                class="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white cursor-pointer"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            {/if}
          </div>

          <div class="flex items-center gap-2 w-full sm:w-auto">
            <div class="relative flex-1 sm:w-44">
              <select
                value={statusFilter}
                on:change={(e) => selectStatusFilter(e.currentTarget.value)}
                class="w-full appearance-none px-3 py-2 bg-[#0d111d] border border-white/10 rounded-xl text-xs text-white outline-none focus:border-emerald-500 transition cursor-pointer pr-8"
              >
                <option value="all">সব স্ট্যাটাস</option>
                <option value="in_review">In Review (রিভিউ)</option>
                <option value="confirmed">Confirmed (কনফার্মড)</option>
                <option value="delivered">Delivered (ডেলিভার্ড)</option>
                <option value="hold">Hold (হোল্ড)</option>
                <option value="cancelled">Cancelled (ক্যানসেল্ড)</option>
                <option value="suspected_fraud">Suspected Fraud (সন্দেহজনক)</option>
                <option value="archived">Archived (আর্কাইভ)</option>
              </select>
              <ChevronDown
                class="w-3.5 h-3.5 text-gray-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            </div>

            {#if searchTerm || statusFilter !== "all"}
              <button
                on:click={resetFilters}
                class="px-3 py-2 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white text-xs font-semibold rounded-xl border border-white/10 transition whitespace-nowrap cursor-pointer"
              >
                রিসেট
              </button>
            {/if}
          </div>
        </div>
      </div>

      <!-- ==================== 2. Orders Content (Table / Empty) ==================== -->
      {#if loadingOrders}
        <div
          class="bg-[#161d30] border border-white/5 rounded-2xl p-16 flex flex-col items-center justify-center gap-3"
        >
          <Loader2 class="w-8 h-8 text-emerald-400 animate-spin" />
          <span class="text-xs text-gray-400 font-mono">অর্ডার লোড হচ্ছে...</span>
        </div>
      {:else if orders.length === 0}
        <div
          class="bg-[#161d30] border border-white/5 rounded-2xl p-16 text-center"
        >
          <div
            class="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 mx-auto flex items-center justify-center text-gray-500 mb-3"
          >
            <Truck class="w-7 h-7" />
          </div>
          <h3 class="text-base font-bold text-white mb-1">
            কোনো অর্ডার পাওয়া যায়নি
          </h3>
          <p class="text-xs text-gray-400 max-w-sm mx-auto">
            {searchTerm || statusFilter !== "all"
              ? "বর্তমান ফিল্টার বা সার্চ দিয়ে কোনো অর্ডার পাওয়া যায়নি। ফিল্টার রিসেট করে দেখুন।"
              : "Aura Fresh ল্যান্ডিং পেজ থেকে নতুন কোনো অর্ডার আসলে তা স্বয়ংক্রিয়ভাবে এখানে চলে আসবে।"}
          </p>
        </div>
      {:else}
        <div
          class="bg-[#161d30] border border-white/5 rounded-2xl shadow-xl overflow-hidden"
        >
          <!-- Desktop Table View -->
          <div class="hidden lg:block overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr
                  class="border-b border-white/5 bg-black/20 text-[11px] font-bold uppercase tracking-wider text-gray-400"
                >
                  <th class="py-3.5 px-4">অর্ডার আইডি ও তারিখ</th>
                  <th class="py-3.5 px-4">গ্রাহকের তথ্য ও ফ্রড চেক</th>
                  <th class="py-3.5 px-4">পণ্য ও মূল্য</th>
                  <th class="py-3.5 px-4">স্টেডফাস্ট কুরিয়ার</th>
                  <th class="py-3.5 px-4">স্ট্যাটাস</th>
                  <th class="py-3.5 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-white/5 text-xs text-gray-300">
                {#each orders as order (order.id || order._id)}
                  {@const id = order.id || order._id}
                  {@const isExpanded = !!expandedOrders[id]}
                  {@const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.in_review}
                  {@const isActionLoading = !!actionLoadingMap[id]}
                  {@const phoneLoading = !!fraudLoadingPhones[order.phone]}
                  {@const fraudData = getFraudData(order)}

                  <tr
                    class={`hover:bg-white/[0.02] transition ${
                      isExpanded ? "bg-white/[0.02]" : ""
                    }`}
                  >
                    <!-- Col 1: Order ID & Date -->
                    <td class="py-3.5 px-4 align-top">
                      <div class="flex flex-col gap-1">
                        <span
                          class="font-mono text-emerald-400 font-bold text-[11px]"
                        >
                          #{id.slice(-8)}
                        </span>
                        <span
                          class="text-[11px] text-gray-400 flex items-center gap-1 font-mono"
                        >
                          <Clock class="w-3 h-3 text-gray-500 shrink-0" />
                          {formatRelativeTime(order.createdAt)}
                        </span>
                        <span class="text-[10px] text-gray-500 font-mono">
                          {formatOrderTime(order.createdAt)}
                        </span>
                      </div>
                    </td>

                    <!-- Col 2: Customer Info & Fraud Shield -->
                    <td class="py-3.5 px-4 align-top">
                      <div class="flex flex-col gap-1.5 max-w-xs">
                        <div class="flex items-center gap-2">
                          <strong class="text-white font-bold text-sm">
                            {order.name || "গ্রাহক"}
                          </strong>
                          {#if order.isPhoneConfirmed}
                            <span
                              title="ফোন নম্বর কনফার্মড"
                              class="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30 shrink-0"
                            >
                              <Check class="w-2.5 h-2.5" />
                            </span>
                          {/if}
                        </div>

                        <a
                          href={`tel:${order.phone}`}
                          class="inline-flex items-center gap-1.5 font-mono text-xs text-indigo-300 hover:text-indigo-200 hover:underline w-fit"
                        >
                          <Phone class="w-3 h-3 text-indigo-400 shrink-0" />
                          <span>{order.phone}</span>
                        </a>

                        <span
                          class="text-[11px] text-gray-400 leading-relaxed flex items-start gap-1"
                        >
                          <MapPin class="w-3 h-3 text-gray-500 shrink-0 mt-0.5" />
                          <span class="line-clamp-2"
                            >{order.address || "ঠিকানা নেই"}</span
                          >
                        </span>

                        <!-- Steadfast Anti-Fraud Badge -->
                        <div class="mt-1">
                          {#if phoneLoading}
                            <span
                              class="inline-flex items-center gap-1 text-[10px] text-indigo-400 font-mono"
                            >
                              <Loader2 class="w-3 h-3 animate-spin" />
                              <span>ভেরিফাই হচ্ছে...</span>
                            </span>
                          {:else if fraudData}
                            <div
                              class="inline-flex flex-wrap items-center gap-1.5"
                            >
                              <button
                                on:click={() => handleCheckFraud(order.phone)}
                                title="পুনরায় ফ্রড ডাটা রিফ্রেশ করুন"
                                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-black/40 border border-white/10 hover:border-emerald-500/40 transition cursor-pointer"
                              >
                                <ShieldCheck
                                  class="w-3 h-3 text-emerald-400"
                                />
                                <span class="text-emerald-400 font-extrabold">
                                  {fraudData.successCount}
                                </span>
                                <span class="text-gray-600">|</span>
                                <span class="text-red-400 font-extrabold">
                                  {fraudData.cancelCount}
                                </span>
                              </button>
                              {#if fraudData.volumeBand}
                                <span
                                  class="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                                >
                                  {fraudData.volumeBand.replace("_", " ")}
                                </span>
                              {/if}
                            </div>
                          {:else}
                            <button
                              on:click={() => handleCheckFraud(order.phone)}
                              class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition cursor-pointer"
                            >
                              <ShieldAlert class="w-3 h-3" />
                              <span>Verify Steadfast</span>
                            </button>
                          {/if}
                        </div>
                      </div>
                    </td>

                    <!-- Col 3: Product & Price -->
                    <td class="py-3.5 px-4 align-top">
                      <div class="flex flex-col gap-1 max-w-[200px]">
                        <span
                          class="font-semibold text-white text-xs line-clamp-2"
                        >
                          {order.productName || order.productId}
                        </span>
                        <div
                          class="flex items-center gap-1.5 text-[11px] text-gray-400"
                        >
                          <span
                            class="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 font-mono"
                          >
                            {order.quantity}x
                          </span>
                          <span class="text-gray-400">
                            {order.deliveryArea === "inside_dhaka"
                              ? "ঢাকা (৬০৳)"
                              : "ঢাকার বাইরে (৮০৳)"}
                          </span>
                        </div>
                        <span
                          class="text-sm font-black text-emerald-400 font-mono mt-0.5"
                        >
                          ৳{(order.totalAmount || 0).toLocaleString()}
                        </span>
                      </div>
                    </td>

                    <!-- Col 4: Steadfast Courier -->
                    <td class="py-3.5 px-4 align-top">
                      <div class="flex flex-col gap-1.5 max-w-[220px]">
                        {#if order.consignmentId}
                          <div class="flex items-center gap-1.5">
                            <span
                              class="text-[10px] uppercase font-bold text-gray-500 tracking-wider"
                            >
                              CN:
                            </span>
                            <span class="font-mono text-xs text-white font-bold">
                              {order.consignmentId}
                            </span>
                            <button
                              on:click={() =>
                                handleCopy(order.consignmentId, `cn_${id}`)}
                              title="কপি করুন"
                              class="text-gray-500 hover:text-white cursor-pointer"
                            >
                              {#if copiedId === `cn_${id}`}
                                <Check class="w-3 h-3 text-emerald-400" />
                              {:else}
                                <Copy class="w-3 h-3" />
                              {/if}
                            </button>
                          </div>

                          {#if order.trackingCode}
                            <div class="flex items-center gap-1.5">
                              <span
                                class="text-[10px] uppercase font-bold text-gray-500 tracking-wider"
                              >
                                TRK:
                              </span>
                              <a
                                href={`https://steadfast.com.bd/t/${order.trackingCode}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                class="font-mono text-xs text-emerald-400 hover:underline flex items-center gap-1"
                              >
                                <span>{order.trackingCode}</span>
                                <ExternalLink class="w-2.5 h-2.5" />
                              </a>
                            </div>
                          {/if}

                          <div class="flex items-center gap-1.5 mt-0.5">
                            <span
                              class="w-1.5 h-1.5 rounded-full bg-indigo-400"
                            ></span>
                            <span
                              class="text-[10px] text-gray-400 font-mono capitalize"
                            >
                              {order.courierStatusMessage || "in_review"}
                            </span>
                          </div>
                        {:else}
                          <div class="flex flex-col gap-1">
                            <span
                              class="text-[11px] text-amber-400 font-medium"
                            >
                              কুরিয়ারে পার্সেল তৈরি হয়নি
                            </span>
                            <button
                              on:click={() => handleRetryCourier(id)}
                              disabled={actionLoadingMap[`courier_${id}`]}
                              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold transition w-fit cursor-pointer disabled:opacity-50"
                            >
                              {#if actionLoadingMap[`courier_${id}`]}
                                <Loader2 class="w-3 h-3 animate-spin" />
                              {:else}
                                <Truck class="w-3 h-3" />
                              {/if}
                              <span>Dispatch to Steadfast</span>
                            </button>
                          </div>
                        {/if}
                      </div>
                    </td>

                    <!-- Col 5: Status Dropdown -->
                    <td class="py-3.5 px-4 align-top">
                      <div class="flex flex-col gap-1">
                        <div class="relative">
                          <select
                            value={order.status}
                            disabled={isActionLoading}
                            on:change={(e) =>
                              handleStatusChange(id, e.currentTarget.value)}
                            class={`appearance-none px-2.5 py-1.5 pr-7 rounded-xl text-xs font-bold border outline-none transition cursor-pointer ${cfg.badge}`}
                          >
                            <option
                              value="in_review"
                              class="bg-[#161d30] text-blue-400"
                            >
                              In Review
                            </option>
                            <option
                              value="confirmed"
                              class="bg-[#161d30] text-indigo-400"
                            >
                              Confirmed
                            </option>
                            <option
                              value="processing"
                              class="bg-[#161d30] text-purple-400"
                            >
                              Processing
                            </option>
                            <option
                              value="delivered"
                              class="bg-[#161d30] text-emerald-400"
                            >
                              Delivered
                            </option>
                            <option
                              value="hold"
                              class="bg-[#161d30] text-amber-400"
                            >
                              Hold
                            </option>
                            <option
                              value="cancelled"
                              class="bg-[#161d30] text-red-400"
                            >
                              Cancelled
                            </option>
                            <option
                              value="archived"
                              class="bg-[#161d30] text-gray-400"
                            >
                              Archived
                            </option>
                          </select>
                          <ChevronDown
                            class="w-3 h-3 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-current opacity-70"
                          />
                        </div>

                        {#if isActionLoading}
                          <span
                            class="text-[10px] text-gray-400 flex items-center gap-1 font-mono"
                          >
                            <Loader2 class="w-2.5 h-2.5 animate-spin" /> সেভ হচ্ছে...
                          </span>
                        {/if}
                      </div>
                    </td>

                    <!-- Col 6: Actions -->
                    <td class="py-3.5 px-4 align-top text-right">
                      <div class="flex items-center justify-end gap-1.5">
                        <!-- Confirm Phone Button -->
                        <button
                          on:click={() => handlePhoneConfirmToggle(id)}
                          disabled={actionLoadingMap[`phone_${id}`]}
                          title={order.isPhoneConfirmed
                            ? "ফোন আন-কনফার্ম করুন"
                            : "ফোন কনফার্ম করুন"}
                          class={`w-7 h-7 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                            order.isPhoneConfirmed
                              ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                              : "bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border-white/10"
                          }`}
                        >
                          {#if actionLoadingMap[`phone_${id}`]}
                            <Loader2 class="w-3 h-3 animate-spin" />
                          {:else}
                            <PhoneCall class="w-3 h-3" />
                          {/if}
                        </button>

                        <!-- Retry Courier -->
                        <button
                          on:click={() => handleRetryCourier(id)}
                          disabled={actionLoadingMap[`courier_${id}`]}
                          title="স্টেডফাস্টে পাঠান / রি-ট্রাই"
                          class="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-emerald-300 border border-white/10 flex items-center justify-center transition cursor-pointer disabled:opacity-50"
                        >
                          {#if actionLoadingMap[`courier_${id}`]}
                            <Loader2
                              class="w-3 h-3 animate-spin text-emerald-400"
                            />
                          {:else}
                            <Truck class="w-3 h-3" />
                          {/if}
                        </button>

                        <!-- Retry CAPI -->
                        <button
                          on:click={() => handleRetryCapi(id)}
                          disabled={actionLoadingMap[`capi_${id}`]}
                          title="মেটা সিএপিআই ইভেন্ট রি-সেন্ড"
                          class="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-indigo-300 border border-white/10 flex items-center justify-center transition cursor-pointer disabled:opacity-50"
                        >
                          {#if actionLoadingMap[`capi_${id}`]}
                            <Loader2
                              class="w-3 h-3 animate-spin text-indigo-400"
                            />
                          {:else}
                            <Zap class="w-3 h-3" />
                          {/if}
                        </button>

                        <!-- Archive -->
                        <button
                          on:click={() => handleArchiveToggle(id)}
                          disabled={actionLoadingMap[`archive_${id}`]}
                          title="আর্কাইভ / রিস্টোর"
                          class={`w-7 h-7 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                            order.status === "archived"
                              ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                              : "bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border-white/10"
                          }`}
                        >
                          <Archive class="w-3 h-3" />
                        </button>

                        <!-- Expand Details Toggle -->
                        <button
                          on:click={() => toggleExpanded(id)}
                          title="অ্যাট্রিবিউশন ও ট্র্যাকিং বিস্তারিত"
                          class={`w-7 h-7 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                            isExpanded
                              ? "bg-emerald-500 text-[#0b0f19] border-emerald-400 font-bold"
                              : "bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border-white/10"
                          }`}
                        >
                          {#if isExpanded}
                            <ChevronUp class="w-3.5 h-3.5" />
                          {:else}
                            <ChevronDown class="w-3.5 h-3.5" />
                          {/if}
                        </button>
                      </div>
                    </td>
                  </tr>

                  <!-- Collapsible Attribution & Security Details Panel -->
                  {#if isExpanded}
                    <tr class="bg-black/30 border-b border-white/5">
                      <td colspan="6" class="p-4">
                        <div
                          class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 text-[11px] bg-[#0d111d] p-4 rounded-xl border border-white/5"
                        >
                          <div>
                            <span
                              class="block text-[10px] uppercase font-bold text-gray-500"
                            >
                              Traffic Source
                            </span>
                            <span class="font-mono text-emerald-400 font-bold">
                              {order.trafficSource || "direct"}
                            </span>
                          </div>

                          <div>
                            <span
                              class="block text-[10px] uppercase font-bold text-gray-500"
                            >
                              Ad ID
                            </span>
                            <span class="font-mono text-gray-200">
                              {order.adId || "—"}
                            </span>
                          </div>

                          <div>
                            <span
                              class="block text-[10px] uppercase font-bold text-gray-500"
                            >
                              Campaign ID
                            </span>
                            <span class="font-mono text-gray-200">
                              {order.campaignId || "—"}
                            </span>
                          </div>

                          <div>
                            <span
                              class="block text-[10px] uppercase font-bold text-gray-500"
                            >
                              Meta CAPI Event
                            </span>
                            <span
                              class={`font-mono ${
                                order.capiEventId
                                  ? "text-emerald-400 font-bold"
                                  : order.capiLastError
                                  ? "text-red-400"
                                  : "text-gray-500"
                              }`}
                            >
                              {order.capiEventId
                                ? `Sent (#${order.capiEventId.slice(-6)})`
                                : order.capiLastError || "Not sent"}
                            </span>
                          </div>

                          <div>
                            <span
                              class="block text-[10px] uppercase font-bold text-gray-500"
                            >
                              IP Address
                            </span>
                            <span class="font-mono text-gray-300">
                              {order.ipAddress || "—"}
                            </span>
                          </div>

                          <div>
                            <span
                              class="block text-[10px] uppercase font-bold text-gray-500"
                            >
                              Order ID
                            </span>
                            <span class="font-mono text-gray-400 break-all"
                              >{id}</span
                            >
                          </div>
                        </div>
                      </td>
                    </tr>
                  {/if}
                {/each}
              </tbody>
            </table>
          </div>

          <!-- Mobile Card View -->
          <div class="block lg:hidden divide-y divide-white/5">
            {#each orders as order (order.id || order._id)}
              {@const id = order.id || order._id}
              {@const isExpanded = !!expandedOrders[id]}
              {@const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.in_review}
              {@const fraudData = getFraudData(order)}

              <div class="p-4 flex flex-col gap-3">
                <div class="flex justify-between items-start gap-2">
                  <div>
                    <div class="flex items-center gap-1.5">
                      <span class="font-mono text-emerald-400 font-bold text-xs">
                        #{id.slice(-8)}
                      </span>
                      <span class="text-[10px] text-gray-400 font-mono">
                        • {formatRelativeTime(order.createdAt)}
                      </span>
                    </div>
                    <h4 class="text-sm font-bold text-white mt-1">
                      {order.name || "গ্রাহক"}
                    </h4>
                  </div>

                  <select
                    value={order.status}
                    on:change={(e) =>
                      handleStatusChange(id, e.currentTarget.value)}
                    class={`text-xs font-bold px-2 py-1 rounded-lg border outline-none ${cfg.badge}`}
                  >
                    <option value="in_review" class="bg-[#161d30] text-blue-400"
                      >In Review</option
                    >
                    <option
                      value="confirmed"
                      class="bg-[#161d30] text-indigo-400">Confirmed</option
                    >
                    <option
                      value="processing"
                      class="bg-[#161d30] text-purple-400">Processing</option
                    >
                    <option
                      value="delivered"
                      class="bg-[#161d30] text-emerald-400">Delivered</option
                    >
                    <option value="hold" class="bg-[#161d30] text-amber-400"
                      >Hold</option
                    >
                    <option value="cancelled" class="bg-[#161d30] text-red-400"
                      >Cancelled</option
                    >
                    <option value="archived" class="bg-[#161d30] text-gray-400"
                      >Archived</option
                    >
                  </select>
                </div>

                <div class="flex flex-col gap-1 text-xs text-gray-300">
                  <div class="flex items-center justify-between gap-2">
                    <a
                      href={`tel:${order.phone}`}
                      class="inline-flex items-center gap-1.5 font-mono text-indigo-300"
                    >
                      <Phone class="w-3.5 h-3.5" />
                      <span>{order.phone}</span>
                    </a>

                    {#if fraudLoadingPhones[order.phone]}
                      <span class="text-[10px] text-indigo-400 font-mono"
                        >ভেরিফাই...</span
                      >
                    {:else if fraudData}
                      <button
                        on:click={() => handleCheckFraud(order.phone)}
                        class="inline-flex items-center gap-1 font-mono text-[10px] bg-black/40 px-2 py-0.5 rounded-full border border-white/10"
                      >
                        <ShieldCheck class="w-3 h-3 text-emerald-400" />
                        <span class="text-emerald-400 font-bold"
                          >{fraudData.successCount}</span
                        >
                        <span class="text-gray-600">|</span>
                        <span class="text-red-400 font-bold"
                          >{fraudData.cancelCount}</span
                        >
                      </button>
                    {:else}
                      <button
                        on:click={() => handleCheckFraud(order.phone)}
                        class="text-[10px] text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20"
                      >
                        Verify
                      </button>
                    {/if}
                  </div>
                  <p class="text-[11px] text-gray-400 leading-snug">
                    {order.address}
                  </p>
                </div>

                <div
                  class="flex items-center justify-between pt-2 border-t border-white/5 text-xs"
                >
                  <div>
                    <span class="text-gray-400"
                      >{order.productName || order.productId}</span
                    >
                    <div class="font-bold text-emerald-400 font-mono text-sm mt-0.5">
                      ৳{(order.totalAmount || 0).toLocaleString()}
                    </div>
                  </div>

                  <div class="flex items-center gap-2">
                    {#if order.consignmentId}
                      <div class="text-right font-mono text-[11px]">
                        <span class="text-gray-400"
                          >CN: {order.consignmentId}</span
                        >
                        {#if order.trackingCode}
                          <a
                            href={`https://steadfast.com.bd/t/${order.trackingCode}`}
                            target="_blank"
                            rel="noreferrer"
                            class="text-emerald-400 block hover:underline"
                          >
                            Track #{order.trackingCode}
                          </a>
                        {/if}
                      </div>
                    {:else}
                      <button
                        on:click={() => handleRetryCourier(id)}
                        disabled={actionLoadingMap[`courier_${id}`]}
                        class="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold"
                      >
                        Dispatch
                      </button>
                    {/if}

                    <button
                      on:click={() => toggleExpanded(id)}
                      class="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400"
                    >
                      {#if isExpanded}
                        <ChevronUp class="w-3.5 h-3.5" />
                      {:else}
                        <ChevronDown class="w-3.5 h-3.5" />
                      {/if}
                    </button>
                  </div>
                </div>

                {#if isExpanded}
                  <div
                    class="p-3 bg-[#0d111d] rounded-xl border border-white/5 text-[11px] grid grid-cols-2 gap-2 mt-1"
                  >
                    <div>
                      <span
                        class="text-[9px] uppercase font-bold text-gray-500 block"
                        >Traffic</span
                      >
                      <span class="text-emerald-400 font-mono"
                        >{order.trafficSource || "direct"}</span
                      >
                    </div>
                    <div>
                      <span
                        class="text-[9px] uppercase font-bold text-gray-500 block"
                        >Ad ID</span
                      >
                      <span class="text-gray-300 font-mono"
                        >{order.adId || "—"}</span
                      >
                    </div>
                    <div>
                      <span
                        class="text-[9px] uppercase font-bold text-gray-500 block"
                        >CAPI</span
                      >
                      <span class="text-gray-300 font-mono"
                        >{order.capiEventId ? "Sent" : "Not sent"}</span
                      >
                    </div>
                    <div>
                      <span
                        class="text-[9px] uppercase font-bold text-gray-500 block"
                        >IP</span
                      >
                      <span class="text-gray-300 font-mono"
                        >{order.ipAddress || "—"}</span
                      >
                    </div>
                  </div>
                {/if}
              </div>
            {/each}
          </div>

          {#if totalPages > 1}
            <div
              class="flex items-center justify-between px-4 py-3 border-t border-white/5 bg-black/20 text-xs text-gray-400"
            >
              <span>পৃষ্ঠা {page} / {totalPages} (মোট {total})</span>
              <div class="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  on:click={() => {
                    page = Math.max(1, page - 1);
                    scheduleOrdersFetch(0);
                  }}
                  class="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-40 text-white border border-white/10 cursor-pointer"
                >
                  পূর্ববর্তী
                </button>
                <button
                  disabled={page >= totalPages}
                  on:click={() => {
                    page = Math.min(totalPages, page + 1);
                    scheduleOrdersFetch(0);
                  }}
                  class="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-40 text-white border border-white/10 cursor-pointer"
                >
                  পরবর্তী
                </button>
              </div>
            </div>
          {/if}
        </div>
      {/if}
    </div>

    <!-- ==================== 3. System Settings Modal ==================== -->
    {#if showSettingsModal}
      <div
        class="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      >
        <div
          class="bg-[#161d30] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl text-gray-200 animate-scale-up"
        >
          <div
            class="flex justify-between items-center mb-5 pb-4 border-b border-white/5"
          >
            <div class="flex items-center gap-2">
              <Settings class="w-5 h-5 text-indigo-400" />
              <h3 class="font-bold text-white text-base">
                সিস্টেম ইঞ্জিন সেটিংস
              </h3>
            </div>
            <button
              on:click={() => (showSettingsModal = false)}
              class="text-gray-400 hover:text-white cursor-pointer"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <div class="space-y-4">
            <div class="p-3.5 rounded-xl bg-[#0d111d] border border-white/5">
              <label
                for="courier-mode-select"
                class="block text-xs font-bold text-white mb-1"
              >
                স্টেডফাস্ট কুরিয়ার ডিসপ্যাচ মোড
              </label>
              <span class="block text-[11px] text-gray-400 mb-2.5">
                কুরিয়ার API এবং সেশন ফেইলওভার মোড নির্বাচন করুন
              </span>
              <select
                id="courier-mode-select"
                bind:value={systemSettings.courier_mode}
                class="w-full px-3 py-2 bg-[#161d30] border border-white/10 rounded-lg text-xs text-white outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="auto_failover">Auto Failover (Recommended)</option>
                <option value="official">Official Packzy API</option>
                <option value="cloudflare_session">Steadfast Session</option>
              </select>
            </div>

            <label
              class="flex items-center justify-between p-3.5 rounded-xl bg-[#0d111d] border border-white/5 cursor-pointer"
            >
              <div>
                <strong class="block text-xs font-bold text-white">
                  অটো মেটা সিএপিআই (Purchase)
                </strong>
                <span class="text-[11px] text-gray-400">
                  সার্ভার থেকে মেটা পিক্সেলে পারচেজ ইভেন্ট সেন্ড হবে
                </span>
              </div>
              <input
                type="checkbox"
                bind:checked={systemSettings.capi_enabled}
                class="w-4 h-4 accent-emerald-500 cursor-pointer"
              />
            </label>

            <label
              class="flex items-center justify-between p-3.5 rounded-xl bg-[#0d111d] border border-white/5 cursor-pointer"
            >
              <div>
                <strong class="block text-xs font-bold text-white">
                  ব্রাউজার মেটা পিক্সেল ট্র্যাকিং
                </strong>
                <span class="text-[11px] text-gray-400">
                  ফ্রন্টএন্ড থেকে মেটা পিক্সেল ইভেন্ট ট্র্যাক হবে
                </span>
              </div>
              <input
                type="checkbox"
                bind:checked={systemSettings.pixel_enabled}
                class="w-4 h-4 accent-emerald-500 cursor-pointer"
              />
            </label>
          </div>

          <div
            class="flex justify-end gap-2.5 mt-6 pt-4 border-t border-white/5"
          >
            <button
              on:click={() => (showSettingsModal = false)}
              class="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white hover:bg-white/5 transition cursor-pointer"
            >
              বাতিল
            </button>
            <button
              on:click={handleSaveSettings}
              disabled={savingSettings}
              class="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition flex items-center gap-1.5 shadow-md shadow-emerald-600/30 cursor-pointer"
            >
              {#if savingSettings}
                <Loader2 class="w-3.5 h-3.5 animate-spin" />
              {/if}
              <span>সেটিংস সেভ করুন</span>
            </button>
          </div>
        </div>
      </div>
    {/if}

    <!-- ==================== 4. Ad Stats Modal ==================== -->
    {#if showAdStatsModal}
      <div
        class="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      >
        <div
          class="bg-[#161d30] border border-white/10 rounded-2xl w-full max-w-lg p-6 shadow-2xl text-gray-200 animate-scale-up"
        >
          <div
            class="flex justify-between items-center mb-5 pb-4 border-b border-white/5"
          >
            <div class="flex items-center gap-2">
              <BarChart2 class="w-5 h-5 text-blue-400" />
              <h3 class="font-bold text-white text-base">
                মেটা অ্যাড পরিসংখ্যান (Ad Stats)
              </h3>
            </div>
            <button
              on:click={() => (showAdStatsModal = false)}
              class="text-gray-400 hover:text-white cursor-pointer"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          {#if loadingAdStats}
            <div class="py-12 flex flex-col items-center justify-center gap-2">
              <Loader2 class="w-6 h-6 text-blue-400 animate-spin" />
              <span class="text-xs text-gray-400 font-mono"
                >ডাটা লোড হচ্ছে...</span
              >
            </div>
          {:else if adStatsData}
            <div class="space-y-4 text-xs">
              <div class="grid grid-cols-2 gap-3">
                <div
                  class="p-3.5 rounded-xl bg-[#0d111d] border border-white/5"
                >
                  <span class="text-[10px] text-gray-500 font-bold uppercase">
                    Total Orders
                  </span>
                  <strong class="block text-lg font-bold text-white mt-0.5">
                    {adStatsData.totalOrders || 0}
                  </strong>
                </div>
                <div
                  class="p-3.5 rounded-xl bg-[#0d111d] border border-white/5"
                >
                  <span class="text-[10px] text-gray-500 font-bold uppercase">
                    Ad Attributed Orders
                  </span>
                  <strong
                    class="block text-lg font-bold text-emerald-400 mt-0.5"
                  >
                    {adStatsData.adOrders || 0}
                  </strong>
                </div>
              </div>

              <div>
                <h4 class="font-bold text-white mb-2 text-xs">
                  Campaigns Breakdown:
                </h4>
                {#if adStatsData.campaigns && Object.keys(adStatsData.campaigns).length > 0}
                  <div class="space-y-1.5 max-h-48 overflow-y-auto">
                    {#each Object.entries(adStatsData.campaigns) as [cId, count] (cId)}
                      <div
                        class="flex justify-between p-2 rounded-lg bg-[#0d111d] border border-white/5 font-mono text-[11px]"
                      >
                        <span class="text-gray-300">Campaign #{cId}</span>
                        <span class="font-bold text-white">{count} orders</span>
                      </div>
                    {/each}
                  </div>
                {:else}
                  <p class="text-gray-500 text-[11px]">
                    এখনো মেটা ক্যাম্পেইন আইডি ট্র্যাকিং তথ্য আসেনি।
                  </p>
                {/if}
              </div>
            </div>
          {:else}
            <p class="text-center text-xs text-gray-400 py-6">
              কোনো অ্যাড ডাটা পাওয়া যায়নি।
            </p>
          {/if}
        </div>
      </div>
    {/if}
  </div>
{/if}
