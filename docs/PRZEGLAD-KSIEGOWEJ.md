# Pakiet dla księgowej i zarządu (M9.6)

Demo jest oznaczone „do weryfikacji księgowej”. Ten dokument wskazuje, co sprawdzić. Dane w demie są przykładowe.

## Jak obejrzeć
1. Uruchom aplikację i wybierz „Otwórz przykład: pełna księgowość” (Fundacja Przykładowa) albo „uproszczona ewidencja” (UEPiK).
2. Dane przykładowe zawierają dokumenty wszystkich rodzajów, projekt z budżetem, wnioski, osoby z rachunkami, delegację, pisma i wyposażenie.

## Do sprawdzenia przez księgową
| Obszar | Gdzie w aplikacji | Co ocenić |
|---|---|---|
| Dekrety | Dokumenty księgowe, każdy rodzaj (FZ, FS, UZ, WB, RK, PK, BO) | Konta Wn/Ma dla każdej operacji |
| 14 operacji wyciągu i kasy | Wyciąg bankowy, Raport kasowy | Poprawność kont i kierunków |
| ZOiS, dziennik | Raporty | Bilansowanie, saldo końcowe |
| RZiS i zamknięcie roku | Wynik i zamknięcie roku | Mapowanie kont na pozycje, przeksięgowanie na 860 |
| Sprawozdanie roczne | Sprawozdanie roczne | Bilans, informacja dodatkowa, terminy |
| UEPiK | Organizacja uproszczona: Wpisy, Zestawienie | Kolumny 7–12 wg załącznika 1 do rozporządzenia z 22.10.2018, warunki stosowania |
| Numeracja | Dokumenty, Pisma, Wzory | Schematy numerów, kontrola luk i duplikatów |
| Terminy ustawowe | Terminy | Daty PIT-4R, PIT-11, CIT-8, sprawozdania, ZUS |

## Do sprawdzenia: kadry i dotacje
- Stawki i limity (minimalne wynagrodzenie, ZUS, ulga dla młodych, kilometrówka, dieta) są w konfiguracji z datą obowiązywania. Wartości z roku 2026 pochodzą ze szkicu i wymagają potwierdzenia.
- Znane uproszczenia kadr ze szkicu: próg FP liczony na rachunek, brak limitu 50% KUP, brak kontroli minimum przy ryczałcie. Decyzja: odwzorować czy poprawić.
- Budżet projektu: zakres przesunięć (tryb „zmiana” i „zwiększenie”), koszty poza okresem, wkład własny.

## Jak zgłaszać uwagi
Wpisz do `docs/reviews/M-ksiegowa-ngo-ludzka.md`: obszar, ekran, co jest błędne, jak powinno być, podstawa prawna. Uwagi „blokuje” zatrzymują pilotaż.

## Dodane 2026-12-08: ewidencja uproszczona (UEPiK)
1. Rachunek do umowy i delegacja w UEPiK tworzą jeden wpis kosztu uzyskania przychodu (kol. 11) na kwotę brutto. Składki ZUS płatnika wpisuje się osobno przy zapłacie. Czy to ujęcie jest poprawne?
2. Darowizna w UEPiK to przychód z działalności nieodpłatnej (kol. 7) oznaczony „To darowizna”. Czy kolumna jest właściwa?
