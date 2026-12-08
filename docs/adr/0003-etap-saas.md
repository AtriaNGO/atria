# ADR-0003: Etap SaaS (backend, uwierzytelnianie, dane)

**Status:** Zaproponowany
**Data:** 2026-12-08

## Kontekst
Demo działa w całości lokalnie (IndexedDB, bez logowania). Przed pilotażem na prawdziwych danych potrzebne są: konta użytkowników, współdzielenie danych w organizacji, kopie po stronie serwera i bezpieczeństwo danych osobowych (PESEL, rachunki, skany).

## Decyzja
1. **Backend:** Node + TypeScript, API REST, ta sama warstwa `@atria/domain` (czysta logika) uruchamiana po obu stronach.
2. **Baza:** PostgreSQL z izolacją wierszową (RLS) po `organization_id`; każda tabela ma tę kolumnę od początku (już jest w modelu).
3. **Adaptery:** nowy adapter repozytoriów HTTP obok Dexie. `AuthService` zyskuje implementację z sesją serwerową. UI nie zmienia się, bo zależy od interfejsów.
4. **Logowanie:** zewnętrzny dostawca tożsamości (OIDC), role: właściciel, księgowa (pełny dostęp do ksiąg), członek (ograniczony). Zaproszenia e-mailem.
5. **Pliki:** magazyn obiektowy (S3) za kontraktem `BlobStore`, szyfrowanie w spoczynku, adresy podpisane o krótkim czasie życia.
6. **Dane osobowe:** minimalizacja (PESEL tylko w osobie), szyfrowanie pól wrażliwych, dziennik dostępu, retencja i usuwanie zgodne z RODO, umowa powierzenia z klientem.
7. **Migracja z dema:** import pliku kopii `.json` (format już istnieje) jako jedyna ścieżka przenoszenia danych.
8. **Desktop i mobile:** Tauri i Capacitor opakowują ten sam build; tryb offline z kolejką zmian dopiero po v1.

## Konsekwencje
- Łatwiej: współpraca księgowej z zarządem, kopie, audyt, raporty zbiorcze.
- Trudniej: koszty hostingu, odpowiedzialność za dane, obsługa zgód i incydentów.
- Do rozstrzygnięcia przed pilotażem: dostawca tożsamości, region hostingu (UE), model cenowy, zakres dziennika audytowego.

## Następne kroki
1. Schemat SQL z RLS wygenerowany z kontraktów repozytoriów.
2. Adapter HTTP i testy izolacji organizacji (dwie organizacje, brak przecieków).
3. Przegląd bezpieczeństwa i ocena skutków dla ochrony danych (DPIA).
