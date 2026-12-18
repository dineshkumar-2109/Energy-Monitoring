# PowerPulse – Energy Monitoring

PowerPulse tracks the electricity used by production lines. Each line has energy meters; the app shows
consumption per line and over time, finds the peak hour, and raises alerts when a line goes over its
hourly or daily limit.

- **Client/** – React 19 + Vite + Tailwind CSS single-page app
- **EnergySaver/** – ASP.NET Core 8 Web API with Entity Framework Core 9
- **Database** – SQL Server

## Features

- **Login and roles** – JWT in an HttpOnly cookie; Admin, Manager and Employee roles enforced on the server
- **Dashboard** – today / week / month consumption, per-line breakdown and open alerts
- **Lines** – consumption of each line and its meters for any date range, with the peak hour
- **Alerts** – raised automatically every 15 minutes by a background job; acknowledge and resolve them
- **Alert rules** – hourly peak and daily kWh limits per line (Admin)
- **Users** – create and delete users, assign Managers to lines (Admin)

## Requirements

- .NET 8 SDK or newer
- Node.js 18+ and npm
- SQL Server (Express or LocalDB is fine)

## Getting started

### 1. Configure the API

Settings are in `EnergySaver/appsettings.json`:

| Setting | What it is |
|---------|------------|
| `ConnectionStrings:DefaultConnection` | SQL Server connection string |
| `Jwt:Key` | Token signing key, at least 32 characters. Empty in Development = random key per run |
| `Jwt:Issuer`, `Jwt:Audience` | Token issuer and audience names |
| `Cors:AllowedOrigins` | Frontend origins allowed to call the API directly (not needed with the Vite proxy) |
| `SeedAdmin:Email`, `SeedAdmin:Password`, `SeedAdmin:UserName` | First Admin, created only when the database has no Admin |

Don't commit a real `Jwt:Key` or password. On a server, put them in `EnergySaver/appsettings.Production.json`
(git-ignored), which overrides `appsettings.json`. The API refuses to start outside Development without a `Jwt:Key`.

### 2. Create the database

```powershell
cd EnergySaver
dotnet tool restore
dotnet ef database update
```

There is a single migration, `InitialCreate`, that builds the whole schema.

### 3. Run the API

```powershell
dotnet run --launch-profile https
```

The API runs on `https://localhost:7277`; Swagger UI is at `/swagger` in Development.

### 4. Run the frontend

```powershell
cd Client
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server forwards `/api` to the API at `https://localhost:7277`
(see `Client/vite.config.js`), so the browser sees a single origin and the auth cookie works without CORS.

### Production build

```powershell
cd Client; npm run build
cd EnergySaver; dotnet publish -c Release
```

Serve `Client/dist` from the same origin as the API, or behind a reverse proxy that routes `/api`.

## Roles

| Role | Access |
|------|--------|
| **Admin** | Everything: users, alert rules, every line and alert |
| **Manager** | Dashboard, their assigned lines, acknowledge / resolve alerts on those lines |
| **Employee** | Dashboard and alert feed, read-only |

The dashboard shows plant-wide totals to every role.

Every endpoint needs a login unless it is marked `[AllowAnonymous]`. Each request also checks that the user
still exists with the same role, so deleting a user or changing their role takes effect immediately.
Login is rate-limited to 10 attempts per minute per IP address. Line-level access is checked in
`EnergySaver/Authorization/LineAccessService.cs`, not just hidden in the UI.

## Project structure

```
EnergySaver/
├── Authorization/   roles, policies, auth cookie, line-level access
├── Controllers/     thin REST controllers
├── Data/            DbContext and first-admin seeder
├── Dtos/            request / response records with validation
├── Errors/          typed exceptions mapped to ProblemDetails
├── Migrations/      EF Core migration (InitialCreate)
├── Models/          database entities
├── Repositories/    data access; aggregations run in SQL
├── Services/        business logic, alert evaluation and background monitor
└── Program.cs       startup and dependency injection

Client/src/
├── Components/ui/      design-system pieces (Button, Card, Badge, Modal, Form, Toast)
├── Components/layout/  app shell (sidebar, top bar)
├── Components/         charts, line card, alerts table, stat card
├── Context/            auth session (AuthProvider, useAuth)
├── Helpers/            API client, useApi hook, formatting
└── Pages/              one lazy-loaded page per route
```

## API

All times are UTC. Errors are RFC 7807 ProblemDetails (`detail`, or `errors` for validation).

| Method | Route | Who |
|--------|-------|-----|
| POST | `/api/auth/login` | anyone – sets the auth cookie |
| POST | `/api/auth/logout` | anyone |
| GET | `/api/auth/me` | logged in |
| GET, POST | `/api/users` | Admin |
| DELETE | `/api/users/{id}` | Admin |
| GET | `/api/lines` | Admin, Manager (own lines) |
| GET | `/api/lines/{id}/consumption?from=&to=` | Admin, Manager (own lines) |
| GET | `/api/lines/{id}/alerts` | Admin, Manager (own lines) |
| GET | `/api/dashboard/summary` | logged in |
| GET | `/api/dashboard/consumption?period=Day\|Week\|Month` | logged in |
| GET | `/api/alerts?status=&lineId=` | logged in (Managers: own lines) |
| PATCH | `/api/alerts/{id}/acknowledge`, `/api/alerts/{id}/resolve` | Admin, Manager (own lines) |
| GET, POST | `/api/alert-rules` | Admin |
| GET, PUT, DELETE | `/api/alert-rules/{id}` | Admin |

## Useful commands

| Command | Where | Does |
|---------|-------|------|
| `dotnet ef migrations add <Name>` | `EnergySaver` | Add a migration after changing a model |
| `dotnet ef database update` | `EnergySaver` | Apply migrations |
| `npm run lint` | `Client` | ESLint |
| `npm run build` | `Client` | Production build into `Client/dist` |

## License

MIT – see [LICENSE](LICENSE).
