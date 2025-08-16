# Overview

This is a skate park management application designed to help manage trainers, students, training sessions, and schedule coordination. The system provides a complete business management solution for training facilities, with features for tracking memberships, payments, scheduling, and resource allocation. Built as a full-stack web application with a modern React frontend and Express backend.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React with TypeScript**: Modern component-based architecture using functional components and hooks
- **UI Framework**: shadcn/ui components built on Radix UI primitives for accessible, customizable interface elements
- **Styling**: Tailwind CSS with a custom blue/white/orange color scheme optimized for skate park branding
- **State Management**: TanStack Query (React Query) for server state management with optimistic updates
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Framework**: Express.js with TypeScript for the REST API server
- **Storage Layer**: Abstracted storage interface with in-memory implementation for development
- **API Design**: RESTful endpoints following standard HTTP conventions
- **Validation**: Zod schemas shared between frontend and backend for consistent data validation
- **Error Handling**: Centralized error handling with structured error responses

## Data Storage Solutions
- **Development**: In-memory storage with Map-based data structures
- **Database Ready**: Drizzle ORM configured for PostgreSQL with migration support
- **Schema**: Comprehensive data model covering trainers, students, training types, and sessions

## Database Schema Design
- **Trainers**: Personal info, hourly rates, specializations, and active status
- **Students**: Demographics, membership details, remaining sessions, and parent information
- **Training Types**: Service definitions with pricing, duration, and capacity limits
- **Sessions**: Scheduled training events linking trainers, students, and training types with revenue tracking

## External Dependencies

- **Neon Database**: PostgreSQL hosting service for production database
- **Radix UI**: Headless component library for accessible UI primitives
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation and schema definition
- **Tailwind CSS**: Utility-first CSS framework
- **date-fns**: Date manipulation and formatting
- **Lucide React**: Icon library for consistent iconography
- **Drizzle ORM**: Type-safe database ORM with migration support