# Stock Tracking App

A real-time stock tracking application built with Spring Boot and Next.js. This application allows users to search for stock symbols and view current market data including open, high, low, close prices, and volume.

## Features

- Real-time stock quotes using the Alpha Vantage API.
- Search functionality by stock symbol.
- Display of daily price changes and percentage.
- Clean and responsive user interface.

## Tech Stack

- **Backend:** Java 17, Spring Boot 3.1.5
- **Frontend:** Next.js 14, React, Tailwind CSS
- **Build Tools:** Maven, npm

## Prerequisites

- Java Development Kit (JDK) 17 or higher
- Maven 3.6+
- Node.js 18+ and npm

## Setup Instructions

### Backend

1. Navigate to the project root directory.
2. Build the project:
   ```bash
   mvn clean install
   ```
3. Run the application:
   ```bash
   mvn spring-boot:run
   ```
   The backend server will start on http://localhost:8080.

### Frontend

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend application will be available at http://localhost:3000.

## Configuration

The application uses the Alpha Vantage API for stock data. The API key is configured in `src/main/java/com/stocktracker/service/StockService.java`.

## API Endpoints

- `GET /api/stocks/{symbol}` - Returns the current global quote for the specified stock symbol.

## Note

The historical data feature has been disabled to optimize API usage limits on the free tier.
