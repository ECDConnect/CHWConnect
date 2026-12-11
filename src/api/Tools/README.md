# API schema tooling

Two tools that make GraphQL schema drift visible. They exist for the Hot Chocolate 12 → 15
upgrade, where the risk is not compile errors but silent changes to the public schema.

## Why

Hot Chocolate 13 changed how a leading run of capitals is camel-cased. `IPAddress` produced
`iPAddress` under v12 and produces `ipAddress` from v13 onwards. That is a fix in general and a
breaking API change here: **5 field names in this schema would change** — `cTA` and `cTAText`
on notifications and message templates, `hCWId` and `hCWName` on `Participant`, and `uRL` on
`ShortenUrlEntity`. `allNotifications.graphql` and the PWA and admin portal code use them, so
renaming them would have to ship in lockstep with every client.

Capitals later in a name are untouched — `pointsYTD`, `totalHCWs` and `allCaregiversForHCW` are
spelled the same by v12, v13 and v15. That was checked against the real packages, not inferred.

`LegacyNamingConventions` (in `ECDLink.GraphQL/Registration`) pins the v12 spelling so the
upgrade does not touch the public schema. Run on Hot Chocolate 13.9.17 and 15.1.18, it produces
the v12 names for all of the above. These tools are how we know it keeps working — and how we
find out whether an upgrade changes anything else.

## ECDLink.SchemaSnapshot

Prints the schema as SDL, **without needing a database**, and compares it against the committed
`../schema.graphql`.

```bash
# check the schema still matches the snapshot (exit 1 if not)
dotnet run --project Tools/ECDLink.SchemaSnapshot -- --check schema.graphql

# accept an intended change
dotnet run --project Tools/ECDLink.SchemaSnapshot -- --out schema.graphql
```

`schema.graphql` was captured on Hot Chocolate 12 *before* `LegacyNamingConventions` existed, so
`--check` passing with the convention in place was the proof that it is faithful. Since then it
has only been regenerated for the changes logged under *Accepted schema changes* below, each
checked to contain nothing else. It should keep passing across every Hot Chocolate major. **If it fails during an upgrade, read the diff before
regenerating** — that diff is the upgrade silently changing your API. Renames show up as a
matching pair, one line on each side.

### Refreshing the snapshot

The schema changes for ordinary reasons — someone adds a field — and the snapshot has to be
regenerated when it does. **How you regenerate depends on which Hot Chocolate version you are
on, and getting it wrong quietly destroys the guarantee.**

**While still on v12**, regenerate with the convention switched off, then verify with it back on:

```bash
# 1. comment out .AddConvention<INamingConventions, LegacyNamingConventions>() in
#    ECDLink.GraphQL/Startup.cs
# 2. capture the baseline from Hot Chocolate's own naming
dotnet run --project Tools/ECDLink.SchemaSnapshot -- --out schema.graphql
# 3. restore the line
# 4. this must pass - it is the proof the convention is still a no-op
dotnet run --project Tools/ECDLink.SchemaSnapshot -- --check schema.graphql
```

The snapshot is only evidence because it was captured independently of the convention. Regenerate
it with the convention active and it becomes a recording of whatever the convention happens to
do, which would still pass `--check` while proving nothing.

**On v13 and later, never regenerate to make `--check` pass.** At that point the snapshot is the
API contract and the whole point of having it. A failure means one of two things:

- the upgrade changed the schema — fix the code, or extend `LegacyNamingConventions`
- someone made a deliberate breaking API change — regenerate, and ship the clients alongside it,
  remembering that already-deployed app versions keep sending the old operations

#### Accepted schema changes

A log of changes deliberately taken into the snapshot during the upgrade, so a future reader can
tell an accepted change from a regression:

- **v13** — Hot Chocolate renamed and consolidated the filter input types: 11 became 6, e.g.
  `ComparableInt32OperationFilterInput` and `ComparableNullableOfInt32OperationFilterInput` →
  `IntOperationFilterInput`, `ComparableGuidOperationFilterInput` and its nullable variant →
  `UuidOperationFilterInput`. With the old names mapped onto the new, every other type is
  identical, apart from two widenings: `in`/`nin` list items became nullable on the formerly
  non-nullable variants, and `ApplyPolicy` gained `VALIDATION`. Accepted because no operation
  names the old types — all persisted operations still validate, and the only references are
  type declarations in the generated `packages/graphql` types. The unused `@authorize`, `@defer`,
  `@stream` and `@token` declarations also left the printed schema. All 648 `@permission`
  applications are unchanged, field by field.
- **v14** — cost analysis replaced the complexity analyser and annotates the schema: 1,630
  `@cost` applications, plus declarations for `@cost` and `@specifiedBy`. With those stripped,
  every type, field and argument is identical to v13; only the descriptions of `ApplyPolicy`
  and `Decimal` changed. Enforcement is off (`ModifyCostOptions` in `Startup.cs`), so the
  annotations change nothing at runtime. All 648 `@permission` applications are unchanged.
  After deployment, develop's live schema — real DI registrations, real CMS and settings —
  matched the v12 capture exactly once the v13 renames and `@cost` were accounted for, so v14's
  DI-based service inference behaves in production as the offline snapshot showed.
