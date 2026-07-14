# BRIXX.se

Ny BRIXX-webb byggd med Next.js App Router, TypeScript och Supabase. Den publika referensbanken är serverrenderad och teamytan under `/team` är skyddad med e-post/lösenord och rollstyrning.

## Lokal utveckling

1. Installera beroenden med `npm install`.
2. Skapa en separat Supabase-previewmiljö i EU-region, kopiera `.env.example` till `.env.local` och fyll i dess värden.
3. Kör `npx supabase start` om Docker finns lokalt, annars applicera migrationerna på ett separat Supabase-projekt med `npx supabase db push --linked`.
4. Starta webbplatsen med `npm run dev`.

Utan Supabase-konfiguration använder den publika sajten de sex migreringsreferenserna lokalt. Teamytan kan då förhandsgranskas i utvecklingsläge, men inga skrivningar simuleras eller sparas externt.

## Miljövariabler

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY` – endast på servern, aldrig i klientkod
- `NEXT_PUBLIC_SITE_URL` – preview-adress i preview och `https://brixx.se` i produktion
- `BOOTSTRAP_ADMIN_EMAIL` – används endast lokalt av bootstrap-skriptet
- `BOOTSTRAP_ADMIN_NAME` – valfritt visningsnamn

Skapa separata Supabase-projekt och separata Vercel-variabler för Preview respektive Production.

## Databas och första administratör

Migrationerna i `supabase/migrations` skapar tabeller, index, RLS, publik bildbucket, aktivitetslogg och de transaktionella funktionerna för publicering och startsidesurval. Den andra migrationen lägger in de sex befintliga referenserna.

Efter migrationerna:

1. Kör `npm run migrate:reference-images` för att lägga de befintliga bilderna i Supabase Storage och uppdatera bildadresserna.
2. Sätt `BOOTSTRAP_ADMIN_EMAIL` i `.env.local` och kör `npm run bootstrap:admin` en gång.
3. Ta bort bootstrap-variabeln när inbjudan är skickad.
4. Konfigurera egen SMTP i Supabase Auth innan acceptanstest av inbjudningar och lösenordsåterställning.
5. Lägg till både Vercel Preview-adressens `/auth/callback` och `https://brixx.se/auth/callback` bland tillåtna Auth Redirect URLs.

## Publiceringsflöde

Bilderna valideras i webbläsaren, HEIC konverteras, orienteringen normaliseras och filerna omkodas till optimerad WebP utan EXIF/GPS. Utkastet inklusive bildfiler lagras i IndexedDB på enheten. Ett projekt skapas som `processing`; först när alla filer finns i Storage registrerar `finalize_reference` samtliga bildrader och sätter projektet till `published` i samma databastransaktion. Därefter invalideras startsidan, referensbanken, projektsidan och sitemap.

Projekt hårdraderas inte. Teammedlemmar kan publicera, redigera och arkivera; endast administratörer kan bjuda in eller inaktivera konton.

## Kvalitetskontroller

Kör inför varje preview:

```text
npm run test
npm run lint
npm run typecheck
npm run build
npm audit
```

RLS-kontraktet finns i `supabase/tests/reference_rls.test.sql` och körs med `npx supabase test db` mot en startad lokal Supabase-miljö.

## Lansering

1. Skapa Vercel Preview från aktuell gren och koppla preview-Supabase.
2. Kör migration, bildmigrering och administratörsbootstrap i preview.
3. Acceptanstesta mobilpublicering, redigering, arkivering, medlemsadministration, filter, metadata, social förhandsvisning och sitemap.
4. Applicera samma additiva migrationer i produktion, kör bildmigreringen och koppla därefter `brixx.se`.

Rollback av webbplatsen görs genom att återaktivera föregående Vercel-deployment. Databasmigrationerna är additiva och ska inte rullas tillbaka destruktivt.
