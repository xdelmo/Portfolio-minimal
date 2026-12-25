# spring-boot-or-nestjs

Checked: 2026-12-25 at `677887f`

Public backend: xdelmo/backend-tesi at `9a55329`. Frontend: private code, `eecf492`.

| Claim | State | Evidence |
| --- | --- | --- |
| A senior backend engineer (description: a friend) asked this in an informal review | ask | memory; description and body name the person differently |
| Stack: Angular 19 with Signals, Spring Boot 4 on Java 21 | verified | private code, `eecf492`; `pom.xml` |
| With NestJS: one language, shared types, tooling, lint | verified | NestJS is TypeScript: https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/content/introduction.md |
| Answering it separated convenience from what I wanted to learn | ask | memory |
| NestJS was the easier path, little to learn; the obvious choice for shipping fast | ask | opinion |
| The same `Customer` type could have gone from database to view | verified | possible with a shared class; a bare interface cannot define a table |
| NestJS modules, decorators and DI follow Angular's structure | verified | same page: "heavily inspired by Angular" |
| Most Angular roles I read asked for Java and Spring Boot; thesis was the place to learn it | ask | memory and motive |
| Second reason: an explicit boundary; a shared language makes accidental coupling easy | ask | motive and opinion |
| Spring side: JPA entities, repositories, services, controllers | verified | `src/main/java/com/apexflow/` |
| Code block: `CustomerController` (simplified) | verified | `controller/CustomerController.java`, same tokens, other methods left out |
| The other side is TypeScript models; only JSON over REST connects them | verified | private code, `eecf492` |
| Nothing carries over by import; every field the client uses has to be declared on both sides | verified | a new Java field is serialized with no TypeScript change; unknown request fields are ignored by default in Jackson 3: https://raw.githubusercontent.com/FasterXML/jackson-databind/jackson-databind-3.0.0/src/main/java/tools/jackson/databind/DeserializationFeature.java ; private code, `eecf492`: one sent field has no Java counterpart |
| Two runtimes, npm and Maven, two test suites | verified | `pom.xml`, `src/test/`; private code, `eecf492` |
| Vercel hosts the frontend; the API is a Docker image on Render with PostgreSQL, suspended today | verified | `Dockerfile`; Render URL set in private code answers 503 with `x-render-routing: suspend-by-user` on 2026-12-25 |
| The public demo on Vercel talks to the json-server mock; Render needs a separate configuration | verified | https://dashboard-tesi.vercel.app/api/products answers 200 from Express with json-server headers; private code, `eecf492`: separate build configuration |
| A changed Java property has to change in TypeScript; next step a client generated from OpenAPI | verified | no OpenAPI dependency in `pom.xml`; hand-written models |
| Beans, Security, CORS, JPA take longer to set up than Node.js | ask | experience |
| Security is unfinished: every request is let through | verified | `config/SecurityConfig.java` `permitAll`; `SecurityConfigTest` |
| For a small team that iterates fast NestJS is still a good choice | ask | opinion |
| Spring Boot paid off by showing what a frontend can ask of an API | ask | experience |
