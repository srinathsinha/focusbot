# FocusPilot - WhatsApp-Based Task Management System

## Overview
FocusPilot is a WhatsApp-integrated task and note management system designed to help users build daily discipline and maintain focus through conversational interactions. The system uses a full-stack React/Express architecture with real-time WhatsApp messaging via Twilio, designed to minimize user friction by leveraging the familiar WhatsApp interface as the primary UI.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom theming support (light/dark modes)
- **State Management**: TanStack Query for server state and caching
- **Routing**: Wouter for lightweight client-side routing
- **Charts**: Chart.js for analytics visualization

### Backend Architecture
- **Runtime**: Node.js with Express.js REST API
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Storage Strategy**: In-memory storage with interface for easy database migration
- **Authentication**: Session-based (prepared for implementation)

### Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon Database service
- **ORM**: Drizzle with automatic migrations and schema validation
- **Schema Design**: 
  - Tasks with status tracking, priority, and rollover capabilities
  - Notes with timestamps for quick capture
  - Journal entries with mood tracking and freeform content
  - WhatsApp message logging for conversation history
  - System state management for automation timing

### External Dependencies

#### Communication Services
- **Twilio WhatsApp API**: Primary interface for user interactions, message sending/receiving, and webhook handling
- **WhatsApp Business**: Integration for conversational task management

#### Data Integration
- **Google Sheets API**: Long-term data storage and trend analysis export
- **Google Drive**: Potential document storage integration

#### Development Tools
- **Vite**: Fast development server with HMR and optimized builds
- **ESBuild**: High-performance bundling for production
- **Drizzle Kit**: Database migration and schema management

#### UI/UX Libraries
- **Radix UI**: Headless accessible components (dialogs, dropdowns, forms)
- **Tailwind CSS**: Utility-first styling with custom design tokens
- **Lucide React**: Icon library for consistent iconography
- **Chart.js**: Data visualization for analytics dashboard

#### Workflow Automation
- **n8n Integration**: Planned for advanced workflow automation
- **Cron Jobs**: Scheduled morning/evening check-ins via system state management

The architecture prioritizes simplicity and user experience, using WhatsApp as the primary interface while maintaining a web dashboard for analytics and bulk operations. The system is designed for a single user (Phase 1) with potential for multi-user scaling in future phases.