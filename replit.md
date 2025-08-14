# T2PRAWANTA Cross-Chain Bridge Platform

## Overview
This is a full-stack web application that provides a cross-chain bridge for the T2PRAWANTA token between multiple blockchain networks including MintMe, Cronos, and BSC. The platform features a modern React frontend with a comprehensive bridge interface, airdrop campaigns, trading analytics, and real-time transaction monitoring. The backend is built with Express.js and includes services for monitoring blockchain events, managing bridge transactions, and providing market data.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Custom component library built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: React Query (TanStack Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with a custom design system featuring dark mode support and glassmorphism effects
- **Component Structure**: Modular component architecture with reusable UI components organized in `/components/ui/`

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Development Tools**: Vite integration for development with hot module replacement
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **Background Services**: Bridge listener service for monitoring cross-chain transactions and price feed service for market data
- **API Design**: RESTful API structure with endpoints for bridge transactions, airdrop claims, and analytics

### Web3 Integration
- **Blockchain Networks**: Support for MintMe, Cronos, and BSC networks
- **Smart Contracts**: Solidity contracts for token locking/minting across chains
- **Wallet Integration**: MetaMask and other Web3 wallet support through ethers.js
- **Contract Management**: Organized contract addresses and ABIs with network-specific configurations

### Database Design
- **Schema**: Drizzle ORM with PostgreSQL schemas for users, bridge transactions, airdrop claims, and network statistics
- **Tables**: Users, bridge transactions, airdrop claims, and network stats with proper relationships and indexing
- **Migrations**: Drizzle-kit for database migrations and schema management

### Development Workflow
- **Build System**: Separate build processes for client (Vite) and server (esbuild)
- **Type Safety**: Full TypeScript implementation across frontend and backend
- **Shared Types**: Common schema definitions shared between client and server
- **Development Server**: Integrated development environment with Vite middleware

## External Dependencies

### Blockchain Infrastructure
- **MintMe Network**: Primary network for T2PRAWANTA token
- **Cronos Network**: Target network for wrapped tokens
- **BSC Network**: Additional supported network for cross-chain operations
- **Neon Database**: PostgreSQL database service (configured via Drizzle)

### Web3 Libraries
- **ethers.js**: Ethereum library for blockchain interactions
- **Hardhat**: Development framework for smart contract deployment and testing
- **MetaMask**: Primary wallet provider for user authentication and transaction signing

### UI and Styling
- **Radix UI**: Unstyled, accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **Recharts**: Charting library for trading analytics and data visualization

### Development Tools
- **TanStack React Query**: Data fetching and caching
- **React Hook Form**: Form state management with Zod validation
- **Wouter**: Lightweight routing solution
- **Vite**: Build tool and development server
- **TypeScript**: Type safety across the entire application