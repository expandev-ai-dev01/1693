# WeatherNow Backend API

Backend API for WeatherNow - Weather information service that provides current temperature, humidity, and daily forecasts.

## Technology Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Architecture**: REST API

## Project Structure

```
src/
├── api/                    # API controllers
│   └── v1/                 # API Version 1
│       ├── external/       # Public endpoints
│       └── internal/       # Authenticated endpoints
├── routes/                 # Route definitions
│   └── v1/                 # Version 1 routes
├── middleware/             # Express middleware
├── services/               # Business logic services
├── utils/                  # Utility functions
├── constants/              # Application constants
├── config/                 # Configuration management
└── server.ts               # Application entry point
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Configure environment variables in `.env`

### Development

Run the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### Build

Build for production:
```bash
npm run build
```

### Production

Start production server:
```bash
npm start
```

## API Endpoints

### Health Check
- **GET** `/health` - API health status

### Weather API (v1)
Base URL: `/api/v1/external`

*Feature endpoints will be added as features are implemented*

## Environment Variables

- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 3000)
- `API_VERSION` - API version (default: v1)
- `CORS_ORIGINS` - Allowed CORS origins
- `WEATHER_API_KEY` - External weather API key
- `WEATHER_API_URL` - External weather API URL
- `CACHE_TTL` - Cache time-to-live in seconds
- `CACHE_CHECK_PERIOD` - Cache check period in seconds

## Code Standards

- TypeScript strict mode enabled
- 2-space indentation
- Single quotes for strings
- Semicolons required
- Maximum line length: 120 characters
- Path aliases using `@/` prefix

## License

ISC