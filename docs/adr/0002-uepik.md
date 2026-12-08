# ADR-0002: UEPiK jako osobna strategia ewidencji

**Status:** Accepted (struktura zestawienia potwierdzona ze źródła; limit i warunki do potwierdzenia przez księgową)  **Data:** 2026-12-08

## Kontekst
Ok. 20% organizacji prowadzi „uproszczoną” ewidencję (UEPiK, art. 10a ustawy o działalności pożytku publicznego i o wolontariacie), bez podwójnego zapisu. Wcześniejsze założenie „jeden silnik, dwa widoki” nie pasuje do tego reżimu.

## Decyzja
Wspólne: dokumenty, kontrahenci, projekty, dotacje, terminy. Ewidencja za interfejsem `BookkeepingRegime` z dwiema strategiami: `FullLedger` (dekrety Wn/Ma) i `Uepik` (wpisy przychodów i kosztów w kategoriach).

## Konsekwencje
- `domain` nie zakłada dekretów poza strategią `FullLedger`.
- Warunki stosowania i wzory zestawień UEPiK trzeba potwierdzić w przepisach (M6.0), nie z pamięci.
- Nawigacja zależy od trybu (bez Dziennika, ZOiS i Planu kont w UEPiK).

## Potwierdzone ze źródła (8 grudnia 2026)
Źródło: rozporządzenie MF z 22.10.2018 w sprawie uproszczonej ewidencji przychodów i kosztów (Dz.U. 2018 poz. 2050), https://eli.gov.pl/api/acts/DU/2018/2050/text.html
- Ewidencja składa się z: zestawienia przychodów i kosztów (zał. 1), zestawienia przepływów finansowych (zał. 2), kart przychodów pracowników i wykazu środków trwałych oraz WNiP (§ 2).
- Zał. 1: kolumny 1–12 (lp, data, nr dowodu, kontrahent: nazwa i adres, opis, przychody: nieodpłatna / odpłatna / pozostałe, razem przychody, koszty uzyskania, koszty niestanowiące kosztów uzyskania); wiersze „Razem w okresie” i „Razem od początku roku”.
- Ewidencja po polsku, w złotych, z opisem zasad prowadzenia (§ 5).

## Zrobione w M6
Zestawienie zał. 1 (`domain/uepik.ts`), wpisy bez dekretów, nawigacja UEPiK, druga organizacja przykładowa, eksport CSV.

## Otwarte (do potwierdzenia przez księgową, nie wdrożone)
- Aktualny limit przychodów dla art. 10a ust. 1 pkt 4 (100 000 zł; nowelizacja 2024 podnosi do 1 000 000 zł, data wejścia w życie niepotwierdzona) i pozostałe warunki stosowania.
- Zestawienie przepływów finansowych (zał. 2), karty przychodów pracowników, wykaz środków trwałych.
- Czy zmieniono rozporządzenie po 2018 r. (nowy wzór).
- „Dochód orientacyjny” w UI to kol. 10 − kol. 11; nie zastępuje rozliczenia CIT.
