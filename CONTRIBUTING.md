# Contributing to UniCebim

Thank you for your interest in UniCebim! We welcome contributions from the community to help make this budget tracker even better for university students.

## How to Contribute

### 1. Reporting Bugs
- Check the [Issues](https://github.com/rivalth/unicebim/issues) to see if the bug has already been reported.
- If not, create a new issue using the **Bug Report** template.
- Provide as much detail as possible, including steps to reproduce the bug.

### 2. Suggesting Features
- Check the [Issues](https://github.com/rivalth/unicebim/issues) to see if the feature has already been proposed.
- If not, create a new issue using the **Feature Request** template.
- Explain the benefit of the feature and how it should work.

### 3. Pull Requests
- Fork the repository.
- Create a new branch for your changes: `git checkout -b feature/your-feature-name` or `bugfix/your-bug-name`.
- Make your changes and ensure they follow the [Coding Standards](#coding-standards).
- Write tests for your changes if applicable.
- Ensure all tests pass: `yarn test:run`.
- Commit your changes with a descriptive message.
- Push to your fork and submit a pull request to the `main` branch.

## Development Setup

1.  **Clone the repo**:
    ```bash
    git clone https://github.com/rivalth/unicebim.git
    cd unicebim
    ```

2.  **Install dependencies**:
    ```bash
    yarn
    ```

3.  **Environment Variables**:
    ```bash
    cp apps/web/env.example apps/web/.env.local
    cp apps/mobile/.env.example apps/mobile/.env
    ```
    Fill in your Supabase credentials (URL and Anon Key). For mobile also set
    `EXPO_PUBLIC_API_URL` to the web app's address.

4.  **Database Setup**:
    - Follow the instructions in `docs/supabase.sql` to set up your Supabase project.

5.  **Run development servers**:
    ```bash
    yarn dev:web      # Next.js on http://localhost:3000
    yarn dev:mobile   # Expo dev server
    ```

This repository is a Yarn workspaces + Turborepo monorepo:

- `apps/web` — Next.js app and the `/api/*` REST endpoints
- `apps/mobile` — Expo app, consumes the web API
- `packages/shared` — zod schemas, domain types, pure helpers used by both apps
- `packages/api-client` — typed HTTP client for the web API

Domain rules (validation schemas, categories, money/date helpers) belong in
`packages/shared` so web and mobile cannot drift apart. When you add an API route
in `apps/web`, add the matching method to `packages/api-client` and document it in
`docs/openapi.yaml`.

## Coding Standards

- **TypeScript**: Use TypeScript for all new code. Ensure types are properly defined.
- **Styling**: Use Tailwind CSS for styling. Follow the existing UI patterns.
- **Components**: Use the components in `apps/web/src/components/ui` (shadcn/ui) for web and
  `apps/mobile/src/components/ui` for mobile whenever possible.
- **Linting**: Ensure your code passes linting: `yarn lint`.
- **Formatting**: We use ESLint and Prettier (via ESLint) for formatting.

## License

By contributing to UniCebim, you agree that your contributions will be licensed under the MIT License.

