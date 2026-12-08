# Dostępność

Celem jest **WCAG 2.1 AA** w obu motywach, na każdym ekranie, bez wyjątków dla „ozdobnych” sekcji. Strona ma deklarację dostępności.

## Ustawienia w produkcie

Panel ustawień jest zawsze dostępny na dole menu i zapamiętuje wybór na urządzeniu:

- **Język:** PL / EN.
- **Motyw:** Auto (jak w urządzeniu), Jasny, Ciemny.
- **Rozmiar tekstu:** 100, 115, 130%. Skalują się bloki treści, a geometria sceny 3D zostaje bez zmian.
- **Wysoki kontrast:** cały tekst w `ink`, linie w `ink`, podkreślone linki, szkło zamienione na pełne `surface`.
- **Odwrócone kolory:** inwersja z zachowaniem odcienia, scena 3D też.
- **Podkreślone linki.**
- **Większe odstępy:** wartości z WCAG 1.4.12 (litery 0,12 em, słowa 0,16 em, interlinia 1,8).
- **Wstrzymaj animacje.**
- **Przywróć domyślne.**

## Zasady dla każdego ekranu

- Cele dotyku i kliknięcia mają co najmniej **44 × 44 px**.
- Fokus z klawiatury jest zawsze widoczny: obrys 2 px `accent`, odsunięty o 3 px, promień `radius-sm`.
- Pierwszy element strony to ukryty link „Przejdź do treści”, który pojawia się przy fokusie i pozwala ominąć wstęp.
- Kolor nigdy nie jest jedynym nośnikiem informacji: status ma słowo, pasek postępu ma liczbę lub `aria-label`.
- Link otwierający nową kartę ma ikonę *arrow-up-right* i dopisek dla czytników „(otwiera się w nowej karcie)”.
- Ikony dekoracyjne i scena 3D mają `aria-hidden`.
- Formularze: etykieta nad polem, pole 16 px (bez przybliżania na iOS), błąd opisany słowami pod polem w kolorze `bad`.
