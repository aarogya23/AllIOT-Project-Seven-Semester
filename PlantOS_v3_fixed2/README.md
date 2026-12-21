# PlantOS Backend 🌱

PlantOS Backend is the server-side application of the PlantOS Remote Plant Monitoring System. It is developed using **Java 17 and Spring Boot** to manage plant monitoring data and provide backend services for the system.

The backend uses Spring Data JPA for database operations and an H2 database for persistent data storage.

## 🚀 Technologies Used

| Technology | Purpose |
|---|---|
| Java 17 | Backend programming language |
| Spring Boot | Backend application framework |
| Spring Web | REST API development |
| Spring Data JPA | Database management and ORM |
| Hibernate | Database interaction |
| H2 Database | Persistent SQL database |
| Maven | Dependency and project management |

## 📂 Project Structure

```text
PlantOS-Backend/
│
├── src/
│   └── main/
│       ├── java/
│       │   └── com/
│       │       └── plantos/
│       │           └── PlantosApplication.java
│       │
│       └── resources/
│           └── application.yml
│
├── pom.xml
└── README.md
```

*Note: Additional controller, entity, repository, and service packages can be included as the project grows.*

## ⚙️ Database Configuration

PlantOS uses an H2 file-based database to store monitoring information.

Database configuration:

```yaml
spring:
  datasource:
    url: jdbc:h2:./plantosdb;DB_CLOSE_DELAY=-1;AUTO_SERVER=TRUE;MODE=MYSQL
    driverClassName: org.h2.Driver

  jpa:
    hibernate:
      ddl-auto: update
    properties:
      hibernate:
        dialect: org.hibernate.dialect.H2Dialect

  h2:
    console:
      enabled: true
```

### Database Features

- Persistent file-based database storage.
- Data remains available after application restarts.
- Hibernate automatically updates the database schema.
- H2 Console provides a browser-based database interface.
- MySQL compatibility mode is enabled.

## 🔧 Prerequisites

Before running the backend, install:

- Java JDK 17 or later.
- Apache Maven.
- Git.

Check your installed versions:

```bash
java -version
mvn -version
```

## 📥 Installation and Setup

**1. Clone the repository**

```bash
git clone <YOUR_BACKEND_REPOSITORY_URL>
```

**2. Navigate to the project directory**

```bash
cd PlantOS-Backend
```

**3. Build the application**

```bash
mvn clean install
```

**4. Run the Spring Boot application**

```bash
mvn spring-boot:run
```

Alternatively, run the generated JAR:

```bash
java -jar target/plantos-0.0.1-SNAPSHOT.jar
```

## 🌐 Server Configuration

The backend application runs on:

```text
http://localhost:8080
```

Server port is configured in `application.yml`:

```yaml
server:
  port: 8080
```

## 🗄️ H2 Database Console

The H2 database console is enabled for database inspection.

Open:

```text
http://localhost:8080/h2-console
```

Database connection settings:

| Configuration | Value |
|---|---|
| Driver Class | org.h2.Driver |
| JDBC URL | jdbc:h2:./plantosdb;DB_CLOSE_DELAY=-1;AUTO_SERVER=TRUE;MODE=MYSQL |
| Username | sa |
| Password | Leave blank (default) |

*Use the actual credentials if you have configured different ones.*

## 🔗 System Integration

The PlantOS backend acts as the server-side component of the Remote Plant Monitoring System.

It is designed to integrate with:

- ESP32-based IoT monitoring hardware.
- Plant monitoring sensors.
- Frontend dashboard.
- Database storage and management.

The backend can receive, process, and manage monitoring information exchanged between the IoT hardware and the frontend.

## 🛠️ Build and Development

To clean previously generated build files:

```bash
mvn clean
```

To compile the application:

```bash
mvn compile
```

To package the application:

```bash
mvn package
```

## 👨‍💻 Developer

**Aarogya Thapa**

Backend Development – PlantOS Remote Plant Monitoring System

---

**PlantOS – Smart Monitoring for Smarter Plant Care 🌱**
