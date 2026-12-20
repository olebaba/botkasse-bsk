# IntelliJ MCP-instruksjoner

Bruk alltid IntelliJ MCP-verktøy fremfor bash/grep/glob der det finnes ekvivalent funksjonalitet.

## Kjøre tester og scripts

- Bruk `execute_run_configuration` med `configurationName` lik script-navnet i `package.json` (`test:run`, `test:e2e`, `format`, `lint`, `build`)
- **Worktrees:** IntelliJ MCP peker på hovedprosjektet som er åpent i IDE-en. Ved arbeid i et eget `git worktree`, kjør `bun` direkte i worktree-mappen (og `bun install` først hvis `node_modules` mangler)
- **Nye run-konfigurasjoner:** IntelliJ har ingen MCP-verktøy for å opprette dem — legg evt. til nye bun-scripts manuelt i lokal `.idea/workspace.xml` (gitignorert) med `type="js.build_tools.npm"` etter samme mønster som eksisterende blokker

## Database

IntelliJ har tilkoblingen `botkass-bsk-neon` mot **produksjonsdatabasen** (Neon). Bruk `execute_sql_query` kun for lesespørringer og skjemasjekker (f.eks. `pg_constraint`, `information_schema.columns`).
