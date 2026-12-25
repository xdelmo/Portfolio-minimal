# json-server-to-spring-boot

Checked: 2026-12-25 at `677887f`

Public backend: xdelmo/backend-tesi at `9a55329`. Frontend: private code, `eecf492`. Read, not run.

| Claim | State | Evidence |
| --- | --- | --- |
| Title, description: a Spring Boot and Java 21 API speaks the json-server dialect the dashboard was written for, so switching needed configuration only | verified | `QueryFilterParser`, `pom.xml`; private code, `67add0f`: backend switching by build configuration. Exceptions found are in the closing row |
| The dashboard was born against json-server, `db.json` and a fake REST API; tables, filters and forms came before a real backend | verified | private code, `eecf492` and history from 2025-12-07; backend history starts 2026-01-10 |
| The frontend learns the json-server 0.17 dialect: `_page`, `_limit`, `_sort`, `name_like`, `X-Total-Count` | verified | private code, `eecf492`: locked version 0.17.4; https://github.com/typicode/json-server/blob/v0.17.4/README.md |
| I set myself the rule that the frontend does not change | ask | motive; only the configuration switch is on record |
| Switching is `npm run start:springboot` instead of `npm start` | verified | private code, `eecf492`: scripts and build configurations |
| Spring Boot 4, Java 21, Spring Data JPA, PostgreSQL, Maven, Eclipse Temurin image | verified | `pom.xml` (4.0.1), `Dockerfile`, `application.properties` |
| Five resources, each with controller, service and repository | verified | `src/main/java/com/apexflow/` (plus a `HomeController`, not a resource) |
| Every list endpoint passes all query parameters as a map to `QueryFilterParser`, which builds a `Pageable` and a `Specification` | verified | five controllers call five services, all call `getPageable` and `parse`; `QueryFilterParserTest` |
| Code block: customer list endpoint | verified | `controller/CustomerController.java`, same tokens |
| The body is a plain array; the total travels in the header the dashboard reads and gives to the PrimeNG paginator | verified | controllers; private code, `eecf492`: four table services read it |
| The general rules of the dialect live in one place | verified | `QueryFilterParser`; `_expand` and `customer.name_like` are in `OrderService`, `_embed` and revenue sort in `CustomerService` |
| `_page` is 1-based and becomes a 0-based page | verified | `QueryFilterParser.getPageable` |
| A `_like` key becomes a case-insensitive `LIKE '%value%'` | verified | `QueryFilterParser.parse`; `%` and `_` in the value are not escaped |
| Any other key naming a field is an exact match; a key naming no field is ignored | verified | `parse`; reserved, dotted and empty keys are skipped first |
| The five list endpoints share these rules | verified | same parser; orders and customers add their own parameters |
| A new filter on an existing field needs no server code | verified | `parse` uses `root.get(key)`; text and `_like` cases |
| The mock filters orders by customer name through a middleware that reads the whole file | verified | private code, `eecf492`: custom middleware over the loaded database |
| In the database an order holds only the customer's id | verified | `model/Order.java`: `customer` is `@Transient` |
| Code block: find matching customers, filter orders by id (simplified; the post does not say so) | verified | `service/OrderService.java` `getOrders`; variables inlined, lower-casing of `nameQuery` left out; `OrderControllerTest` |
| `_expand=customer`: the page, then one `findAllById`, joined through a map; one customer query per page | verified | `OrderService.expandCustomer`; `OrderControllerTest`; the name filter adds one lookup |
| The mock marked expired subscriptions at startup and daily, and summed revenue; totals after an order were the frontend's | verified | private code, `eecf492`: mock server and order facade |
| An order with monthly or yearly products extends the end date from today or a later date, marks the customer active, updates totals in one transaction | verified | `OrderService.createOrder`, `@Transactional` |
| A `@Scheduled` job runs at 1:00 and once at startup and expires active customers past their end date | verified | `scheduler/SubscriptionScheduler.java`, `@EnableScheduling`; `SubscriptionSchedulerTest` |
| Errors from the app's own handler have one shape: 400 for `IllegalArgumentException`, 500 for other exceptions it catches; Spring MVC errors come back as problem details | verified | `GlobalExceptionHandler`, `ApiError`; `spring.mvc.problemdetails.enabled=true`; Boot registers that handler with `@Order(0)`: https://raw.githubusercontent.com/spring-projects/spring-boot/v4.0.1/module/spring-boot-webmvc/src/main/java/org/springframework/boot/webmvc/autoconfigure/WebMvcAutoConfiguration.java ; https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html ; missing `year` returns its own body in `OrderController` |
| The stack trace of an unexpected error stays in the log | verified | `handleGeneric` |
| The validation handler never runs | verified | no `@Valid` in `src/`; problem-details handler has precedence for that exception |
| Four things I would do differently | ask | opinion |
| The dashboard still updates totals too: an order created there counts twice in the order number, and in revenue if paid; the backend also adds unpaid orders | verified | private code, `eecf492`: order facade adds revenue only when paid; `OrderService.createOrder` adds it always |
| The fix is to remove the update from the frontend | verified | it is the only second writer in the frontend; the backend would still count unpaid orders |
| The parser ignores `_sort=customerStats.totalRevenue`; the customer service sorts and pages in memory | verified | `getPageable` skips dotted sorts; `CustomerService.getCustomers` |
| A join in the `Specification` would bring it back to the shared code | verified | JPA 3.2 has `From.join(Class)`: https://raw.githubusercontent.com/jakartaee/persistence/3.2-3.2.0-RELEASE/api/src/main/java/jakarta/persistence/criteria/From.java ; not tried |
| Total and monthly revenue load every order and sum in Java | verified | `getTotalRevenue`, `getMonthlyRevenue` use `findAll()` |
| Seven orders | verified | `data/seed-db.json`: 7 orders |
| The dashboard sends its own random order id of at most four digits and the server keeps it; a reused id would overwrite the old order | verified | private code, `eecf492`: order service sets the id; `createOrder` keeps a non-blank id; `save` with an assigned id merges: https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html ; not run |
| The server should ignore that id and assign one from a sequence or UUID | verified | follows from the row above |
| The rule kept most of the contract in a parser and a header; switching was configuration, with exceptions: double totals, lists without `_limit` stop at 10, `_gte`/`_lte` ignored | verified | `getPageable` default 10, json-server returns all: https://raw.githubusercontent.com/typicode/json-server/v0.17.4/src/server/router/plural.js ; private code, `eecf492`: backup calls without `_limit`, range filter added 2026-11-29 |
| json-server decided the shape of the API; starting from a mock has that limit | ask | opinion |
| Filters on related records are harder in SQL than in a JSON file | ask | opinion |
| The code is on GitHub, in xdelmo/backend-tesi | verified | public repository cloned |
