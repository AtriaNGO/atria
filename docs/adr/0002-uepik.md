# ADR-0002: UEPiK jako osobna strategia ewidencji

**Status:** Proposed  **Data:** 2026-12-08

## Kontekst
Ok. 20% organizacji prowadzi „uproszczoną” ewidencję (UEPiK, art. 10a ustawy o działalności pożytku publicznego i o wolontariacie), bez podwójnego zapisu. Wcześniejsze założenie „jeden silnik, dwa widoki” nie pasuje do tego reżimu.

## Decyzja
Wspólne: dokumenty, kontrahenci, projekty, dotacje, terminy. Ewidencja za interfejsem `BookkeepingRegime` z dwiema strategiami: `FullLedger` (dekrety Wn/Ma) i `Uepik` (wpisy przychodów i kosztów w kategoriach).

## Konsekwencje
- `domain` nie zakłada dekretów poza strategią `FullLedger`.
- Warunki stosowania i wzory zestawień UEPiK trzeba potwierdzić w przepisach (M6.0), nie z pamięci.
- Nawigacja zależy od trybu (bez Dziennika, ZOiS i Planu kont w UEPiK).
