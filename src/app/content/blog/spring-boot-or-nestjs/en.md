---
title: Why Spring Boot when I already knew TypeScript?
description: A senior backend friend asked why my thesis paired Angular with Java instead of NestJS. Here is what drove the choice and what it cost.
date: 2026-03-19
updated: 2026-12-25
linkedin: https://www.linkedin.com/feed/update/urn:li:activity:7440413562331860992/
project: apexflow
---
“Why learn Java and Spring Boot from scratch if you already know TypeScript?”

A senior backend engineer asked me this during an informal review of ApexFlow’s architecture. I was walking through the stack: Angular 19 with Signals on the client, Spring Boot 4 on Java 21 on the server. The point was practical: with NestJS I would have kept one language, sharing types, tooling and lint configuration end to end.

It was a fair question, and answering it forced me to separate convenience from what I actually wanted to learn.

## The immediate appeal of NestJS

For one person working alone, NestJS was the easier path:
- **Language uniformity:** TypeScript in the browser and on Node.js, with less context switching.
- **Shared typing:** The same `Customer` interface could have gone from the database to the view, with no type declared twice.
- **Familiar conventions:** Modules, decorators, and dependency injection in NestJS follow Angular’s structure, so there was little to learn.

If the only goal had been to ship fast, NestJS would have been the obvious choice.

## Why I chose Spring Boot anyway

The first reason was the job market I was aiming for. Most Angular roles I read asked for Java and Spring Boot on the backend, and a thesis was the right place to learn the stack I expected to work with rather than the fastest one to wire up.

The second reason was an **explicit boundary** between the two sides.

When frontend and backend share a language and their types, it is easy to couple them by accident: a database entity gets imported straight into a UI component. With two distinct languages, the HTTP boundary has to be explicit.

On one side are Spring Data JPA entities and repositories, services, and controllers (simplified):

```java
@RestController
@RequestMapping("/api/customers")
public class CustomerController {
  private final CustomerService customerService;

  public CustomerController(CustomerService customerService) {
    this.customerService = customerService;
  }

  @GetMapping("/{id}")
  public ResponseEntity<Customer> getCustomerById(@PathVariable String id) {
    return customerService.getCustomerById(id)
        .map(ResponseEntity::ok)
        .orElse(ResponseEntity.notFound().build());
  }
}
```

On the other side are the TypeScript models, and only JSON over REST connects them. Nothing carries over by import; every field the client uses has to be declared on both sides of the API.

## What two stacks cost

- **Two build and deployment chains:** Two runtimes, two dependency managers (npm and Maven), two test suites and two hosts: Vercel for the frontend, Render for the API in a Docker image (suspended in December 2026), with PostgreSQL behind it. The public demo on Vercel still talks to the json-server mock; pointing the dashboard at Render takes a separate configuration.
- **A contract kept in sync by hand:** A property that changes in a Java entity has to change in the TypeScript types too. In a team the next step would be a client generated from an OpenAPI contract.
- **A slower start:** Beans, Spring Security, CORS and JPA entities take longer to set up than a Node.js project. Security is still unfinished: the configuration lets every request through.

## What I took from it

For a small team that needs to iterate fast, NestJS is still a good choice.

Building ApexFlow with Spring Boot 4 paid off because it showed me from the other side what a frontend can reasonably ask of an API and what belongs in the UI.
