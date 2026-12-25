---
title: Perché Spring Boot se conoscevo già TypeScript?
description: Un amico senior backend mi ha chiesto perché la mia tesi abbinasse Angular a Java invece che a NestJS. Ecco cosa ha guidato la scelta e quanto è costata.
date: 2026-03-19
updated: 2026-12-25
linkedin: https://www.linkedin.com/feed/update/urn:li:activity:7440413562331860992/
project: apexflow
---
“Perché imparare Java e Spring Boot da zero se conosci già TypeScript?”

Me lo ha chiesto un ingegnere backend senior durante una revisione informale dell’architettura di ApexFlow. Gli stavo descrivendo le scelte tecniche: Angular 19 con Signals per il client, Spring Boot 4 su Java 21 per il server. L’osservazione era pratica: con NestJS avrei tenuto un solo linguaggio, condividendo tipi, tooling e configurazione di lint su tutto lo stack.

Era una domanda giusta, e rispondergli mi ha costretto a separare la comodità da quello che volevo davvero imparare.

## I vantaggi immediati di NestJS

Per chi lavora da solo, NestJS era la strada più facile:
- **Omogeneità del linguaggio:** lo stesso TypeScript nel browser e su Node.js, con meno cambi di contesto.
- **Tipizzazione condivisa:** la stessa interfaccia `Customer` sarebbe andata dal database alla vista, senza dichiarare un tipo due volte.
- **Paradigma coerente:** moduli, decorator e dependency injection in NestJS ricalcano la struttura di Angular, quindi c’era poco da imparare.

Se l’unico obiettivo fosse stato pubblicare in fretta, NestJS sarebbe stata la scelta ovvia.

## Perché ho scelto comunque Spring Boot

Il primo motivo è stato il mercato a cui puntavo. La maggior parte degli annunci per Angular che leggevo chiedeva Java e Spring Boot sul backend, e la tesi era il momento giusto per imparare lo stack che avrei trovato al lavoro invece di quello più rapido da avviare.

Il secondo motivo era un **confine esplicito** tra le due parti.

Quando frontend e backend condividono il linguaggio e i tipi, è facile accoppiarli senza accorgersene: un’entità del database finisce importata direttamente in un componente. Con due linguaggi distinti il contratto HTTP deve essere esplicito.

Da un lato ci sono i controller, i service, i repository e le entità JPA in Spring (in forma semplificata):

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

Dall’altro i modelli TypeScript in Angular, collegati solo da un contratto JSON via REST. Niente passa per import diretto: ogni campo usato dal client va dichiarato su entrambi i lati dell’API.

## Quanto costano due stack

- **Due catene di build e deployment:** due runtime, due gestori di dipendenze (npm e Maven), due suite di test e due hosting: Vercel per il frontend, Render per l’API in un’immagine Docker (sospesa a dicembre 2026), con PostgreSQL dietro. La demo pubblica su Vercel parla ancora con il mock json-server; per puntare la dashboard su Render serve una configurazione separata.
- **Un contratto allineato a mano:** una proprietà che cambia in un’entità Java deve cambiare anche nei tipi TypeScript. In un team il passo successivo sarebbe un client generato da un contratto OpenAPI.
- **Una partenza più lenta:** bean, Spring Security, CORS ed entità JPA richiedono più tempo di un progetto Node.js. La sicurezza è ancora da finire: la configurazione lascia passare ogni richiesta.

## Cosa mi è rimasto

Per un team piccolo che deve iterare in fretta NestJS resta una buona scelta.

Costruire ApexFlow con Spring Boot 4 ha ripagato lo sforzo: mi ha fatto vedere dall’altro lato cosa un frontend può chiedere a un’API e cosa invece resta responsabilità dell’interfaccia.
