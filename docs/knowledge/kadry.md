# Baza wiedzy: kadry i płace

Status: szkielet. Stawki (minimalne wynagrodzenie, składki, kilometrówka, dieta) są w konfiguracji z datą obowiązywania i do potwierdzenia przez człowieka. Reguły: `docs/sketch/INWENTARYZACJA.md`, dodatek C.

## Wdrożone w M7 (część) — `packages/domain/src/payroll.ts`
Wyliczenie rachunku wg dodatku C: wolontariat bez potrąceń; dzieło bez składek; zlecenie w trybach „bez składek / tylko zdrowotna / pełne”; PIT: ulga dla młodych, ryczałt 12% do 200 zł, inaczej koszty 20% (50% przy prawach autorskich), podstawa i zaliczka zaokrąglane do złotych. PESEL: suma kontrolna i data urodzenia. Stawki 2026 w `RATES_2026` (ze szkicu, **do potwierdzenia przez księgową**). Księgowanie: dokument UZ (404/230, 230/227, 230/226, 405/227, przy zapłacie 230/130).
Nie wdrożone: umowy z numeracją i dokumentami wymaganymi, małoletni i opiekun, dokumenty generowane, delegacje i kilometrówka, wyposażenie.
