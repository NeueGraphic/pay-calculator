import type { FY } from './types'

// FY2024-25: one rate applied to total repayment income
const HECS_RATES_2425: Array<[number, number, number]> = [
  // [from, to, rate]
  [54435,  59518,  0.010],
  [59519,  63089,  0.020],
  [63090,  66875,  0.025],
  [66876,  70888,  0.030],
  [70889,  75140,  0.035],
  [75141,  79649,  0.040],
  [79650,  84429,  0.045],
  [84430,  89494,  0.050],
  [89495,  94856,  0.055],
  [94857, 100514,  0.060],
  [100515, 106538, 0.065],
  [106539, 112944, 0.070],
  [112945, 119752, 0.075],
  [119753, 126982, 0.080],
  [126983, 134652, 0.085],
  [134653, 142787, 0.090],
  [142788, 151415, 0.095],
  [151416, Infinity, 0.100],
]

// From FY2025-26: marginal system (ATO study and training loan thresholds)
//   nil up to `threshold`
//   15c per $1 over `threshold` up to `second`
//   base + 17c per $1 over `second` up to `top`
//   10% of total repayment income above `top`
interface MarginalHECS {
  threshold: number
  second: number
  top: number
}

const HECS_MARGINAL: Partial<Record<FY, MarginalHECS>> = {
  '2526': { threshold: 67000, second: 125000, top: 179285 },
  '2627': { threshold: 69528, second: 129717, top: 186050 },
}

export function calcHECS(income: number, fy: FY): number {
  if (fy === '2425') {
    const band = HECS_RATES_2425.find(([from, to]) => income >= from && income <= to)
    if (!band) return 0
    return income * band[2]
  }

  const t = HECS_MARGINAL[fy]
  if (!t || income <= t.threshold) return 0
  if (income <= t.second) return (income - t.threshold) * 0.15
  if (income <= t.top) {
    const base = (t.second - t.threshold) * 0.15
    return base + (income - t.second) * 0.17
  }
  return income * 0.10
}
