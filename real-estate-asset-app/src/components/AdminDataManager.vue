<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  monthlyRecords: { type: Array, required: true }
});

const emit = defineEmits(['update-record', 'add-record', 'reset-default', 'import-json']);

const searchYm = ref('');
const statusMessage = ref('');
const jsonBuffer = ref('');

const newRow = ref({
  ym: '2026-12',
  stPrime: 2.625,
  varBase: 3.625,
  varSurf: 1.332,
  flat35: 3.81,
  nikkei: 59500,
  condoPrice: 12900,
  itochu: 2320
});

const filteredRecords = computed(() => {
  const q = searchYm.value.trim();
  if (!q) return props.monthlyRecords.slice(-36).reverse();
  return props.monthlyRecords.filter((r) => r.ym.includes(q)).slice().reverse();
});

function handleFieldChange(ym, field, rawVal) {
  const num = Number(rawVal);
  if (Number.isNaN(num)) return;
  emit('update-record', ym, { [field]: num });
  statusMessage.value = `${ym} のデータを更新しました。`;
}

function handleAddNew() {
  if (!/^\d{4}-\d{2}$/.test(newRow.value.ym)) {
    statusMessage.value = '対象年月は YYYY-MM 形式で入力してください。';
    return;
  }
  emit('add-record', {
    ...newRow.value,
    year: Number(newRow.value.ym.slice(0, 4)),
    month: Number(newRow.value.ym.slice(5, 7))
  });
  statusMessage.value = `${newRow.value.ym} のデータを保存しました。`;
}

function exportJson() {
  jsonBuffer.value = JSON.stringify(props.monthlyRecords, null, 2);
  statusMessage.value = '現在の全データをJSON形式で出力しました。';
}

function applyJson() {
  try {
    emit('import-json', jsonBuffer.value);
    statusMessage.value = 'JSONデータを反映しました。';
  } catch (err) {
    statusMessage.value = `取り込みエラー: ${err.message}`;
  }
}

function handleReset() {
  emit('reset-default');
  jsonBuffer.value = '';
  statusMessage.value = '初期データへリセットしました。';
}
</script>

<template>
  <div>
    <section class="panel">
      <div class="panel-header">
        <div>
          <h2 class="panel-title">管理者用データ編集・メンテナンス</h2>
          <p class="panel-desc">
            金利・株価・新築マンション平均価格の修正や新規月次データの追加が可能です。変更内容はブラウザに自動保存されます。
          </p>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button class="btn-secondary" @click="exportJson">JSON出力</button>
          <button class="btn-secondary" @click="handleReset">初期値に戻す</button>
        </div>
      </div>

      <p v-if="statusMessage" style="color: var(--accent-emerald); font-weight: 700; font-size: 13px;">
        {{ statusMessage }}
      </p>

      <div class="controls-row">
        <div class="field-group">
          <label for="search-ym">年月検索（例: 2026 或いは 2008-10）</label>
          <input id="search-ym" type="text" v-model="searchYm" placeholder="空欄時は直近36ヶ月を表示" />
        </div>
      </div>

      <div class="table-wrap" style="max-height: 440px; overflow-y: auto;">
        <table class="data-table">
          <thead>
            <tr>
              <th>対象年月</th>
              <th>短プラ(%)</th>
              <th>変動基準(%)</th>
              <th>変動表面(%)</th>
              <th>フラット35(%)</th>
              <th>日経平均(円)</th>
              <th>23区新築(万円)</th>
              <th>伊藤忠(円)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in filteredRecords" :key="r.ym">
              <td class="left"><strong>{{ r.ym }}</strong></td>
              <td>
                <input class="inline-input" type="number" step="0.001" :value="r.stPrime"
                  @change="handleFieldChange(r.ym, 'stPrime', $event.target.value)" />
              </td>
              <td>
                <input class="inline-input" type="number" step="0.001" :value="r.varBase"
                  @change="handleFieldChange(r.ym, 'varBase', $event.target.value)" />
              </td>
              <td>
                <input class="inline-input" type="number" step="0.001" :value="r.varSurf"
                  @change="handleFieldChange(r.ym, 'varSurf', $event.target.value)" />
              </td>
              <td>
                <input class="inline-input" type="number" step="0.01" :value="r.flat35"
                  @change="handleFieldChange(r.ym, 'flat35', $event.target.value)" />
              </td>
              <td>
                <input class="inline-input" type="number" step="1" :value="r.nikkei"
                  @change="handleFieldChange(r.ym, 'nikkei', $event.target.value)" />
              </td>
              <td>
                <input class="inline-input" type="number" step="1" :value="r.condoPrice"
                  @change="handleFieldChange(r.ym, 'condoPrice', $event.target.value)" />
              </td>
              <td>
                <input class="inline-input" type="number" step="0.1" :value="r.itochu"
                  @change="handleFieldChange(r.ym, 'itochu', $event.target.value)" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="panel">
      <div class="panel-header">
        <div>
          <h3 class="panel-title">月次データの追加・上書き登録</h3>
          <p class="panel-desc">新しい月次データを追加したり、特定年月のレコードを一括登録したりできます。</p>
        </div>
      </div>

      <div class="controls-row">
        <div class="field-group" style="min-width: 130px;">
          <label>対象年月</label>
          <input type="text" v-model="newRow.ym" placeholder="2026-12" />
        </div>
        <div class="field-group" style="min-width: 120px;">
          <label>変動表面(%)</label>
          <input type="number" step="0.001" v-model.number="newRow.varSurf" />
        </div>
        <div class="field-group" style="min-width: 120px;">
          <label>フラット35(%)</label>
          <input type="number" step="0.01" v-model.number="newRow.flat35" />
        </div>
        <div class="field-group" style="min-width: 140px;">
          <label>日経平均(円)</label>
          <input type="number" step="1" v-model.number="newRow.nikkei" />
        </div>
        <div class="field-group" style="min-width: 140px;">
          <label>23区新築(万円)</label>
          <input type="number" step="1" v-model.number="newRow.condoPrice" />
        </div>
        <div class="field-group" style="min-width: 130px;">
          <label>伊藤忠(円)</label>
          <input type="number" step="0.1" v-model.number="newRow.itochu" />
        </div>
        <button class="btn-gold" @click="handleAddNew">登録・更新</button>
      </div>

      <div class="field-group" style="margin-top: 16px;">
        <label for="json-area">JSON一括入出力エリア</label>
        <textarea
          id="json-area"
          v-model="jsonBuffer"
          rows="6"
          style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid rgba(16,24,39,0.2); font-family: monospace; font-size: 12px;"
          placeholder="「JSON出力」を押すと現在の全レコードが表示されます。編集後に「JSONを反映」を押してください。"
        ></textarea>
        <div style="margin-top: 8px;">
          <button class="btn-gold" @click="applyJson">JSONを反映</button>
        </div>
      </div>
    </section>
  </div>
</template>