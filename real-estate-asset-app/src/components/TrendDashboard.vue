<script setup>
import { ref, watch, onMounted, onBeforeUnmount, computed } from 'vue';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler
);

const props = defineProps({
  monthlyRecords: { type: Array, required: true },
  annualSummary: { type: Array, required: true },
  latestRecord: { type: Object, default: null }
});

const granularity = ref('annual'); // 'annual' | 'monthly'
const chartCanvas = ref(null);
let chartInstance = null;

const chartPoints = computed(() => {
  if (granularity.value === 'monthly') {
    return props.monthlyRecords.map((r) => ({
      label: r.ym,
      condo: Number(r.condoPrice),
      nikkei: Number(r.nikkei),
      varSurf: Number(r.varSurf),
      flat35: Number(r.flat35)
    }));
  }
  return props.annualSummary.map((r) => ({
    label: `${r.year}年`,
    condo: Math.round(r.condoPrice),
    nikkei: Math.round(r.nikkei),
    varSurf: Number(r.varSurf.toFixed(3)),
    flat35: Number(r.flat35.toFixed(2))
  }));
});

function renderChart() {
  if (!chartCanvas.value) return;
  if (chartInstance) {
    chartInstance.destroy();
  }

  const pts = chartPoints.value;
  chartInstance = new Chart(chartCanvas.value, {
    type: 'line',
    data: {
      labels: pts.map((p) => p.label),
      datasets: [
        {
          label: '東京23区新築マンション平均（万円）',
          data: pts.map((p) => p.condo),
          borderColor: '#c5a059',
          backgroundColor: 'rgba(197, 160, 89, 0.16)',
          yAxisID: 'yCondo',
          borderWidth: 3,
          pointRadius: granularity.value === 'annual' ? 3.5 : 1,
          tension: 0.25,
          fill: true
        },
        {
          label: '日経平均株価（円）',
          data: pts.map((p) => p.nikkei),
          borderColor: '#1e3a8a',
          backgroundColor: 'transparent',
          yAxisID: 'yNikkei',
          borderWidth: 2,
          pointRadius: granularity.value === 'annual' ? 2.5 : 0.8,
          tension: 0.2
        },
        {
          label: 'フラット35金利（%）',
          data: pts.map((p) => p.flat35),
          borderColor: '#9f1239',
          backgroundColor: 'transparent',
          yAxisID: 'yRate',
          borderWidth: 2,
          borderDash: [5, 4],
          pointRadius: 2,
          tension: 0.2
        },
        {
          label: '変動金利・表面（%）',
          data: pts.map((p) => p.varSurf),
          borderColor: '#0f766e',
          backgroundColor: 'transparent',
          yAxisID: 'yRate',
          borderWidth: 2,
          pointRadius: 2,
          tension: 0.2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'top',
          labels: { usePointStyle: true, padding: 16, font: { size: 12 } }
        }
      },
      scales: {
        yCondo: {
          type: 'linear',
          position: 'left',
          title: { display: true, text: 'マンション価格（万円）' },
          grid: { color: 'rgba(16, 24, 39, 0.06)' }
        },
        yNikkei: {
          type: 'linear',
          position: 'right',
          title: { display: true, text: '日経平均（円）' },
          grid: { drawOnChartArea: false }
        },
        yRate: {
          type: 'linear',
          position: 'right',
          offset: true,
          min: 0,
          title: { display: true, text: '金利（%）' },
          grid: { drawOnChartArea: false }
        }
      }
    }
  });
}

onMounted(renderChart);
watch([chartPoints, granularity], renderChart, { deep: true });
onBeforeUnmount(() => {
  if (chartInstance) chartInstance.destroy();
});
</script>

<template>
  <div>
    <section class="panel">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">20年間の価格・株価・金利の長期推移</h2>
          <p class="panel-desc">
            2006年12月〜2026年11月の推移。実物資産（新築マンション）と株式市場の双方が長期で上昇する中、金利環境も上昇局面へ移行しています。
          </p>
        </div>
        <div class="controls-row" style="margin-bottom: 0;">
          <div class="field-group" style="min-width: 150px;">
            <label for="granularity-select">表示単位</label>
            <select id="granularity-select" v-model="granularity">
              <option value="annual">年次平均推移</option>
              <option value="monthly">月次推移（全240ヶ月）</option>
            </select>
          </div>
        </div>
      </div>

      <div class="chart-box">
        <canvas ref="chartCanvas"></canvas>
      </div>

      <div class="callout-gold">
        <span class="badge-pill">商談ポイント</span>
        <p style="margin: 8px 0 0; font-size: 13.5px;">
          「価格が落ち着くまで待つ」「金利が下がるのを待つ」という選択は、<strong>物件価格の上昇幅</strong>と<strong>住宅ローン金利の上昇</strong>が重なる局面では、将来の取得コストや必要自己資金が増えるリスクがあります。
        </p>
      </div>
    </section>

    <section class="panel">
      <div class="panel-header">
        <div>
          <h3 class="panel-title">年次サマリー一覧</h3>
          <p class="panel-desc">各年の平均水準と2006年基準のマンション価格倍率</p>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>年</th>
              <th>変動基準（%）</th>
              <th>変動表面（%）</th>
              <th>フラット35（%）</th>
              <th>日経平均（円）</th>
              <th>23区新築平均（万円）</th>
              <th>2006年比倍率</th>
              <th>伊藤忠株価（円）</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in annualSummary" :key="row.year">
              <td class="left"><strong>{{ row.year }}年</strong></td>
              <td>{{ row.varBase.toFixed(3) }}%</td>
              <td>{{ row.varSurf.toFixed(3) }}%</td>
              <td>{{ row.flat35.toFixed(2) }}%</td>
              <td>{{ Math.round(row.nikkei).toLocaleString() }}円</td>
              <td><strong>{{ Math.round(row.condoPrice).toLocaleString() }}万円</strong></td>
              <td>{{ row.condoMultiplier.toFixed(2) }}倍</td>
              <td>{{ row.itochu.toFixed(1) }}円</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>