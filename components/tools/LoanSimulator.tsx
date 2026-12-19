"use client";

import React, { useState, useMemo } from "react";
import { Download, Info } from "lucide-react";

type AmortizationSystem = "frances" | "aleman";

interface AmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

interface Preset {
  id: string;
  label: string;
  amount: number;
  tea: number;
  months: number;
}

const PRESETS: Preset[] = [
  { id: "personal", label: "Préstamo personal", amount: 10000, tea: 22, months: 24 },
  { id: "vehicular", label: "Vehicular", amount: 45000, tea: 15, months: 48 },
  { id: "mype", label: "Capital de trabajo (Mype)", amount: 30000, tea: 28, months: 36 },
  { id: "hipotecario", label: "Hipotecario", amount: 250000, tea: 9.5, months: 240 },
];

const moneyFormatter = new Intl.NumberFormat("es-PE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatMoney(value: number): string {
  return `S/ ${moneyFormatter.format(value)}`;
}

/** TCEA referencial: tasa interna de retorno anualizada del flujo (monto recibido vs. cuotas + costos mensuales). */
function computeTcea(principal: number, payments: number[], monthlyExtra: number): number {
  if (principal <= 0 || payments.length === 0) return 0;
  const npv = (r: number) => {
    let total = -principal;
    for (let i = 0; i < payments.length; i++) {
      total += (payments[i] + monthlyExtra) / Math.pow(1 + r, i + 1);
    }
    return total;
  };
  let low = 0;
  let high = 1;
  if (npv(low) <= 0) return 0;
  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    if (npv(mid) > 0) low = mid;
    else high = mid;
  }
  const monthly = (low + high) / 2;
  return (Math.pow(1 + monthly, 12) - 1) * 100;
}

