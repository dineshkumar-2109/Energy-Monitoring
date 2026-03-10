# PowerPulse - Energy Management System

PowerPulse is an intelligent energy monitoring and management application designed to track, analyze, and optimize electrical power consumption in real-time. The system collects energy data from meters and sensors, processes it through intelligent automation logic, and provides comprehensive insights through interactive dashboards.

## 📋 Table of Contents
- [Overview](#overview)
- [Project Architecture](#project-architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

PowerPulse is a full-stack application consisting of:
- **Frontend**: React-based single-page application with real-time data visualization
- **Backend**: ASP.NET Core REST API with Entity Framework Core ORM
- **Database**: SQL Server for persistent data storage

## 🏗️ Project Architecture

```
PowerPulse/
├── Client/               # React frontend application
│   ├── src/
│   │   ├── Components/   # Reusable UI components
│   │   ├── Pages/        # Page components
│   │   ├── Context/      # React Context for state management
│   │   ├── Helpers/      # API and utility functions
│   └── package.json
└── EnergySaver/          # ASP.NET Core backend application
    ├── Controllers/      # API endpoints
    ├── Models/           # Data models
    ├── Services/         # Business logic
    ├── Repositories/     # Data access layer
    ├── Data/             # Database context
    └── EnergySaver.csproj
```

## ✨ Features

### User Management
- User registration and authentication with JWT tokens
- User role-based access control
- User profile management

### Energy Monitoring
- Real-time energy consumption tracking
- Multiple energy lines/circuits monitoring
- Energy reading collection and historical data storage
- Daily and peak energy analysis

### Alert System
- Customizable alert rules for each energy line
- Peak power threshold alerts
- Daily kWh consumption threshold alerts
- Alert status tracking (active/resolved/acknowledged)
- Automated alerts via background services

### Dashboard & Analytics
- Home dashboard with energy summary
- Line consumption visualization with charts
- Historical energy consumption analysis
- Manager/admin capabilities to oversee multiple lines

### Data Visualization
- Interactive charts using Recharts
- Real-time data updates
- Comprehensive energy insights

## 🛠️ Tech Stack

### Frontend
- **React** 19.2.0 - UI framework
- **React Router** 7.11.0 - Client-side routing
- **Vite** 7.2.4 - Build tool
- **Tailwind CSS** 4.1.18 - Styling
- **Recharts** 3.6.0 - Data visualization
- **Axios** 1.13.2 - HTTP client
- **React Icons & Lucide React** - Icon libraries

### Backend
- **.NET 8.0** - Framework
- **ASP.NET Core** - Web framework
- **Entity Framework Core 9.0.0** - ORM
- **SQL Server** - Database
- **JWT Authentication** - Security
- **Swagger** - API documentation

## 📥 Installation

### Prerequisites
- Node.js (v18+) and npm
- .NET 8.0 SDK
- SQL Server (or compatible database)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd EnergySaver
   ```

2. Restore NuGet packages:
   ```bash
   dotnet restore
   ```

3. Update the database connection string in `appsettings.json`:
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Server=YOUR_SERVER;Database=PowerPulse;Trusted_Connection=true;"
     }
   }
   ```

4. Apply database migrations:
   ```bash
   dotnet ef database update
   ```

### Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd Client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## 🚀 Running the Application

### Start the Backend Server
```bash
cd EnergySaver
dotnet run
```
The API will be available at `http://localhost:5000` (or as configured in `launchSettings.json`)

### Start the Frontend Development Server
```bash
cd Client
npm run dev
```
The application will be available at `http://localhost:5173` (default Vite port)

### Production Build
```bash
# Frontend
cd Client
npm run build

# Backend
cd EnergySaver
dotnet publish -c Release
```

## 📂 Project Structure

### Backend (`EnergySaver/`)
- **Controllers/**: API endpoints for Lines, Energy, Alerts, AlertRules, Users, etc.
- **Models/**: Core data models (User, Line, Alert, AlertRule, EnergyReading, etc.)
- **Services/**: Business logic and calculations
- **Repositories/**: Data access abstraction layer
- **Data/**: Entity Framework DbContext and database configuration
- **DTO/**: Data transfer objects for API requests/responses

### Frontend (`Client/`)
- **Components/**: Reusable UI components (Navbar, Footer, StatCard, LineCard, etc.)
- **Pages/**: Page-level components (Dashboard, LinesPage, AlertRules, etc.)
- **Context/**: React Context for application state (UserContext)
- **Helpers/**: API client and utility functions
- **public/**: Static assets

## 🔌 API Endpoints

### Authentication
- `POST /api/user/register` - Register new user
- `POST /api/user/login` - Login user

### Lines
- `GET /api/lines` - Get all lines
- `GET /api/lines/{id}` - Get line details
- `POST /api/lines` - Create new line
- `PUT /api/lines/{id}` - Update line

### Energy Readings
- `GET /api/energy` - Get energy readings
- `GET /api/energy/{lineId}` - Get energy readings for specific line
- `POST /api/energy` - Record new energy reading

### Alerts
- `GET /api/alerts` - Get all alerts
- `GET /api/alerts/{id}` - Get specific alert
- `PUT /api/alerts/{id}` - Update alert status

### Alert Rules
- `GET /api/alertrules` - Get alert rules
- `POST /api/alertrules` - Create alert rule
- `PUT /api/alertrules/{id}` - Update alert rule

### Dashboard
- `GET /api/home/summary` - Get dashboard summary data

## 👥 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/YourFeature`)
3. Commit your changes (`git commit -m 'Add YourFeature'`)
4. Push to the branch (`git push origin feature/YourFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
