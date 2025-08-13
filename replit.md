# Overview

This is a Vietnamese food ordering web application called "Cơm Nhà" (Home-style Rice) that allows customers to browse a menu, add items to their cart, and place orders. The application integrates with the Botcake e-commerce API to fetch product data and process orders. It features a mobile-first design with a clean, restaurant-themed interface using warm colors and Vietnamese language throughout.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built with React and TypeScript using Vite as the build tool. The application uses a single-page architecture with wouter for client-side routing. State management is handled through React hooks and TanStack Query for server state. The UI is built with shadcn/ui components and styled with Tailwind CSS using a custom color scheme with warm oranges and creams that reflect the Vietnamese restaurant theme.

## Backend Architecture
The server uses Express.js with TypeScript and follows a RESTful API design. The application implements a memory-based storage layer with an interface (`IStorage`) that abstracts data operations for products, orders, and cart items. This allows for easy migration to a database in the future. The server serves both API endpoints and static files in production.

## Database Layer
The application is configured to use PostgreSQL with Drizzle ORM for database operations. Schema definitions are shared between client and server through the `shared/schema.ts` file. The database stores products, orders, and cart items with proper relationships and type safety through Drizzle and Zod schemas.

## Data Flow
Products are fetched from the Botcake API and cached in the application. Cart functionality is managed client-side with the ability to persist to a database. Orders are processed by transforming cart data into the Botcake order format and submitting to their API for fulfillment.

## Component Structure
The application follows a modular component structure with:
- Header component for navigation and cart access
- Modal components for product details, cart review, and checkout
- Product listing with search and category filtering
- Reusable UI components from shadcn/ui

## Form Handling
Forms use react-hook-form with Zod validation for type safety. The checkout process collects customer information and validates it before order submission.

## Styling Approach
The application uses Tailwind CSS with CSS custom properties for theming. The color scheme features warm oranges and cream colors to create a welcoming restaurant atmosphere. The design is mobile-first with responsive layouts.

# External Dependencies

## Botcake E-commerce Platform
- **Purpose**: Primary data source for products and order processing
- **Integration**: REST API calls to fetch menu items and submit orders
- **API Key**: Configured via environment variables
- **Base URL**: `https://botcake.io/api/public_api/v1`

## Database
- **System**: PostgreSQL (configured but may use Neon Database service)
- **ORM**: Drizzle ORM for type-safe database operations
- **Migrations**: Managed through drizzle-kit

## UI Framework
- **Component Library**: shadcn/ui built on Radix UI primitives
- **Styling**: Tailwind CSS with custom theme configuration
- **Icons**: Lucide React for consistent iconography

## State Management
- **Server State**: TanStack React Query for caching and synchronization
- **Client State**: React hooks for local component state
- **Forms**: react-hook-form with @hookform/resolvers for Zod integration

## Development Tools
- **Build Tool**: Vite for fast development and optimized builds
- **Type Safety**: TypeScript throughout the application
- **Validation**: Zod for runtime type validation and schema definition
- **Code Quality**: ESLint and TypeScript for static analysis

## Communication
- **Order Processing**: Integration with Zalo messaging for order notifications
- **URL Generation**: Functions to create Zalo deep links for customer communication