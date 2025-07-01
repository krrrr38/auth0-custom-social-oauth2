# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

This is a React application with an Express API backend. Use these commands for development:

### Development (Full Stack)
```bash
yarn dev  # Starts both React app (port 3000) and API server (port 3001)
```

### Individual Services
```bash
yarn spa              # React app only (port 3000)
yarn api-server:dev   # API server only (port 3001) with nodemon
yarn server:dev       # Production server (port 3000) with nodemon
```

### Build and Production
```bash
yarn build    # Build React app for production
yarn prod      # Run production build with API server
yarn start     # Same as prod - runs both production server and API
```

### Testing
```bash
yarn test      # Run React tests with Jest
```

## Architecture Overview

This is an Auth0 React sample application demonstrating authentication integration with the following key components:

### Frontend (React)
- **Entry Point**: `src/index.js` - Sets up Auth0Provider with configuration
- **Main App**: `src/App.js` - Router setup with protected routes
- **Configuration**: `src/config.js` reads from `src/auth_config.json`
- **Views**: 
  - `src/views/Home.js` - Public landing page
  - `src/views/Profile.js` - Protected user profile (requires auth)
  - `src/views/ExternalApi.js` - Protected API demo (requires auth)
- **Components**: Reusable UI components in `src/components/`

### Backend Servers
- **API Server** (`api-server.js`): Express server on port 3001 with JWT validation for `/api/external` endpoint
- **Production Server** (`server.js`): Express server on port 3000 serving built React files

### Authentication Flow
- Uses Auth0 React SDK (`@auth0/auth0-react`)
- Configuration stored in `src/auth_config.json`
- Protected routes use `withAuthenticationRequired` HOC
- API calls use JWT tokens via `getAccessTokenSilently()`

### Key Dependencies
- React 18 with React Router v5
- Reactstrap (Bootstrap components)
- Auth0 React SDK
- Express with JWT validation
- FontAwesome icons

## Configuration

The app requires Auth0 configuration in `src/auth_config.json`:
```json
{
  "domain": "your-auth0-domain",
  "clientId": "your-client-id",
  "audience": "your-api-identifier"
}
```

- `audience` is optional but required for API functionality
- API server validates JWTs against the configured audience
- Missing audience disables API features with helpful error messages

## Testing

Tests are located in:
- `src/__tests__/` - Configuration tests
- `src/views/__tests__/` - View component tests
- Uses React Testing Library and Jest