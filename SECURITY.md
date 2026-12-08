# Bezpieczeństwo

Atria przetwarza dane księgowe organizacji, więc luki traktujemy priorytetowo.

## Zgłaszanie luk

Nie zakładaj publicznego zgłoszenia. Użyj prywatnego zgłoszenia na GitHubie:
[Zgłoś lukę](https://github.com/AtriaNGO/atria/security/advisories/new).

Podaj opis, kroki odtworzenia i wpływ. Odpowiadamy możliwie szybko i informujemy o postępach.

## Zasady dla kodu

- Żadnych sekretów, haseł ani kluczy w repozytorium (`.env` jest ignorowany).
- Każda tabela ma `organization_id`; w SaaS dostęp wymusza RLS w Postgresie.
