# Bezpieczeństwo

Atria przetwarza dane księgowe organizacji, więc luki traktujemy priorytetowo.

## Zgłaszanie luk

Nie zakładaj publicznego zgłoszenia. Napisz bezpośrednio do właściciela repozytorium
(@KonradKazimierowicz). Prywatne zgłoszenia przez GitHub włączymy, gdy repozytorium stanie się publiczne.

Podaj opis, kroki odtworzenia i wpływ. Odpowiadamy możliwie szybko i informujemy o postępach.

## Zasady dla kodu

- Żadnych sekretów, haseł ani kluczy w repozytorium (`.env` jest ignorowany).
- Każda tabela ma `organization_id`; w SaaS dostęp wymusza RLS w Postgresie.