- **v15** — no change: the snapshot is byte-identical to v14.
- **v16** (EC-4684, ported from ecdconnect EC-4643) — the SDL printer now wraps long field
  definitions over several lines, so a line diff against the v15 file is mostly formatting;
  compare definition by definition (graphql-js `parse`/`print`). Compared that way, the only
  changes are the ones ecdconnect saw: `DateTime`, `Decimal` and `UUID` gained new descriptions
  and `@specifiedBy` URLs, and the built-in `@specifiedBy` declaration is no longer printed. Every
  other one of the 503 definitions is identical, including all 646 `@permission` applications.
  (chwconnect never had the `KeyValuePairOfInt32AndNullableOfInt32` type that ecdconnect saw
  renamed.) All persisted operations still validate: 91/101, the 10 failures being the known
  baseline.

  The deployed schema also gains the `Setting_*` types of every tenant. Up to v15 they came from
  whichever tenant's request built the schema first after a restart; v16 builds the schema at
  startup with no tenant, so `SettingsModule` now builds the types from all tenants' settings and
  resolves values per request from the caller's tenant.

  Several v16 changes are invisible to every check in this folder, because they are runtime
  behaviour rather than schema: DateTime output format (pinned to v15 - see `LegacyDateTime`),
  which service provider the error filter and type modules receive, startup schema
  construction, and schema rebuilds after a CMS change. Verify those against a running API.
- **EC-3871** — added `grafanaAuthToken: GrafanaAuthToken!` (`token`, `expiresAt`) with
  `@permission(objectType: "Clinic", methodType: VIEW)`, the same permission as
  `allPortalClinics`. The resolver still requires the Team Lead role, rejects Administrator
  and Super Admin, and requires an active Team Lead row.

### What the snapshot does not cover

The schema is not a pure function of the code: `ContentTypeModule` and `SettingsModule` add types
built from CMS content and system settings held in the database, and settings are tenant-scoped,
so the live schema differs per environment and per tenant. To stay reproducible without a
database, both are stubbed with placeholders (see `StaticSchemaStubs.cs`). Naming conventions
never applied to those anyway — dynamic field names come from CMS data, not CLR members.

Everything else is faithful. Compared against the develop environment's real schema, the only
differences were CMS content types and their endpoints, `Setting_*` types, and the placeholders
themselves; every code-derived type, field, argument and return type matched.

That comparison is also what caught the snapshot's one trap. Type extensions are discovered with
`AppDomain.CurrentDomain.GetAssemblies()`, which only sees assemblies already loaded, so
`Program.cs` force-loads core-api and `ECDLink.ContentManagement` before building the schema.
**If you add `[ExtendObjectType]` types to another project, add it there too** — otherwise its
types silently drop out of the snapshot with no error.

From Hot Chocolate 14 there is a second trap of the same kind. Whether a resolver parameter is a
service or a GraphQL argument is decided purely by the DI container, so `Program.cs` registers
placeholders for the services resolvers take without `[Service]` — `IGenericRepositoryFactory`
and friends. **If a resolver starts taking another service without `[Service]`, register it
there too**, or the snapshot will show it as a new argument.

### Authorization probe

```bash
dotnet run --project Tools/ECDLink.SchemaSnapshot -- --check-auth
```

The schema gates cannot see authorization. When ecdconnect moved to Hot Chocolate 13, the
`@permission` middleware ended up bound to one directive for its whole lifetime, so every field
was authorised against some other field's permission — granting access wrongly as well as
denying it — while the SDL stayed byte-identical and every gate stayed green. It was found by
clicking through the admin portal.

`--check-auth` executes every root query and mutation field that carries `@permission`, in
process and without a database. `IAuthorizationManager` is replaced by a recorder that allows all
but the last check on a field and denies that one, so every directive is checked and no resolver
runs. The permissions checked at runtime must equal the ones the schema declares on that field.
The schema is the expectation, so there is no baseline file.

On Hot Chocolate 12, 13, 14 and 15 alike: 504 fields executed, all correct; 129 open fields (`objectType: "*"`) and 8
without `@permission` are not executed. EC-3653 then removed `holidaysByYear` and `holidaysByMonth`
and EC-3871 added `grafanaAuthToken`, so from there it is 503 - and on v16: 503 executed, all
correct, 129 open, 8 without. Planting the ecdconnect bug in `PermissionMiddleware`
makes 385 of the 504 fail, each named with the permission it actually checked.

Nested fields with `@permission` are not reached, because their parents would have to resolve
against a database. They go through the same middleware, so a binding fault would show up on
the root fields too.

## capture-deployed-schema.sh

There are two schemas, and the difference matters.

`schema.graphql` is generated from the code and has placeholder CMS and settings types, because
the real ones are built from database rows. That makes it reproducible offline and safe in CI,
but it is not the full client contract — 10 persisted operations query dynamic types it does not
have, so they can never pass against it.

