import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { calcDelegation, calcPayroll, shiftRange, type ContractType, type DelegationInput, type PayrollInput, type Vehicle } from "./index";

/** Zgodność ze szkicem: złote wyniki z `node tools/parity/gen.mjs`. Odstępstwa są wymienione w docs/DEVIATIONS.md. */
const golden = JSON.parse(readFileSync(resolve(__dirname, "../../../docs/parity/golden.json"), "utf8"));

describe("zgodność ze szkicem: zakres przesunięć", () => {
  it.each(golden.lineRange as never[])("plan/proc./tryb %j", ({ in: i, out }: { in: { plan: number; pct: number; mode: "change" | "increase" }; out: { min: number; max: number } }) => {
    expect(shiftRange(i.plan, i.pct, i.mode)).toEqual(out);
  });
});

const VEH: Record<string, Vehicle> = { big: "car", small: "carSmall", moto: "motorcycle", moped: "moped" };
describe("zgodność ze szkicem: delegacje i kilometrówka", () => {
  it.each(golden.tripCalc as never[])("%j", ({ in: i, out }: { in: { hours: number; km: number; vehicle: string; mB: number; mL: number; mD: number; tickets: number; hotel: number }; out: { km: number; diety: number; other: number; total: number } }) => {
    const input: DelegationInput = { hours: i.hours, vehicle: VEH[i.vehicle], km: i.km, meals: { breakfast: i.mB, lunch: i.mL, dinner: i.mD }, tickets: i.tickets, lodging: i.hotel, other: 0 };
    const r = calcDelegation(input);
    expect({ km: r.mileage, diety: r.allowance, total: r.total }).toEqual({ km: out.km, diety: out.diety, total: out.total });
  });
});

const PERSON = {
  full: { zus: "full", under26: false, sickness: false },
  fullSick: { zus: "full", under26: false, sickness: true },
  etat: { zus: "healthOnly", under26: false, sickness: false },
  studentExempt: { zus: "exempt", under26: true, sickness: false },
  youngFull: { zus: "full", under26: true, sickness: false },
} as const;
const KIND: Record<string, ContractType> = { zlecenie: "zlecenie", dzielo: "dzielo", wolontariat: "volunteer" };

describe("zgodność ze szkicem: rachunek", () => {
  it.each(golden.calcBill as never[])("%j", ({ in: i, out }: { in: { person: keyof typeof PERSON; kind: string; kup50: boolean; brutto: number }; out: { zusE: number; zusR: number; pit: number; netto: number } }) => {
    const p = PERSON[i.person];
    const input: PayrollInput = { type: KIND[i.kind], gross: i.brutto, zus: p.zus, under26: p.under26, sickness: p.sickness, copyright: i.kup50 };
    const r = calcPayroll(input);
    expect({ employeeCharges: r.employeeZus, employer: r.employerZus, pit: r.pit, net: r.net }).toEqual({ employeeCharges: out.zusE, employer: out.zusR, pit: out.pit, net: out.netto });
  });
});
