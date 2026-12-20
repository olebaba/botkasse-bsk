# IntelliJ MCP-instruksjoner

Bruk alltid IntelliJ MCP-verktøy (`com-jetbrains-intellij-*`) fremfor bash/grep/glob der det finnes ekvivalent funksjonalitet.

## Kjøre tester og scripts

Bruk `execute_run_configuration` med `configurationName` lik script-navnet fra `package.json`:

| Oppgave      | configurationName |
| ------------ | ----------------- |
| Enhetstester | `test:run`        |
| E2E-tester   | `test:e2e`        |
| Format       | `format`          |
| Lint         | `lint`            |
| Bygg         | `build`           |

Eksempel:

```
execute_run_configuration(
  configurationName: "test:run",
  projectPath: "<prosjektsti>",
  waitForExit: true,
  timeout: 120000
)
```

> **Merk:** Ikke bruk `test`. Den starter Vitest i watch-modus og blir aldri ferdig.
>
> **Worktrees:** IntelliJ MCP peker på hovedprosjektet som er åpent i IDE-en. Ved arbeid i et eget `git worktree`, kjør `bun` direkte i worktree-mappen (og `bun install` først hvis `node_modules` mangler).

## Database

IntelliJ har tilkoblingen `botkass-bsk-neon` mot **produksjonsdatabasen** (Neon). Bruk `execute_sql_query` for lesespørringer og skjemasjekker (f.eks. `pg_constraint`, `information_schema.columns`).

## Opprette ny run-konfigurasjon

Run-konfigurasjoner for bun-scripts er lagret i `.idea/workspace.xml` (type `js.build_tools.npm`, som er JetBrains' interne type-id uavhengig av at prosjektet faktisk kjører på bun).
IntelliJ har ingen MCP-verktøy for å opprette konfigurasjoner — de må legges til manuelt i XML-filen.

### Steg

1. Åpne `.idea/workspace.xml`
2. Finn en eksisterende `<configuration type="js.build_tools.npm" ...>`-blokk
3. Legg til en ny blokk med samme mønster rett etter:

```xml
<configuration name="SCRIPTNAVN" type="js.build_tools.npm" temporary="true" nameIsGenerated="true">
  <package-json value="$PROJECT_DIR$/package.json" />
  <command value="run" />
  <scripts>
    <script value="SCRIPTNAVN" />
  </scripts>
  <node-interpreter value="project" />
  <envs />
  <method v="2" />
</configuration>
```

4. Erstatt `SCRIPTNAVN` med det eksakte script-navnet fra `package.json`
5. Bruk `execute_run_configuration` — IntelliJ plukker opp endringen uten omstart

> Konfigurasjoner i `workspace.xml` er lokale og skal ikke committes. `.idea/workspace.xml` er i `.gitignore`.
