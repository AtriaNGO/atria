import { useState } from "react";
import { nextNumber, parseMoney, postOperation, type Operation, type OperationKind } from "@atria/domain";
import { Button, Card, Field, NumberField, PageHead } from "@atria/ui";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { Trash2 } from "lucide-react";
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

  const acc = cash ? "100" : "130";
  const balance = docs.reduce((sum, d) => sum + d.entries.reduce((x, e) => x + (e.debit === acc ? e.amount : 0) - (e.credit === acc ? e.amount : 0), 0), 0);
  const history = docs.filter((d) => d.kind === (cash ? "RK" : "WB") || (cash && d.entries.some((e) => e.debit === "100" || e.credit === "100")))
    .sort((x, y) => y.date.localeCompare(x.date)).slice(0, 8)
    .map((d) => ({ d, flow: d.entries.reduce((x, e) => x + (e.debit === acc ? e.amount : 0) - (e.credit === acc ? e.amount : 0), 0) }));

  return (
    <>
      <PageHead title={txt.title} lead={txt.lead} />
      <div className="split">
        <div className="split-main">
          <Card className="stmt-head">
            <NumberField label={t.documents.cols.number} auto={autoNo} value={manual} onChange={setManual} error={touched && !number.trim() ? t.form.errRequired : null} texts={t.numbers} />
            <Field label={t.form.date} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Card>
          {rows.map((r, i) => (
            <Card key={i} className="stmt-op">
              <div className="stmt-op-row">
                <div className="at-field">
                  <label htmlFor={`k${i}`}>{t.statement.operation} {i + 1}</label>
                  <select id={`k${i}`} value={r.kind} onChange={(e) => set(i, { kind: e.target.value as OperationKind })}>
                    {KINDS.map((k) => <option key={k} value={k}>{t.statement.kinds[k]}</option>)}
                  </select>
                </div>
                <Field label={t.form.amount} mono inputMode="decimal" value={r.amount} onChange={(e) => set(i, { amount: e.target.value })}
                  error={touched && !(parseMoney(r.amount) && parseMoney(r.amount)! > 0) ? t.form.errAmount : null} />
                {rows.length > 1 && <button type="button" className="iconbtn icon-del" title={t.statement.remove} aria-label={`${t.statement.remove} ${i + 1}`} onClick={() => setRows(rows.filter((_, j) => j !== i))}><Trash2 aria-hidden /></button>}
              </div>
              <p className="hint stmt-post">{postOperation(ops[i], cash).map((e) => `Wn ${e.debit} / Ma ${e.credit}: ${formatMoney(e.amount)}`).join("; ") || t.statement.noEntry}</p>
            </Card>
          ))}
          <div className="actions">
            <Button variant="line" onClick={() => setRows([...rows, { kind: "oplata", amount: "" }])}>{t.statement.addRow}</Button>
            <Button variant="accent" onClick={async () => { if (!valid) return setTouched(true); await addStatement({ date, number: number.trim(), ops, cash }); nav("/dziennik"); }}>{txt.save}</Button>
          </div>
        </div>
        <Card className="stmt-side">
          <p className="muted">{cash ? t.statement.cashBalance : t.statement.bankBalance}</p>
          <p className="mono big">{formatMoney(balance)}</p>
          <h2 className="tpl-sub">{t.statement.recent}</h2>
          {history.length === 0 ? <p className="muted">{t.statement.noRecent}</p> : (
            <ul className="plain dash-list stmt-hist">
              {history.map(({ d, flow }) => (
                <li key={d.id}>
                  <span className="cell-2"><span>{d.description || d.counterparty}</span><span className="cell-sub"><span className="mono">{formatDate(d.date)}</span> · {d.counterparty}</span></span>
                  <span className={`mono ${flow >= 0 ? "in" : "out"}`}>{flow >= 0 ? "+" : "−"}{formatMoney(Math.abs(flow))}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
