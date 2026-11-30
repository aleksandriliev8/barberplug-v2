# Container image for the backend (the only image the project ships, see ADR-0009).
# Build from backend/: docker build -t barberplug-backend .

# Stage 1: build the jar with the Maven wrapper.
FROM eclipse-temurin:21-jdk AS build
WORKDIR /src

# Download dependencies first, so this layer is reused until pom.xml changes.
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN ./mvnw -B -ntp dependency:go-offline

# Tests are skipped here: CI runs them in the backend job (they need Docker for Testcontainers).
COPY src/ src/
RUN ./mvnw -B -ntp package -DskipTests \
    && cp target/*.jar app.jar

# Stage 2: only the Java runtime and the jar.
# Ubuntu-based, not Alpine: webp-imageio bundles a native libwebp built against glibc.
FROM eclipse-temurin:21-jre
WORKDIR /app

# Run as a user without root rights.
RUN useradd --system --uid 10001 --no-create-home app
COPY --from=build /src/app.jar app.jar
USER app

EXPOSE 8080
# Size the heap from the container's memory limit (Fargate task size), not the host's.
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
