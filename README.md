# Nest Boilerplate Multi-Tenant Project

## Overview

This project is a multi-tenant backend boilerplate built with the NestJS framework. It is designed to support multiple tenants with isolated configurations and database connections. The architecture follows modular principles, ensuring a clear separation of concerns across modules, services, and utilities.

## Features

- Multi-tenant architecture with tenant-specific configurations and database connections.
- Modular structure for scalability and maintainability.
- Authentication and authorization with support for OTP and token management.
- Email services using Mailgun.
- Centralized configuration management for environment variables.
- Global logging and caching utilities.
- Swagger documentation for API exploration.

## Installation

```bash
$ yarn install
```

## Running the App

```bash
# Development
$ yarn dev

# Watch Mode
$ yarn run start:dev

# Production Mode
$ yarn run start:prod
```

## Testing

```bash
# Unit Tests
$ yarn run test

# E2E Tests
$ yarn run test:e2e

# Test Coverage
$ yarn run test:cov
```

## Project Structure

- **`src/modules/auth`**: Handles authentication and authorization.
- **`src/modules/tenants`**: Manages tenant-specific configurations and operations.
- **`src/modules/users`**: Manages user-related operations.
- **`src/modules/mail`**: Provides email services.
- **`src/modules/helper`**: Contains utility services like logging and error handling.
- **`src/common`**: Shared utilities, decorators, interceptors, and DTOs.
- **`src/core/configurations`**: Centralized configuration management.
- **`src/main.ts`**: Application bootstrap file.

## Swagger Documentation

Swagger is enabled in non-production environments. Access it at:

```
http://localhost:<PORT>/swagger
```

## Environment Variables

Ensure environment variables are set correctly. Use `sample.env` as a reference.

## External Dependencies

- **Mailgun**: For email services.
- **Chalk**: For colorful console logs.

## Contributing

Follow the modular structure for adding new features or modules. Ensure proper documentation and testing for any changes.

## License

This project is licensed under the MIT License.
