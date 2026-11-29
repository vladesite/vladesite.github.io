<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  monthlyRecords: { type: Array, required: true },
  latestRecord: { type: Object, required: true }
});

const pastYm = ref('2016-12');
const loanYears = ref(35);
const downPaymentRate = ref(10); // 頭金比率（%）
const rateType = ref('varSurf'); // 'varSurf' | 'flat35'

const selectablePastRecords = computed(() => {
  return props.monthlyRecords.filter((r) => r.ym !== props.latestRecord?.ym);
});

const selectedPast = computed(() => {
  return (
    props.monthlyRecords.find((r) => r.ym === pastYm.value) ||
    props.monthlyRecords[0]
  );
});

function calcMonthlyPayment(principalMan, annualRatePct, years) {
  const principal = Math.max(0, Number(principalMan) * 10000);
  const monthlyRate = Number(annualRatePct) / 100 / 12;
  const n = Number(years) * 12;
  if (principal === 0 || n <= 0) return 0;
  if (monthlyRate === 0) return Math.round(principal / n);
  const factor = Math.pow(1 + monthlyRate, n);
  return Math.round((principal * (monthlyRate * factor)) / (factor - 1));
}

const comparison = computed(() => {
  const past = selectedPast.value;
  const now = props.latestRecord;
  if (!past || !now) return null;

  const pastPrice = Number(past.condoPrice);
  const nowPrice = Number(now.condoPrice);
  const pastRate = Number(past[rateType.value]);
  const nowRate = Number(now[rateType.value]);

  const pastLoan = pastPrice * (1 - downPaymentRate.value / 100);
  const nowLoan = nowPrice * (1 - downPaymentRate.value / 100);

  const pastMonthly = calcMonthlyPayment(pastLoan, pastRate, loanYears.value);
  const nowMonthly = calcMonthlyPayment(nowLoan, nowRate, loanYears.value);

  // 過去購入時点の物件が直近水準まで上昇した場合の価格差（＝資産価値上昇幅目安）
  const priceAppreciationMan = nowPrice - pastPrice;
  const priceGrowthRatio = pastPrice > 0 ? nowPrice / pastPrice : 1;

  return {
    pastYm: past.ym,
    nowYm: now.ym,
    pastPrice,
    nowPrice,
    priceAppreciationMan,
    priceGrowthRatio,
    pastRate,
    nowRate,
    pastMonthly,
    nowMonthly,
    monthlyDiff: nowMonthly - pastMonthly
  };
});
</script>

<template>
  <section class="panel">
    <div class="panel-header">
      <div>
        <h2 class="panel-title">早期購入メリット・比較シミュレーター</h2>
        <p class="panel-desc">
          過去の購入時点と直近（{{ latestRecord.ym }}）水準を比較し、物件価格上昇と金利変化による返済負担・資産形成の差を可視化します。
        </p>
      </div>
    </div>

    <div class="controls-row">
      <div class="field-group">
        <label for="past-ym">過去購入比較時点</label>
        <select id="past-ym" v-model="pastYm">
          <option
            v-for="r in selectablePastRecords"
            :key="r.ym"
            :value="r.ym"
          >
            {{ r.ym }}（平均 {{ Number(r.condoPrice).toLocaleString() }}万円）
          </option>
        </select>
      </div>

      <div class="field-group">
        <label for="rate-type">適用金利タイプ</label>
        <select id="rate-type" v-model="rateType">
          <option value="varSurf">変動金利（表面金利）</option>
          <option value="flat35">フラット35金利</option>
        </select>
      </div>

      <div class="field-group">
        <label for="down-rate">頭金比率（%）</label>
        <input id="down-rate" type="number" min="0" max="80" step="5" v-model.number="downPaymentRate" />
      </div>

      <div class="field-group">
        <label for="loan-years">返済期間（年）</label>
        <input id="loan-years" type="number" min="10" max="50" step="5" v-model.number="loanYears" />
      </div>
    </div>

    <div v-if="comparison" class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">当時の平均価格（{{ comparison.pastYm }}）</div>
        <div class="kpi-value">{{ comparison.pastPrice.toLocaleString() }}万円</div>
        <div class="kpi-meta positive">
          直近まで {{ comparison.priceGrowthRatio.toFixed(2) }}倍（+{{ comparison.priceAppreciationMan.toLocaleString() }}万円）
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">直近の平均価格（{{ comparison.nowYm }}）</div>
        <div class="kpi-value">{{ comparison.nowPrice.toLocaleString() }}万円</div>
        <div class="kpi-meta">同一水準取得時の価格差 +{{ comparison.priceAppreciationMan.toLocaleString() }}万円</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">当時条件の月額返済目安</div>
        <div class="kpi-value">{{ comparison.pastMonthly.toLocaleString() }}円</div>
        <div class="kpi-meta positive">適用金利 {{ comparison.pastRate.toFixed(3) }}% / 頭金{{ downPaymentRate }}%</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">直近条件の月額返済目安</div>
        <div class="kpi-value">{{ comparison.nowMonthly.toLocaleString() }}円</div>
        <div class="kpi-meta">
          適用金利 {{ comparison.nowRate.toFixed(3) }}%（月額差 {{ comparison.monthlyDiff >= 0 ? '+' : '' }}{{ comparison.monthlyDiff.toLocaleString() }}円）
        </div>
      </div>
    </div>

    <div class="callout-gold">
      <span class="badge-pill">資産形成の視点</span>
      <p style="margin: 8px 0 0; font-size: 13.5px;">
        早期に実物資産を取得することで、<strong>将来の価格上昇による資産価値向上の恩恵</strong>を享受しやすくなる一方、購入を先送りすると物件価格と金利の双方の上昇により同じ条件での取得ハードルが高まります。
      </p>
    </div>
  </section>
</template>