<script setup>
import { ref, computed } from 'vue';
import { useMarketDataStore } from './stores/marketDataStore';
import TrendDashboard from './components/TrendDashboard.vue';
import EarlyBuySimulator from './components/EarlyBuySimulator.vue';
import AdminDataManager from './components/AdminDataManager.vue';

const activeTab = ref('trends'); // 'trends' | 'simulator' | 'admin'

const {
  monthlyRecords,
  annualSummary,
  latestRecord,
  firstRecord,
  updateRecord,
  addOrReplaceRecord,
  resetToDefault,
  importJsonData
} = useMarketDataStore();

const condoGrowthRatio = computed(() => {
  if (!firstRecord.value || !latestRecord.value || !firstRecord.value.condoPrice) return '1.00';
  return (latestRecord.value.condoPrice / firstRecord.value.condoPrice).toFixed(2);
});

const nikkeiGrowthRatio = computed(() => {
  if (!firstRecord.value || !latestRecord.value || !firstRecord.value.nikkei) return '1.00';
  return (latestRecord.value.nikkei / firstRecord.value.nikkei).toFixed(2);
});
</script>

<template>
  <div class="app-shell">
    <header class="luxury-header">
      <div class="header-inner">
        <div>
          <div class="brand-kicker">Private Asset &amp; Market Intelligence</div>
          <h1 class="brand-title">20年資産推移＆早期購入メリット分析</h1>
          <p class="brand-subtitle">
            住宅ローン金利・株価・東京23区新築マンション価格の推移（{{ firstRecord?.ym }}〜{{ latestRecord?.ym }}）
          </p>
        </div>

        <nav class="nav-tabs" aria-label="メインメニュー">
          <button
            class="nav-tab"
            :class="{ active: activeTab === 'trends' }"
            @click="activeTab = 'trends'"
          >
            20年推移・グラフ
          </button>
          <button
            class="nav-tab"
            :class="{ active: activeTab === 'simulator' }"
            @click="activeTab = 'simulator'"
          >
            早期購入メリット試算
          </button>
          <button
            class="nav-tab"
            :class="{ active: activeTab === 'admin' }"
            @click="activeTab = 'admin'"
          >
            データ管理（管理者）
          </button>
        </nav>
      </div>
    </header>

    <main class="main-container">
      <section v-if="latestRecord" class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">東京23区新築平均（{{ latestRecord.ym }}）</div>
          <div class="kpi-value">{{ Number(latestRecord.condoPrice).toLocaleString() }}万円</div>
          <div class="kpi-meta positive">
            {{ firstRecord.ym }}比 {{ condoGrowthRatio }}倍（{{ Number(firstRecord.condoPrice).toLocaleString() }}万円 → {{ Number(latestRecord.condoPrice).toLocaleString() }}万円）
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-label">日経平均株価（{{ latestRecord.ym }}）</div>
          <div class="kpi-value">{{ Number(latestRecord.nikkei).toLocaleString() }}円</div>
          <div class="kpi-meta positive">
            {{ firstRecord.ym }}比 {{ nikkeiGrowthRatio }}倍（{{ Number(firstRecord.nikkei).toLocaleString() }}円 → {{ Number(latestRecord.nikkei).toLocaleString() }}円）
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-label">変動金利・表面（{{ latestRecord.ym }}）</div>
          <div class="kpi-value">{{ Number(latestRecord.varSurf).toFixed(3) }}%</div>
          <div class="kpi-meta">
            {{ firstRecord.ym }}（{{ Number(firstRecord.varSurf).toFixed(3) }}%）から上昇
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-label">フラット35金利（{{ latestRecord.ym }}）</div>
          <div class="kpi-value">{{ Number(latestRecord.flat35).toFixed(2) }}%</div>
          <div class="kpi-meta">
            {{ firstRecord.ym }}（{{ Number(firstRecord.flat35).toFixed(2) }}%）から上昇
          </div>
        </div>
      </section>

      <TrendDashboard
        v-if="activeTab === 'trends'"
        :monthly-records="monthlyRecords"
        :annual-summary="annualSummary"
        :latest-record="latestRecord"
      />

      <EarlyBuySimulator
        v-else-if="activeTab === 'simulator'"
        :monthly-records="monthlyRecords"
        :latest-record="latestRecord"
      />

      <AdminDataManager
        v-else
        :monthly-records="monthlyRecords"
        @update-record="updateRecord"
        @add-record="addOrReplaceRecord"
        @reset-default="resetToDefault"
        @import-json="importJsonData"
      />
    </main>

    <footer class="luxury-footer">
      ※本ツールは営業説明・資産形成イメージ共有を目的としたシミュレーションです。将来の価格・金利・運用成果を保証するものではありません。
    </footer>
  </div>
</template>