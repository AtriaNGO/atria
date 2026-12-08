import { Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { ageOn, belowMinHourly, nextBillNumber, birthDateFromPesel, buildHrDocument, calcPayroll, HR_DOC_KINDS, hrTitle, MINOR_ONLY, parseMoney, toWordHtml, unfilledMarkers, type HrDocKind, type ContractType, type Person, type ZusMode } from "@atria/domain";
import { Badge, Button, Card, EmptyState, Field, NumberField, PageHead, Sheet, FilterBar, FilterSelect } from "@atria/ui";
import { AppWizard } from "../Wizard";
import { formatDate, formatMoney, t } from "@atria/i18n";
import { useStore } from "../store";
import { useFilters } from "../useFilters";
import { useConfirm } from "../useConfirm";

const today = () => new Date().toISOString().slice(0, 10);

function NewPerson({ onClose }: { onClose: () => void }) {
  const { addPerson } = useStore();
  const [v, setV] = useState({ firstName: "", lastName: "", role: "", pesel: "", guardian: "", zus: "full" as ZusMode });
  const [touched, setTouched] = useState(false);
  const birth = birthDateFromPesel(v.pesel.trim());
  const isMinor = !!birth && ageOn(birth, today()) < 18;
  const err = { guardian: !isMinor || v.guardian.trim() ? null : t.hr.errGuardian, firstName: v.firstName.trim() ? null : t.form.errRequired, lastName: v.lastName.trim() ? null : t.form.errRequired, pesel: birth ? null : t.hr.errPesel };
  const save = async () => {
    if (err.firstName || err.lastName || err.pesel || err.guardian) return setTouched(true);
    await addPerson({ firstName: v.firstName.trim(), lastName: v.lastName.trim(), pesel: v.pesel.trim(), birthDate: birth!, zus: v.zus, ...(v.role.trim() ? { role: v.role.trim() } : {}), ...(isMinor ? { guardian: v.guardian.trim() } : {}) });
    onClose();
  };
  return (
    <AppWizard title={t.hr.addPerson} titleId="np2" onClose={onClose} saveLabel={t.hr.savePerson} onSave={save} onInvalid={() => setTouched(true)}
      summary={[
        { label: t.hr.firstName, value: v.firstName.trim() }, { label: t.hr.lastName, value: v.lastName.trim() },
        { label: t.hr.pesel, value: v.pesel.trim().replace(/^(\d{6})\d+/, "$1*****") }, { label: t.hr.zus, value: t.hr.zusOptions[v.zus] },
        ...(isMinor ? [{ label: t.hr.guardian, value: v.guardian.trim() }] : []),
      ]}
      steps={[
        { title: t.hr.stepWho, valid: !err.firstName && !err.lastName && !err.pesel && !err.guardian, content: (
          <>
                  <p role="note" className="muted">{t.hr.demoWarn}</p>
            <Field required label={t.hr.firstName} autoComplete="off" value={v.firstName} error={touched ? err.firstName : null} onChange={(e) => setV({ ...v, firstName: e.target.value })} />
            <Field required label={t.hr.lastName} autoComplete="off" value={v.lastName} error={touched ? err.lastName : null} onChange={(e) => setV({ ...v, lastName: e.target.value })} />
            <Field label={t.hr.role} hint={t.hr.roleHint} autoComplete="off" value={v.role} onChange={(e) => setV({ ...v, role: e.target.value })} />
            <Field required label={t.hr.pesel} hint={t.hr.peselHint} mono inputMode="numeric" autoComplete="off" value={v.pesel} error={touched ? err.pesel : null} onChange={(e) => setV({ ...v, pesel: e.target.value })} />
            {isMinor && <Field label={t.hr.guardian} hint={t.hr.guardianHint} autoComplete="off" value={v.guardian} error={touched ? err.guardian : null} onChange={(e) => setV({ ...v, guardian: e.target.value })} />}
          </>) },
        { title: t.hr.stepZus, valid: true, content: (
          <div className="at-field"><label htmlFor="pz">{t.hr.zus}</label>
            <select id="pz" value={v.zus} onChange={(e) => setV({ ...v, zus: e.target.value as ZusMode })}>
              {(Object.keys(t.hr.zusOptions) as ZusMode[]).map((k) => <option key={k} value={k}>{t.hr.zusOptions[k]}</option>)}
            </select></div>) },
      ]} />
  );
}

function NewBill({ people, onClose }: { people: Person[]; onClose: () => void }) {
  const { addBill, docs } = useStore();
  const [v, setV] = useState({ personId: people[0]?.id ?? "", type: "zlecenie" as ContractType, date: today(), gross: "", hours: "", copyright: false, sickness: false });
  const [touched, setTouched] = useState(false);
  const [manual, setManual] = useState<string | null>(null);
  const autoNo = nextBillNumber(v.date, docs.filter((d) => d.kind === "UZ").map((d) => d.number));
  const billNo = manual ?? autoNo;
  const person = people.find((p) => p.id === v.personId);
  const gross = parseMoney(v.gross) ?? 0;
  const hours = Number(v.hours.replace(",", ".")) || 0;
  const youthUsed = person ? docs.filter((d) => d.payroll?.personId === person.id && d.date.slice(0, 4) === v.date.slice(0, 4) && d.date <= v.date && ageOn(person.birthDate, d.date) < 26).reduce((s, d) => s + (d.payroll?.gross ?? 0), 0) : 0;
  const input = person ? { type: v.type, gross, zus: person.zus, under26: ageOn(person.birthDate, v.date) < 26, youthUsed, copyright: v.type === "dzielo" && v.copyright, sickness: v.type === "zlecenie" && v.sickness } : null;
  const calc = input && gross > 0 ? calcPayroll(input) : null;
  const err = {
    number: billNo.trim() ? null : t.form.errRequired,
    gross: gross > 0 ? null : t.form.errAmount,
    hours: v.type === "zlecenie" ? (hours <= 0 ? t.hr.errHours : belowMinHourly(gross, hours) ? t.hr.errMin : null) : null,
  };
  const row = (label: string, g: number, strong = false) => <tr><th scope="row">{label}</th><td className="num">{strong ? <strong>{formatMoney(g)}</strong> : formatMoney(g)}</td></tr>;
  const save = async () => {
    if (!person || err.number || err.gross || err.hours) return setTouched(true);
    await addBill({ person, input: input!, number: billNo.trim(), date: v.date, description: t.hr.types[v.type] });
    onClose();
  };
  return (
    <AppWizard title={t.hr.billTitle} titleId="nb" onClose={onClose} saveLabel={t.hr.saveBill} onSave={save} onInvalid={() => setTouched(true)}
      summary={[
        { label: t.hr.person, value: person ? `${person.firstName} ${person.lastName}` : "" }, { label: t.hr.type, value: t.hr.types[v.type] }, { label: t.hr.number, value: billNo.trim() },
        { label: t.hr.date, value: formatDate(v.date) },
        ...(calc ? [{ label: t.hr.gross, value: formatMoney(calc.gross) }, { label: t.hr.social, value: formatMoney(calc.social) }, { label: t.hr.health, value: formatMoney(calc.health) }, { label: t.hr.pit, value: formatMoney(calc.pit) }, { label: t.hr.net, value: formatMoney(calc.net) }] : []),
      ]}
      steps={[
        { title: t.hr.stepBillWho, valid: !!person && !err.number, content: (
          <>
            <div className="at-field"><label htmlFor="bp">{t.hr.person}</label>
              <select id="bp" value={v.personId} onChange={(e) => setV({ ...v, personId: e.target.value })}>{people.map((p) => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}</select></div>
            <div className="at-field"><label htmlFor="bt">{t.hr.type}</label>
              <select id="bt" value={v.type} onChange={(e) => setV({ ...v, type: e.target.value as ContractType })}>{(Object.keys(t.hr.types) as ContractType[]).map((k) => <option key={k} value={k}>{t.hr.types[k]}</option>)}</select></div>
            <Field label={t.hr.date} type="date" value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} />
            <NumberField label={t.hr.number} auto={autoNo} value={manual} onChange={setManual} error={touched ? err.number : null} texts={t.numbers} />
          </>) },
        { title: t.hr.stepBillAmount, valid: !err.gross && !err.hours, content: (
          <>
            <Field label={t.hr.gross} mono inputMode="decimal" value={v.gross} error={touched ? err.gross : null} onChange={(e) => setV({ ...v, gross: e.target.value })} />
            {v.type === "zlecenie" && <Field label={t.hr.hours} hint={t.hr.hoursHint} mono inputMode="decimal" value={v.hours} error={touched || hours > 0 ? err.hours : null} onChange={(e) => setV({ ...v, hours: e.target.value })} />}
            {v.type === "dzielo" && <label className="at-check"><input type="checkbox" checked={v.copyright} onChange={(e) => setV({ ...v, copyright: e.target.checked })} /> {t.hr.copyright}</label>}
            {v.type === "zlecenie" && person?.zus === "full" && <label className="at-check"><input type="checkbox" checked={v.sickness} onChange={(e) => setV({ ...v, sickness: e.target.checked })} /> {t.hr.sickness}</label>}
            {person && v.type !== "volunteer" && ageOn(person.birthDate, v.date) < 16 && <p role="note"><Badge tone="warn">{t.hr.minorBillWarn}</Badge></p>}
            {calc && (
              <Card>
                <h3>{t.hr.preview}</h3>
                <table className="at-table"><tbody>
                  {row(t.hr.gross, calc.gross)}{row(t.hr.social, calc.social)}{row(t.hr.health, calc.health)}{row(t.hr.pit, calc.pit)}{row(t.hr.net, calc.net, true)}{row(t.hr.employer, calc.employerZus)}
                </tbody></table>
                <p className="muted">{t.hr.ratesNote}</p>
              </Card>
            )}
          </>) },
      ]} />
  );
}

function PersonDocs({ person, onClose }: { person: Person; onClose: () => void }) {
  const { org } = useStore();
  const [kind, setKind] = useState<HrDocKind>("zlecenie");
  const [f, setF] = useState({ number: "", subject: "", amount: "", from: "", to: "", guardian: person.guardian ?? "" });
  const minor = ageOn(person.birthDate, today()) < 18;
  const kinds = HR_DOC_KINDS.filter((k) => minor || !MINOR_ONLY.includes(k));
  const doc = buildHrDocument(kind, { org: { name: org?.name ?? "", nip: org?.nip }, person, date: formatDate(today()), ...f });
  const missing = unfilledMarkers(doc.text);
  const download = () => {
    const url = URL.createObjectURL(new Blob([toWordHtml(doc.title, doc.text)], { type: "application/msword" }));
    const a = document.createElement("a");
    a.href = url; a.download = `${hrTitle(kind).toLowerCase().replace(/[^a-z0-9ąćęłńóśźż]+/g, "-")}.doc`;
    a.click(); URL.revokeObjectURL(url);
  };
  return (
    <Sheet title={`${t.hr.docs.title}: ${person.firstName} ${person.lastName}`} titleId="pd" onClose={onClose}>
      {minor && <p role="note"><Badge tone="warn">{t.hr.docs.minorNote}</Badge></p>}
      <p className="muted">{t.hr.docs.draftNote}</p>
      <div className="at-field"><label htmlFor="hk">{t.hr.docs.pick}</label>
        <select id="hk" value={kind} onChange={(e) => setKind(e.target.value as HrDocKind)}>{kinds.map((k) => <option key={k} value={k}>{hrTitle(k)}</option>)}</select></div>
      <fieldset className="at-group"><legend>{t.hr.docs.fill}</legend>
        {(Object.keys(f) as (keyof typeof f)[]).filter((k) => minor || k !== "guardian").map((k) => <Field key={k} label={t.hr.docs.fields[k]} autoComplete="off" mono={k === "amount"} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />)}
      </fieldset>
      <pre className="resolution" tabIndex={0} aria-label={doc.title}>{doc.text}</pre>
      <p role="status">{missing.length ? <Badge tone="warn">{t.hr.docs.unfilled(missing.map((m) => `{{${m}}}`).join(", "))}</Badge> : <Badge tone="ok">{t.hr.docs.allFilled}</Badge>}</p>
      <div className="actions"><Button variant="accent" onClick={() => window.print()}>{t.hr.docs.print}</Button><Button variant="line" onClick={download}>{t.hr.docs.word}</Button></div>
    </Sheet>
  );
}

export function PeoplePage() {
  const { people, docs, removePerson } = useStore();
  const confirm = useConfirm();
  const [sheet, setSheet] = useState<"person" | "bill" | null>(null);
  const [docsFor, setDocsFor] = useState<Person | null>(null);
  const [tab, setTab] = useState<"people" | "zus">("people");
  const f = useFilters();
  const bills = docs.filter((d) => d.payroll);
  const shownPeople = f.apply([...people].sort((a, b) => a.lastName.localeCompare(b.lastName, "pl")), { text: (p) => [p.firstName, p.lastName, `${p.firstName} ${p.lastName}`, p.role, p.guardian], kind: (p) => p.zus });
  const byMonth = useMemo(() => {
    const m = new Map<string, { n: number; gross: number; emp: number; payer: number; pit: number; net: number }>();
    for (const d of bills) {
      const k = d.date.slice(0, 7); const x = m.get(k) ?? { n: 0, gross: 0, emp: 0, payer: 0, pit: 0, net: 0 };
      x.n += 1; x.gross += d.payroll!.gross; x.emp += d.payroll!.employeeZus; x.payer += d.payroll!.employerZus; x.pit += d.payroll!.pit; x.net += d.payroll!.net; m.set(k, x);
    }
    return [...m.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [bills]);
  const add = <Button variant="accent" onClick={() => setSheet("person")}>{t.hr.addPerson}</Button>;
  return (
    <>
      <PageHead title={t.hr.title} lead={t.hr.lead} actions={people.length ? <Button variant="accent" onClick={() => setSheet("bill")}>{t.hr.newBill}</Button> : undefined} />
      <div className="at-seg proj-tabs" role="group" aria-label={t.hr.title}>
        <button type="button" aria-pressed={tab === "people"} onClick={() => setTab("people")}>{t.hr.people} ({people.length})</button>
        <button type="button" aria-pressed={tab === "zus"} onClick={() => setTab("zus")}>{t.hr.summary}</button>
      </div>
      {tab === "people" && (people.length === 0 ? <EmptyState title={t.hr.emptyTitle} text={t.hr.emptyText} action={add} /> : (
        <>
          <FilterBar search={f.search} onSearch={f.setSearch} count={shownPeople.length} total={people.length} onClear={f.clear} texts={{ ...t.filters, search: t.hr.searchPeople }}
            extra={<>
              <FilterSelect label={t.hr.zusCol} value={f.kind} onChange={f.setKind} options={[{ value: "", label: t.filters.all }, ...(["full", "healthOnly", "exempt"] as const).map((k) => ({ value: k, label: t.hr.zusOptions[k].split(" (")[0]! }))]} />
              <Button variant="line" className="at-btn-sm fb-add" onClick={() => setSheet("person")}>{t.hr.addPerson}</Button>
            </>} />
          <div className="table-wrap" tabIndex={0} role="region" aria-label={t.hr.people} style={{ ["--table-offset" as string]: "400px" }}>
            <table className="at-table stack"><caption className="sr-only">{t.hr.people}</caption>
              <thead><tr><th>{t.hr.nameCol}</th><th>{t.hr.roleCol}</th><th>{t.hr.ageCol}</th><th>{t.hr.zusCol}</th><th className="num">{t.hr.billsCol}</th><th><span className="sr-only">{t.hr.docs.button}</span></th></tr></thead>
              <tbody>{shownPeople.map((p) => {
                const mine = bills.filter((d) => d.payroll!.personId === p.id);
                const age = ageOn(p.birthDate, today());
                return (
                  <tr key={p.id}>
                    <th scope="row" data-label={t.hr.nameCol}><span className="cell-2"><span className="person-name">{p.firstName} {p.lastName}</span>{p.guardian && <span className="cell-sub">{t.hr.guardianShort}: {p.guardian}</span>}</span></th>
                    <td data-label={t.hr.roleCol}>{p.role || <span className="cell-sub">–</span>}</td>
                    <td data-label={t.hr.ageCol}><span className="cell-2"><span>{t.hr.age(age)} {age < 18 && <Badge tone="warn">{t.hr.minorBadge}</Badge>}</span><span className="cell-sub mono">{formatDate(p.birthDate)}</span></span></td>
                    <td data-label={t.hr.zusCol}><Badge tone={p.zus === "full" ? "info" : p.zus === "healthOnly" ? "warn" : "ok"}>{t.hr.zusOptions[p.zus].split(" (")[0]}</Badge></td>
                    <td data-label={t.hr.billsCol} className="num">{mine.length ? <span className="cell-2"><span>{formatMoney(mine.reduce((x, d) => x + d.payroll!.gross, 0))}</span><span className="cell-sub">{t.hr.billsCount(mine.length)}</span></span> : <span className="cell-sub">–</span>}</td>
                    <td className="actions">
                      <Button variant="line" className="at-btn-sm" onClick={() => setDocsFor(p)}>{t.hr.docs.button}</Button>
                      <button type="button" className="iconbtn icon-del" title={t.hr.remove} aria-label={`${t.hr.remove}: ${p.firstName} ${p.lastName}`} onClick={() => confirm.ask(`${p.firstName} ${p.lastName}`, () => removePerson(p.id))}><Trash2 aria-hidden="true" /></button>
                    </td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        </>
      ))}
      {tab === "zus" && (byMonth.length === 0 ? <p>{t.hr.summaryEmpty}</p> : (
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t.hr.summary} style={{ ["--table-offset" as string]: "330px" }}>
          <table className="at-table stack zus-table"><caption className="sr-only">{t.hr.summary}</caption>
            <thead><tr><th>{t.hr.month}</th><th className="num">{t.hr.billsCountCol}</th><th className="num">{t.hr.gross2}</th><th className="num">{t.hr.zusEmp}</th><th className="num">{t.hr.zusPayer}</th><th className="num">{t.hr.pitCol}</th><th className="num">{t.hr.netCol}</th></tr></thead>
            <tbody>{byMonth.map(([m, x]) => (
              <tr key={m}>
                <th scope="row" data-label={t.hr.month}>{t.hr.monthName(Number(m.slice(5, 7)))} {m.slice(0, 4)}</th>
                <td data-label={t.hr.billsCountCol} className="num">{x.n}</td>
                <td data-label={t.hr.gross2} className="num">{formatMoney(x.gross)}</td>
                <td data-label={t.hr.zusEmp} className="num">{formatMoney(x.emp)}</td>
                <td data-label={t.hr.zusPayer} className="num">{formatMoney(x.payer)}</td>
                <td data-label={t.hr.pitCol} className="num">{formatMoney(x.pit)}</td>
                <td data-label={t.hr.netCol} className="num">{formatMoney(x.net)}</td>
              </tr>))}
            </tbody>
            <tfoot><tr><th scope="row">{t.hr.totalYear}</th>
              <td className="num">{byMonth.reduce((s, [, x]) => s + x.n, 0)}</td>
              {(["gross", "emp", "payer", "pit", "net"] as const).map((k) => <td key={k} className="num"><strong>{formatMoney(byMonth.reduce((s, [, x]) => s + x[k], 0))}</strong></td>)}
            </tr></tfoot>
          </table>
        </div>
      ))}
      {docsFor && <PersonDocs person={docsFor} onClose={() => setDocsFor(null)} />}
      {sheet === "person" && <NewPerson onClose={() => setSheet(null)} />}
      {sheet === "bill" && <NewBill people={people} onClose={() => setSheet(null)} />}
      {confirm.dialog}
    </>
  );
}
