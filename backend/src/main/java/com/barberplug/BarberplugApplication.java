package com.barberplug;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@ConfigurationPropertiesScan
// Background jobs: Contact Message email retries and clean-up (ADR-0007, ADR-0010).
@EnableScheduling
public class BarberplugApplication {

    public static void main(String[] args) {
        SpringApplication.run(BarberplugApplication.class, args);
    }
}
