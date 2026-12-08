import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createDexieRepository, AuthService, SAMPLE_ORG, seedDocuments, type DocumentRepository } from "@atria/data";
import { postPayment, postPurchaseInvoice, type Document } from "@atria/domain";

interface Store {
  docs: Document[]; loading: boolean; orgName: string;
  addInvoice(i: { counterparty: string; number: string; date: string; amount: number }): Promise<void>;
  pay(id: string): Promise<void>;
}
const Ctx = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error("brak StoreProvider"); return s; };

export function StoreProvider({ children, repo }: { children: ReactNode; repo?: DocumentRepository }) {
  const repository = useMemo(() => repo ?? createDexieRepository(), [repo]);
  const org = AuthService.current().organizationId;
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => setDocs(await repository.list(org)), [repository, org]);

  useEffect(() => {
    (async () => {
      if ((await repository.list(org)).length === 0) for (const d of seedDocuments(org)) await repository.save(d);
      await reload();
      setLoading(false);
    })();
  }, [repository, org, reload]);

  const value: Store = {
    docs, loading, orgName: SAMPLE_ORG.name,
    async addInvoice(i) {
      await repository.save({
        id: crypto.randomUUID(), organizationId: org, kind: "FZ", number: i.number, date: i.date,
        counterparty: i.counterparty, description: "", amount: i.amount, paid: false, entries: postPurchaseInvoice(i.amount),
      });
      await reload();
    },
    async pay(id) {
      const d = docs.find((x) => x.id === id);
      if (!d || d.paid) return;
      await repository.save({ ...d, paid: true, entries: [...postPurchaseInvoice(d.amount), ...postPayment(d.amount)] });
      await reload();
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