export function LoanSimulator() {
  const [amount, setAmount] = useState(10000);
  const [tea, setTea] = useState(22);
  const [months, setMonths] = useState(24);
  const [system, setSystem] = useState<AmortizationSystem>("frances");
  const [extraCost, setExtraCost] = useState(0);

  const simulation = useMemo(() => {
    const P = Math.max(0, Number.isFinite(amount) ? amount : 0);
    const n = Math.max(1, Math.min(480, Math.floor(Number.isFinite(months) ? months : 1)));
    const rAnnual = Math.max(0, Number.isFinite(tea) ? tea : 0);

    // TEM = (1 + TEA)^(1/12) - 1
    const tem = Math.pow(1 + rAnnual / 100, 1 / 12) - 1;

    const rows: AmortizationRow[] = [];
    let balance = P;
    let totalInterest = 0;
    let totalPaid = 0;

    if (system === "frances") {
      const fixedPayment =
        tem === 0 ? P / n : (P * (tem * Math.pow(1 + tem, n))) / (Math.pow(1 + tem, n) - 1);

      for (let m = 1; m <= n; m++) {
        const interest = balance * tem;
        let principal = fixedPayment - interest;
        let payment = fixedPayment;

        if (m === n) {
          principal = balance;
          payment = principal + interest;
          balance = 0;
        } else {
          balance = Math.max(0, balance - principal);
        }

        totalInterest += interest;
        totalPaid += payment;
        rows.push({ month: m, payment, principal, interest, balance });
      }
    } else {
      const fixedPrincipal = P / n;
      for (let m = 1; m <= n; m++) {
        const interest = balance * tem;
        const principal = m === n ? balance : fixedPrincipal;
        const payment = principal + interest;
        balance = m === n ? 0 : Math.max(0, balance - principal);

        totalInterest += interest;
        totalPaid += payment;
        rows.push({ month: m, payment, principal, interest, balance });
      }
    }

    const extra = Math.max(0, Number.isFinite(extraCost) ? extraCost : 0);
    const tcea = computeTcea(P, rows.map((r) => r.payment), extra);

    return {
      temPct: tem * 100,
      tcea,
      firstPayment: rows[0]?.payment ?? 0,
      lastPayment: rows[rows.length - 1]?.payment ?? 0,
      totalInterest,
      totalPaid,
      rows,
    };
  }, [amount, tea, months, system, extraCost]);

  function applyPreset(preset: Preset) {
    setAmount(preset.amount);
    setTea(preset.tea);
    setMonths(preset.months);
  }

  function handleExportCsv() {
    const header = ["Mes", "Cuota (S/)", "Capital (S/)", "Interés (S/)", "Saldo restante (S/)"];
    const lines = [
      header.join(","),
      ...simulation.rows.map((r) =>
        [r.month, r.payment.toFixed(2), r.principal.toFixed(2), r.interest.toFixed(2), r.balance.toFixed(2)].join(",")
      ),
    ];

    // BOM UTF-8 para que Excel reconozca las tildes
    const csvContent = "\uFEFF" + lines.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kamay-cronograma-${system}-${months}m.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const capitalPct = simulation.totalPaid > 0 ? (amount / simulation.totalPaid) * 100 : 100;
  const interestPct = simulation.totalPaid > 0 ? (simulation.totalInterest / simulation.totalPaid) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Ejemplos peruanos */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-slate-500">Ejemplos referenciales:</span>
        {PRESETS.map((preset) => {
          const selected = amount === preset.amount && tea === preset.tea && months === preset.months;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                selected
                  ? "border-[#0A0A0A] bg-[#0A0A0A] text-white"
                  : "border-[#E4E4E7] bg-white text-slate-700 hover:border-[#0A0A0A]"
              }`}
            >
              {preset.label}
              <span className="ml-2 font-mono text-[11px] opacity-70">
                S/ {moneyFormatter.format(preset.amount).replace(/\.00$/, "")} · {preset.months}m · {preset.tea}%
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Inputs */}
        <div className="space-y-5 rounded-lg border border-[#E4E4E7] bg-white p-5 sm:p-6 lg:col-span-5">
          <div>
            <label htmlFor="loan-amount" className="text-xs font-semibold text-[#0A0A0A]">
              Monto del préstamo (S/)
            </label>
            <div className="relative mt-2">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500">
                S/
              </span>
              <input
                id="loan-amount"
                type="number"
                min={100}
                step={500}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                className="h-11 w-full rounded-md border border-[#E4E4E7] pl-10 pr-3.5 text-sm font-medium text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-black/10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="loan-rate" className="block text-xs font-semibold text-[#0A0A0A]">
              TEA — Tasa Efectiva Anual (%)
            </label>
            <input
              id="loan-rate"
              type="number"
              min={0}
              max={200}
              step={0.1}
              value={tea}
              onChange={(e) => setTea(Math.max(0, Number(e.target.value)))}
              className="mt-2 h-11 w-full rounded-md border border-[#E4E4E7] px-3.5 text-sm font-medium text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-black/10"
            />
            <p className="mt-1.5 font-mono text-[11px] text-slate-500">
              TEM = (1 + TEA)^(1/12) − 1 = {simulation.temPct.toFixed(4)}% mensual
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#0A0A0A]">
              <label htmlFor="loan-months">Plazo en meses</label>
              <span className="tabular-nums text-slate-500">
                {months} meses ({(months / 12).toFixed(1)} años)
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="range"
                min={1}
                max={120}
                value={Math.min(120, months)}
                onChange={(e) => setMonths(Number(e.target.value))}
                aria-label="Plazo en meses (control deslizante)"
                className="flex-1"
              />
              <input
                id="loan-months"
                type="number"
                min={1}
                max={480}
                value={months}
                onChange={(e) => setMonths(Math.max(1, Math.min(480, Number(e.target.value) || 1)))}
                className="h-10 w-20 rounded-md border border-[#E4E4E7] px-2.5 text-center text-sm font-medium"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#0A0A0A]">Sistema de amortización</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSystem("frances")}
                aria-pressed={system === "frances"}
                className={`rounded-md px-3 py-2.5 text-left transition-colors ${
                  system === "frances"
                    ? "bg-[#0A0A0A] text-white"
                    : "border border-[#E4E4E7] bg-white text-slate-700 hover:border-[#0A0A0A]"
                }`}
              >
                <span className="block text-xs font-semibold">Cuota fija</span>
                <span className={`mt-0.5 block text-[11px] ${system === "frances" ? "text-slate-300" : "text-slate-500"}`}>
                  Sistema Francés
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSystem("aleman")}
                aria-pressed={system === "aleman"}
                className={`rounded-md px-3 py-2.5 text-left transition-colors ${
                  system === "aleman"
                    ? "bg-[#0A0A0A] text-white"
                    : "border border-[#E4E4E7] bg-white text-slate-700 hover:border-[#0A0A0A]"
                }`}
              >
                <span className="block text-xs font-semibold">Cuota decreciente</span>
                <span className={`mt-0.5 block text-[11px] ${system === "aleman" ? "text-slate-300" : "text-slate-500"}`}>
                  Sistema Alemán
                </span>
              </button>
            </div>
          </div>

          <div className="border-t border-[#EFEFEF] pt-4">
            <label htmlFor="loan-extra" className="block text-xs font-semibold text-[#0A0A0A]">
              Seguros y comisiones mensuales (S/, opcional)
            </label>
            <input
              id="loan-extra"
              type="number"
              min={0}
              step={1}
              value={extraCost}
              onChange={(e) => setExtraCost(Math.max(0, Number(e.target.value)))}
              className="mt-2 h-10 w-full rounded-md border border-[#E4E4E7] px-3.5 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-black/10"
            />
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
              Solo afecta la TCEA referencial. El cronograma no los incluye.
            </p>
          </div>
        </div>

        {/* Resumen */}
        <div className="flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-white p-5 sm:p-6 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEFEF] pb-4">
              <div>
                <h2 className="text-base font-semibold text-[#0A0A0A]">Resumen del crédito</h2>
                <p className="text-xs text-slate-500">
                  {system === "frances" ? "Cuota fija (Sistema Francés)" : "Cuota decreciente (Sistema Alemán)"}
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-2 rounded-md bg-[#0A0A0A] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-black"
              >
                <Download className="h-4 w-4" />
                <span>Exportar CSV (Excel)</span>
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-md border border-[#E4E4E7] bg-[#E4E4E7] sm:grid-cols-4">
              <div className="bg-[#FAFAFA] p-4">
                <span className="text-xs font-medium text-slate-500">
                  {system === "frances" ? "Cuota mensual" : "Primera cuota"}
                </span>
                <p className="mt-1.5 text-lg font-semibold text-[#0A0A0A] tabular-nums">
                  {formatMoney(simulation.firstPayment)}
                </p>
                {system === "aleman" && (
                  <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                    Última: {formatMoney(simulation.lastPayment)}
                  </p>
                )}
              </div>

              <div className="bg-[#FAFAFA] p-4">
                <span className="text-xs font-medium text-slate-500">Total de intereses</span>
                <p className="mt-1.5 text-lg font-semibold text-[#0A0A0A] tabular-nums">
                  {formatMoney(simulation.totalInterest)}
                </p>
              </div>

              <div className="bg-[#FAFAFA] p-4">
                <span className="text-xs font-medium text-slate-500">Total a pagar</span>
                <p className="mt-1.5 text-lg font-semibold text-[#0A0A0A] tabular-nums">
                  {formatMoney(simulation.totalPaid)}
                </p>
              </div>

              <div className="bg-[#FAFAFA] p-4">
                <span className="text-xs font-medium text-slate-500">TCEA referencial</span>
                <p className="mt-1.5 text-lg font-semibold text-[#0A0A0A] tabular-nums">
                  {simulation.tcea.toFixed(2)}%
                </p>
                <p className="mt-1 text-[11px] text-slate-500">TEA: {tea}%</p>
              </div>
            </div>

            <div className="mt-5 border-t border-[#EFEFEF] pt-5">
              <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                <span>
                  Capital: <strong className="text-[#0A0A0A]">{capitalPct.toFixed(1)}%</strong>
                </span>
                <span>
                  Intereses: <strong className="text-[#E14925]">{interestPct.toFixed(1)}%</strong>
                </span>
              </div>
              <div className="mt-2 flex h-2 w-full overflow-hidden rounded bg-[#F5F4F0]">
                <div className="bg-[#0A0A0A] transition-all duration-200" style={{ width: `${capitalPct}%` }} />
                <div className="bg-[#E14925] transition-all duration-200" style={{ width: `${interestPct}%` }} />
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-2.5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 text-xs leading-relaxed text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            <p>
              Simulación referencial. No incluye seguro de desgravamen, seguro del bien, portes ni
              comisiones propias de cada entidad (BCP, Interbank, BBVA, Scotiabank, cajas
              municipales, financieras). La cuota final y la TCEA oficial figuran en la hoja
              resumen que entrega tu entidad financiera.
            </p>
          </div>
        </div>
      </div>

      {/* Cronograma */}
      <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
        <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-3.5">
          <h3 className="text-sm font-semibold text-[#0A0A0A]">
            Cronograma de pagos ({simulation.rows.length} cuotas)
          </h3>
          <span className="font-mono text-xs text-slate-500">montos en S/</span>
        </div>

        <div className="max-h-[460px] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 border-b border-[#E4E4E7] bg-[#FAFAFA] text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3">Mes</th>
                <th className="px-4 py-3 text-right">Cuota</th>
                <th className="px-4 py-3 text-right">Capital</th>
                <th className="px-4 py-3 text-right">Interés</th>
                <th className="px-4 py-3 text-right">Saldo restante</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFEF] tabular-nums">
              {simulation.rows.map((row) => (
                <tr key={row.month} className="hover:bg-[#FAFAFA]">
                  <td className="px-4 py-2.5 text-xs font-medium text-slate-500">{row.month}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-[#0A0A0A]">{formatMoney(row.payment)}</td>
                  <td className="px-4 py-2.5 text-right text-slate-700">{formatMoney(row.principal)}</td>
                  <td className="px-4 py-2.5 text-right text-slate-600">{formatMoney(row.interest)}</td>
                  <td className="px-4 py-2.5 text-right text-slate-600">{formatMoney(row.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
