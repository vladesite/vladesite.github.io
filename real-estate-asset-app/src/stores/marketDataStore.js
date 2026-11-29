import { reactive, computed } from 'vue';
import { createInitialMonthlyRecords, computeAnnualSummary } from '../data/initialDataset';

const STORAGE_KEY = 'luxury_re_market_data_v1';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (e) {
    console.warn('Failed to load stored market data:', e);
  }
  return null;
}

function recalculateMom(rows) {
  return rows.map((row, idx) => {
    const prev = idx > 0 ? rows[idx - 1] : null;
    return {
      ...row,
      year: Number(row.ym.slice(0, 4)),
      month: Number(row.ym.slice(5, 7)),
      nikkeiMom:
        idx === 0 || !prev || !prev.nikkei ? 0 : (Number(row.nikkei) - Number(prev.nikkei)) / Number(prev.nikkei),
      condoMom:
        idx === 0 || !prev || !prev.condoPrice
          ? 0
          : (Number(row.condoPrice) - Number(prev.condoPrice)) / Number(prev.condoPrice)
    };
  });
}

const state = reactive({
  records: recalculateMom(loadFromStorage() || createInitialMonthlyRecords()),
  lastUpdated: new Date().toISOString()
});

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.records));
    state.lastUpdated = new Date().toISOString();
  } catch (e) {
    console.warn('Failed to persist market data:', e);
  }
}

export function useMarketDataStore() {
  const monthlyRecords = computed(() => state.records);
  const annualSummary = computed(() => computeAnnualSummary(state.records));

  const latestRecord = computed(() => {
    return state.records[state.records.length - 1] || null;
  });

  const firstRecord = computed(() => {
    return state.records[0] || null;
  });

  function updateRecord(ym, patch) {
    const idx = state.records.findIndex((r) => r.ym === ym);
    if (idx === -1) return;
    const updated = [...state.records];
    updated[idx] = {
      ...updated[idx],
      ...patch
    };
    state.records = recalculateMom(updated);
    persist();
  }

  function addOrReplaceRecord(newRow) {
    const existsIdx = state.records.findIndex((r) => r.ym === newRow.ym);
    const updated = [...state.records];
    if (existsIdx >= 0) {
      updated[existsIdx] = { ...updated[existsIdx], ...newRow };
    } else {
      updated.push(newRow);
      updated.sort((a, b) => a.ym.localeCompare(b.ym));
    }
    state.records = recalculateMom(updated);
    persist();
  }

  function resetToDefault() {
    state.records = recalculateMom(createInitialMonthlyRecords());
    persist();
  }

  function importJsonData(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('有効な配列データではありません。');
    }
    state.records = recalculateMom(parsed);
    persist();
  }

  // 将来的にREST APIやSupabase/Firebase等へ差し替えるためのフック
  async function syncWithExternalApi(fetcherFn) {
    if (typeof fetcherFn !== 'function') return;
    const remoteRows = await fetcherFn();
    if (Array.isArray(remoteRows) && remoteRows.length > 0) {
      state.records = recalculateMom(remoteRows);
      persist();
    }
  }

  return {
    monthlyRecords,
    annualSummary,
    latestRecord,
    firstRecord,
    updateRecord,
    addOrReplaceRecord,
    resetToDefault,
    importJsonData,
    syncWithExternalApi
  };
}