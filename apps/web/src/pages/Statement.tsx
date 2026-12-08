import { useState } from "react";
import { nextNumber, parseMoney, postOperation, type Operation, type OperationKind } from "@atria/domain";
import { Button, Card, Field, NumberField, PageHead } from "@atria/ui";
import { formatMoney, t } from "@atria/i18n";
import { useNavigate } from "react-router-dom";
import { useStore } from "../store";

const ALL_KINDS = Object.keys(t.statement.kinds) as OperationKind[];
const CASH_HIDDEN: OperationKind[] = ["doKasy", "doBanku", "oplata", "odsetki"];
interface Row { kind: OperationKind; amount: string }

export function StatementPage({ cash = false }: { cash?: boolean }) {
  const KINDS = cash ? ALL_KINDS.filter((k) => !CASH_HIDDEN.includes(k)) : ALL_KINDS;
  const txt = cash ? t.cashReport : t.statement;
  const { addStatement, docs } = useStore();
  const nav = useNavigate();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [manual, setManual] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[]>([{ kind: "dotacja", amount: "" }]);
  const [touched, setTouched] = useState(false);
  const autoNo = nextNumber("monthly", cash ? "RK" : "WB", date, docs);
  const number = manual ?? autoNo;
  const ops: Operation[] = rows.map((r) => ({ kind: r.kind, amount: parseMoney(r.amount) ?? 0, account: "409" }));
  const valid = number.trim() !== "" && ops.every((o) => o.amount > 0) && rows.length > 0;
  const set = (i: number, p: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...p } : r)));

  return (
    <>
      <PageHead title={txt.title} lead={txt.lead} />
      <Card>
        <NumberField label={t.documents.cols.number} auto={autoNo} value={manual} onChange={setManual} error={touched && !number.trim() ? t.form.errRequired : null} texts={t.numbers} />
        <Field label={t.form.date} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </Card>
      <div style={{ height: 16 }} />
      {rows.map((r, i) => (
        <Card key={i}>
          <div className="at-field">
            <label htmlFor={`k${i}`}>{t.statement.operation} {i + 1}</label>
            <select id={`k${i}`} value={r.kind} onChange={(e) => set(i, { kind: e.target.value as OperationKind })}>
              {KINDS.map((k) => <option key={k} value={k}>{t.statement.kinds[k]}</option>)}
            </select>
          </div>
          <Field label={t.form.amount} mono inputMode="decimal" value={r.amount} onChange={(e) => set(i, { amount: e.target.value })}
            error={touched && !(parseMoney(r.amount) && parseMoney(r.amount)! > 0) ? t.form.errAmount : null} />
          <p className="hint">{postOperation(ops[i], cash).map((e) => `Wn ${e.debit} / Ma ${e.credit}: ${formatMoney(e.amount)}`).join("; ") || t.statement.noEntry}</p>
          {rows.length > 1 && <Button variant="line" onClick={() => setRows(rows.filter((_, j) => j !== i))}>{t.statement.remove}</Button>}
        </Card>
      ))}
      <div className="actions">
        <Button variant="line" onClick={() => setRows([...rows, { kind: "oplata", amount: "" }])}>{t.statement.addRow}</Button>
        <Button variant="accent" onClick={async () => { if (!valid) return setTouched(true); await addStatement({ date, number: number.trim(), ops, cash }); nav("/dziennik"); }}>{txt.save}</Button>
      </div>
    </>
  );
}
