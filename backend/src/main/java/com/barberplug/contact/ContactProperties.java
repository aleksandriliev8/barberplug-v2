package com.barberplug.contact;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Where Contact Messages are emailed (ADR-0007, ADR-0008).
 *
 * @param to the shop's inbox
 * @param from the sender address; SES only sends from a verified address or domain
 * @param region AWS region
 * @param endpoint SES endpoint override; LocalStack locally, empty in production (real AWS)
 * @param verifySender ask SES to verify {@code from} on startup; local only, Terraform verifies the domain in production
 */
@ConfigurationProperties(prefix = "barberplug.contact")
public record ContactProperties(String to, String from, String region, String endpoint, boolean verifySender) {}
