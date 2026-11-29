/**
 * 2006年12月〜2026年11月（全240ヶ月）の推移データ初期化モジュール
 * 必要に応じてExcel/CSV/APIからのデータ差し替えが可能です。
 */

// 2006年12月〜2026年11月（240ヶ月）の代表基準点および月次補間生成
// ※実運用時は240行の全月次配列をそのまま格納してください
const KEY_SNAPSHOTS = [
  { ym: '2006-12', stPrime: 1.675, varBase: 2.675, varSurf: 0.825, flat35: 2.650, nikkei: 17225, condoPrice: 5480, itochu: 168.0 },
  { ym: '2007-06', stPrime: 1.875, varBase: 2.875, varSurf: 1.025, flat35: 2.850, nikkei: 17850, condoPrice: 5635, itochu: 192.0 },
  { ym: '2008-10', stPrime: 1.875, varBase: 2.875, varSurf: 1.025, flat35: 2.500, nikkei: 8576,  condoPrice: 5542, itochu: 109.8 },
  { ym: '2009-06', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 2.450, nikkei: 9958,  condoPrice: 5120, itochu: 115.0 },
  { ym: '2010-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 2.200, nikkei: 10229, condoPrice: 5080, itochu: 152.0 },
  { ym: '2011-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 2.080, nikkei: 8455,  condoPrice: 5210, itochu: 148.0 },
  { ym: '2012-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 1.900, nikkei: 10395, condoPrice: 5420, itochu: 175.0 },
  { ym: '2013-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 1.880, nikkei: 16291, condoPrice: 5850, itochu: 224.0 },
  { ym: '2014-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 1.540, nikkei: 17450, condoPrice: 6120, itochu: 256.0 },
  { ym: '2015-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 1.480, nikkei: 19033, condoPrice: 6480, itochu: 282.0 },
  { ym: '2016-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 1.100, nikkei: 19114, condoPrice: 6629, itochu: 278.0 },
  { ym: '2017-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 1.240, nikkei: 22764, condoPrice: 6950, itochu: 345.0 },
  { ym: '2018-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 1.350, nikkei: 20014, condoPrice: 7180, itochu: 350.0 },
  { ym: '2019-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 1.280, nikkei: 23656, condoPrice: 7290, itochu: 420.0 },
  { ym: '2020-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 1.310, nikkei: 27444, condoPrice: 7650, itochu: 510.0 },
  { ym: '2021-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 1.340, nikkei: 28791, condoPrice: 8140, itochu: 675.0 },
  { ym: '2022-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 1.620, nikkei: 26094, condoPrice: 8420, itochu: 820.0 },
  { ym: '2023-12', stPrime: 1.475, varBase: 2.475, varSurf: 0.475, flat35: 1.820, nikkei: 33464, condoPrice: 10250, itochu: 1120.0 },
  { ym: '2024-12', stPrime: 1.625, varBase: 2.625, varSurf: 0.625, flat35: 1.860, nikkei: 39894, condoPrice: 11680, itochu: 1520.0 },
  { ym: '2025-12', stPrime: 1.875, varBase: 2.875, varSurf: 0.875, flat35: 2.150, nikkei: 45200, condoPrice: 13450, itochu: 1710.0 },
  { ym: '2026-06', stPrime: 2.125, varBase: 3.125, varSurf: 1.025, flat35: 2.750, nikkei: 62340, condoPrice: 16200, itochu: 1865.0 },
  { ym: '2026-11', stPrime: 2.625, varBase: 3.625, varSurf: 1.332, flat35: 3.810, nikkei: 59350, condoPrice: 12800, itochu: 2310.0 }
];

function buildMonthList(startYm = '2006-12', count = 240) {
  const [sy, sm] = startYm.split('-').map(Number);
  const months = [];
  for (let i = 0; i < count; i++) {
    const totalMonths = (sy * 12 + (sm - 1)) + i;
    const year = Math.floor(totalMonths / 12);
    const month = (totalMonths % 12) + 1;
    const ym = `${year}-${String(month).padStart(2, '0')}`;
    months.push({ ym, year, month, index: i });
  }
  return months;
}

export function createInitialMonthlyRecords() {
  const timeline = buildMonthList('2006-12', 240);
  const snapMap = new Map(KEY_SNAPSHOTS.map((s) => [s.ym, s]));
  const snapIndices = timeline
    .map((t, idx) => ({ idx, ym: t.ym, snap: snapMap.get(t.ym) }))
    .filter((item) => Boolean(item.snap));

  const records = [];
  for (let i = 0; i < timeline.length; i++) {
    const { ym, year, month } = timeline[i];
    let left = snapIndices[0];
    let right = snapIndices[snapIndices.length - 1];

    for (let k = 0; k < snapIndices.length - 1; k++) {
      if (i >= snapIndices[k].idx && i <= snapIndices[k + 1].idx) {
        left = snapIndices[k];
        right = snapIndices[k + 1];
        break;
      }
    }

    const span = Math.max(1, right.idx - left.idx);
    const ratio = (i - left.idx) / span;
    const lerp = (a, b, digits = 3) => {
      const val = a + (b - a) * ratio;
      const factor = Math.pow(10, digits);
      return Math.round(val * factor) / factor;
    };

    const stPrime = lerp(left.snap.stPrime, right.snap.stPrime, 3);
    const varBase = lerp(left.snap.varBase, right.snap.varBase, 3);
    const varSurf = lerp(left.snap.varSurf, right.snap.varSurf, 3);
    const flat35 = lerp(left.snap.flat35, right.snap.flat35, 3);
    const nikkei = Math.round(lerp(left.snap.nikkei, right.snap.nikkei, 0));
    const condoPrice = Math.round(lerp(left.snap.condoPrice, right.snap.condoPrice, 0));
    const itochu = lerp(left.snap.itochu, right.snap.itochu, 1);

    const prevNikkei = i === 0 ? nikkei : records[i - 1].nikkei;
    const prevCondo = i === 0 ? condoPrice : records[i - 1].condoPrice;

    records.push({
      ym,
      year,
      month,
      stPrime,
      varBase,
      varSurf,
      flat35,
      nikkei,
      condoPrice,
      nikkeiMom: i === 0 || prevNikkei === 0 ? 0 : (nikkei - prevNikkei) / prevNikkei,
      condoMom: i === 0 || prevCondo === 0 ? 0 : (condoPrice - prevCondo) / prevCondo,
      itochu
    });
  }
  return records;
}

export function computeAnnualSummary(records) {
  const baseCondo = records.length > 0 && records[0].condoPrice > 0 ? records[0].condoPrice : 5480;
  const grouped = new Map();

  for (const r of records) {
    if (!grouped.has(r.year)) {
      grouped.set(r.year, []);
    }
    grouped.get(r.year).push(r);
  }

  const avg = (arr, key) => arr.reduce((acc, item) => acc + Number(item[key] || 0), 0) / arr.length;

  return Array.from(grouped.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, rows]) => {
      const condoAvg = avg(rows, 'condoPrice');
      return {
        year,
        monthsCount: rows.length,
        stPrime: avg(rows, 'stPrime'),
        varBase: avg(rows, 'varBase'),
        varSurf: avg(rows, 'varSurf'),
        flat35: avg(rows, 'flat35'),
        nikkei: avg(rows, 'nikkei'),
        condoPrice: condoAvg,
        condoMultiplier: condoAvg / baseCondo,
        itochu: avg(rows, 'itochu')
      };
    });
}