`schema.deployed.graphql` is the real thing, fetched from a running API:

```bash
./Tools/capture-deployed-schema.sh https://api.example.com
```

Options: `--out <path>` to write elsewhere, `--header 'K: V'` (repeatable), `--insecure` for a
local development certificate.

Only the schema crosses the wire, never any data, so there is nothing to anonymise.

### Tenancy decides what you get

Settings are tenant-scoped, so the tenant a request resolves to decides which `Setting_*` types
appear. `TenancyMiddleware` looks the tenant up by URL — the `Referer` header if there is one,
otherwise the `Host` header. A `tenantId` claim on a JWT is only cross-checked against that
result, and these requests are unauthenticated anyway.

**An address with no matching tenant yields an empty tenant and a schema with no settings types
at all.** The script fails rather than writing one, so this cannot pass unnoticed. If the API's
own host does not resolve, send the `Referer` the PWA would: `--header 'Referer: <pwa url>'`.

Two captures are only comparable if both resolved the **same tenant** — otherwise a tenant
difference lands in the diff alongside whatever you were actually looking for.

`?sdl` also needs introspection, which `Startup.cs` enables only in development via
`AllowIntrospection(isDevelopment)`. The develop environment allows it; others may not.

Commit the result so CI and everyone else share one contract, and re-capture when CMS content
changes — it goes stale.

### Comparing before and after an upgrade

```bash
# before: develop as deployed
./Tools/capture-deployed-schema.sh https://api.example.com --out ~/schema-before.graphql

# after: once the upgrade is deployed to the same environment
./Tools/capture-deployed-schema.sh https://api.example.com --out ~/schema-after.graphql

diff ~/schema-before.graphql ~/schema-after.graphql
```

`--out` keeps both out of the working tree, so neither clobbers the committed capture.

## validate-persisted-operations.mjs

Validates all 103 persisted operations against a schema. Out of process and Hot Chocolate
agnostic, so it works unchanged on every version.

```bash
# against the code-derived snapshot: offline, deterministic, CI-safe
node Tools/validate-persisted-operations.mjs

# against the real captured schema: the true client contract
node Tools/validate-persisted-operations.mjs --deployed

node Tools/validate-persisted-operations.mjs --no-baseline   # include known failures

# against a capture kept outside the working tree
node Tools/validate-persisted-operations.mjs --schema ~/schema-after.graphql \
  --baseline Tools/persisted-operations-baseline.deployed.txt
```

### Hot Chocolate is more lenient than graphql-js

13 operations — `syncInfantVisits`, `syncMotherVisits` and `markAsReadNotification` among them —
contain an empty argument list, `query openLanguage()`, or an empty selection set,
`markAsReadNotification(...) {}`. Hot Chocolate accepts both and treats them as absent;
graphql-js rejects them as syntax errors. Baselining them would have left the gate blind to real
breakage in some of the most used operations, so the validator normalises them the same way Hot
Chocolate does before validating, and says how many it did.

This was checked rather than assumed: Hot Chocolate 12.12.1, 13.9.17, 14.3.2 and 15.1.18 all
parse every operation, and all four validators reject exactly the same operations as this
script, against both schemas. The leniency is therefore not an upgrade risk either.

### Baselines

Each mode has its own baseline, and the difference between them is the point:

| mode | baseline | entries |
| --- | --- | --- |
| default | `persisted-operations-baseline.txt` | 10 |
| `--deployed` | `persisted-operations-baseline.deployed.txt` | 0 |

The 10-entry gap is exactly the operations that query dynamic CMS and settings types. They are
excluded from the offline run as a limitation of how that snapshot is taken, not because anything
is wrong with them — so **`--deployed` is the run that actually gates the client contract.**

Nothing is genuinely broken: every operation validates against the deployed schema. There used
to be three, found by these gates — `AddAdditionalVisitForInfant` selected a `Visit.clientId`
that does not exist, so starting an additional visit for an infant always failed, and
`GetDangerSigns` and `allCaregiver` queried missing fields but were never called. The first was
fixed, the other two deleted. Keep the deployed baseline empty.

## Upgrade workflow

At each Hot Chocolate major:

1. `dotnet run --project Tools/ECDLink.SchemaSnapshot -- --check schema.graphql`
2. `node Tools/validate-persisted-operations.mjs`
3. `dotnet run --project Tools/ECDLink.SchemaSnapshot -- --check-auth`

The first two clean means the upgrade left the code-derived schema alone; either failing tells
you what moved, and which client operations it takes with it. The third says `@permission` is
still enforced against each field's own permission.

Then, once the hop is deployed, check the part the offline snapshot cannot reach:

4. `./Tools/capture-deployed-schema.sh https://api.example.com --out ~/schema-after.graphql`
5. `node Tools/validate-persisted-operations.mjs --schema ~/schema-after.graphql --baseline Tools/persisted-operations-baseline.deployed.txt`

None of this covers the rest of runtime behaviour — service scopes, HTTP status codes, resolvers
themselves. Those need the app exercised, including an action a role should be refused.
