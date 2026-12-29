# Lucid-AI

## Tech Stack

Our project leverages a modern and robust tech stack to deliver a high-quality user experience:

### Core Technologies

- **Next.js**: The primary framework for building React applications with server-side rendering (SSR) and static site generation (SSG) capabilities.
- **React**: The foundation for our frontend, enabling the creation of reusable and composable UI components.
- **TypeScript**: Provides static typing, enhancing code quality and developer experience through type safety.

### Styling

- **Tailwind CSS**: A utility-first CSS framework that accelerates UI development with pre-defined classes.

### State Management and API Calls

We are evaluating two key solutions for state management and API calls:

- **React Query (TanStack Query)**: A powerful tool for managing server state and caching API responses.
- **Redux Toolkit**: A comprehensive state management library that simplifies Redux usage with built-in utilities.

## Getting Started

### Prerequisites

- Node.js (version 18 or later)
- pnpm or yarn for package management

### Installation

Install project dependencies with:

```bash
pnpm install
# or
yarn install
```

### Running the Development Server

Start the development server with:

```bash
pnpm run dev
# or
yarn dev
```

Navigate to [http://localhost:3000](http://localhost:3000) in your browser to view the application.

## Project Structure and Conventions

Our project is organized using a modular architecture with clear separation of concerns:

### Modules

The `modules` directory is the primary container for feature-specific code:

- Each module may include:
  - `components/`
  - `hooks/`
  - `schemas/`
  - `providers/`
  - Other module-specific files
- The `page.tsx` file within a module represents the main page for that module
- Modules can have sub-modules, following the same structure

Example structure:
```
src/
 └─ modules/
    ├─ users/
    │  ├─ components/
    │  ├─ hooks/
    │  ├─ schemas/
    │  └─ page.tsx
    ├─ profile/
    │  ├─ components/
    │  ├─ hooks/
    │  └─ page.tsx
 ├─ components/
 │  ├─ ui/
 │  │  ├─ forms/
 │  │  ├─ buttons/
 │  │  ├─ cards/
 │  │  └─ etc.
 │  ├─ composed/
 │  │  ├─ header/
 │  │  ├─ footer/
 │  │  └─ etc.
 │  ├─ layout/
 │  │  ├─ main/
 │  │  └─ etc.
 │  └─ navigation/
 │     ├─ header/
 │     ├─ footer/
 │     └─ etc.
 ├─ helpers/
 ├─ utils/
 ├─ store/
 │  ├─ providers/
 │  ├─ slices/
 │  └─ types/
 ├─ assets/
 ├─ constants/
 ├─ config/
 └─ styles/
```

### Components

Components are categorized as follows:

1. **Atomic UI Components**: 
   - Located in `src/components/ui/`
   - Basic, reusable UI elements

2. **Composed UI Components**:
   - Located in `src/components/composed/`
   - More complex components built from atomic components

### API Calls and Hooks

- **Custom Hooks**: Encapsulate API calls within custom hooks for better abstraction and reusability.
- **Usage**: Components should use these hooks rather than making direct API calls.
- **Location**: Hooks should reside in the `hooks` directory within their respective modules.

### Forms

- **Custom Form Hooks**: Manage form logic, including:
  - Initial values
  - API calls
  - Submit actions
- **Location**: Place form hooks in the `hooks` directory of their respective module.

### Best Practices

1. **Self-Contained Modules**: Ensure each module is self-contained with its components, hooks, and logic.
2. **Custom Hooks**: Use custom hooks for API interactions and form management.
3. **Component Composition**: Build complex UI components from simpler, atomic components.
4. **Consistency**: Adhere to the established directory structure for uniformity.
5. **TypeScript**: Leverage TypeScript for robust type safety throughout the codebase.
6. **Documentation**: Document code and API endpoints where necessary to facilitate onboarding and maintenance.