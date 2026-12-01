const amount = value => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
export function netArea(item) {
  if (Number(item.grossArea) > 0) return Math.max(Number(item.grossArea) - amount(item.deductions), 0);
  return amount(item.area) / (1 + amount(item.wastePercent) / 100);
}
export function restoreLabor(items) {
  return (items || []).map(item => {
    if (!item.globalLaborBaseV142) return item;
    const {globalLaborBaseV142, globalLaborV142, ...base} = item;
    for (const key of ['laborMode', 'laborCostM2', 'laborTotal', 'laborCost', 'cost', 'costPerM2']) delete base[key];
    return {...base, ...globalLaborBaseV142};
  });
}
export function allocateLabor(items, contracts) {
  const allocations = new Map();
  for (const contract of contracts || []) {
    const selected = items.filter(item => item.kind !== 'product' && contract.itemIds.includes(item.id) && !allocations.has(item.id));
    const weights = selected.map(item => contract.distribution === 'manual' ? amount(contract.weights?.[item.id]) : netArea(item));
    const sum = weights.reduce((a, b) => a + b, 0);
    if (!selected.length || sum <= 0) continue;
    const cents = Math.round(amount(contract.total) * 100);
    const exact = weights.map(weight => cents * weight / sum);
    const shares = exact.map(Math.floor);
    const order = exact.map((value, index) => ({index, remainder: value - shares[index]})).sort((a, b) => b.remainder - a.remainder);
    for (let left = cents - shares.reduce((a, b) => a + b, 0), i = 0; i < left; i++) shares[order[i].index]++;
    selected.forEach((item, i) => allocations.set(item.id, {contractId: contract.id, applicator: contract.applicator, total: amount(contract.total), allocated: shares[i] / 100}));
  }
  return allocations;
}
export function applyGlobalLabor(items, contracts) {
  const base = restoreLabor(items), allocations = allocateLabor(base, contracts);
  return base.map(item => {
    const globalLaborV142 = allocations.get(item.id);
    if (!globalLaborV142) return item;
    const globalLaborBaseV142 = Object.fromEntries(['laborMode', 'laborCostM2', 'laborTotal', 'laborCost', 'cost', 'costPerM2'].filter(key => key in item).map(key => [key, item[key]]));
    const labor = globalLaborV142.allocated;
    return item.kind === 'turnkey' ? {...item, globalLaborBaseV142, globalLaborV142, laborMode:'day', laborCostM2:0, laborTotal:labor, costPerM2:amount(item.materialCostM2) + amount(item.otherCostM2) + (item.area > 0 ? labor / item.area : 0)} : {...item, globalLaborBaseV142, globalLaborV142, laborMode:'day', laborCost:labor, cost:amount(item.materialCost) + amount(item.otherCost) + labor};
  });
}
export function contractErrors(items, contracts) {
  const errors = [], assigned = new Set();
  for (const contract of contracts || []) {
    const selected = items.filter(item => item.kind !== 'product' && contract.itemIds.includes(item.id));
    if (!String(contract.applicator || '').trim()) errors.push('Indica el nombre del aplicador.');
    if (!(amount(contract.total) > 0)) errors.push('Indica un monto global mayor que cero.');
    if (!selected.length) errors.push('Selecciona al menos una partida para cada acuerdo.');
    if (contract.itemIds.some(id => !selected.some(item => item.id === id))) errors.push('Una partida del acuerdo fue eliminada; revisa su alcance.');
    const sum = selected.reduce((sum,item) => sum + (contract.distribution === 'manual' ? amount(contract.weights?.[item.id]) : netArea(item)), 0);
    if (sum <= 0) errors.push('El reparto necesita área neta o porcentajes mayores que cero.');
    if (contract.distribution === 'manual' && Math.abs(sum - 100) > 0.001) errors.push('Los porcentajes del reparto manual deben sumar 100%.');
    for (const item of selected) {if (assigned.has(item.id)) errors.push('Una partida está incluida en dos acuerdos.');assigned.add(item.id);}
  }
  return [...new Set(errors)];
}
