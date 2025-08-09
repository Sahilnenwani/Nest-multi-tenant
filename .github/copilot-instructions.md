# Copilot Instructions for Nest Boilerplate Multi-Tenant Project

## Overview
This project is a multi-tenant backend boilerplate built with the NestJS framework. It is designed to support multiple tenants with isolated configurations and database connections. The architecture follows modular principles, with clear separation of concerns across modules, services, and utilities.

## Key Components

### Core Modules
- **`src/modules/auth`**: Handles authentication and authorization, including login, signup, OTP verification, and token management.
- **`src/modules/tenants`**: Manages tenant-specific configurations, database connections, and tenant CRUD operations.
- **`src/modules/users`**: Manages user-related operations, including user creation, password management, and user queries.
- **`src/modules/mail`**: Provides email services using Mailgun.
- **`src/modules/helper`**: Contains utility services like date handling, error messages, and logging.

### Common Utilities
- **`src/common/decorator`**: Custom decorators for tenant and request handling.
- **`src/common/interceptor`**: Global interceptors for logging and request-response transformations.
- **`src/common/dto`**: Shared Data Transfer Objects (DTOs) for consistent API request and response structures.

### Configuration
- **`src/core/configurations`**: Centralized configuration management for environment variables and application settings.

### Entry Point
- **`src/main.ts`**: The application bootstrap file. Configures global pipes, CORS, Swagger documentation, and starts the server.

## Developer Workflows

### Installation
```bash
$ yarn install
```

### Running the Application
- **Development**: `$ yarn dev`
- **Watch Mode**: `$ yarn run start:dev`
- **Production**: `$ yarn run start:prod`

### Testing
- **Unit Tests**: `$ yarn run test`
- **E2E Tests**: `$ yarn run test:e2e`
- **Test Coverage**: `$ yarn run test:cov`

## Project-Specific Conventions

### Multi-Tenant Architecture
- Tenant-specific logic is handled in the `tenants` module.
- Use the `@Tenant()` decorator from `src/common/decorator/tenant.decorator.ts` to access tenant-specific data in controllers and services.

### Logging
- Global logging is implemented using the `global.loging.interceptor.ts` interceptor.
- Use the `universal-logger.service.ts` in the `helper` module for custom logging needs.

### Swagger Documentation
- Swagger is enabled in non-production environments.
- Access Swagger UI at `http://localhost:<PORT>/swagger`.

### Caching
- Caching utilities are available in `src/common/services/cache`.
- Use `CacheService` for caching operations.

## External Dependencies
- **Mailgun**: Used for email services. Configured in `mailgun.service.ts`.
- **Chalk**: Used for colorful console logs in `main.ts`.

## Example Patterns

### Controller Example
```typescript
@Get()
async findAll(@Tenant() tenant: TenantEntity) {
  return this.tenantService.findAll(tenant);
}
```

### Service Example
```typescript
@Injectable()
export class TenantService {
  async findAll(tenant: TenantEntity): Promise<Tenant[]> {
    // Tenant-specific logic
  }
}
```

## Notes
- Ensure environment variables are set correctly. Use `sample.env` as a reference.
- Follow the modular structure for adding new features or modules.

For further details, refer to the source code and comments in respective files.
