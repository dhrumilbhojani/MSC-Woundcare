# MSC Woundcare Prior Authorization Portal

MSC Woundcare is a web portal for woundcare prior authorization workflows. The repository contains a React frontend, an ASP.NET Core API, and a SQL Server database project.

## Architecture

- **Frontend:** React 19, TypeScript, Vite, Material UI, Redux Toolkit, and Microsoft Entra authentication.
- **API:** ASP.NET Core 8 Web API with JWT authentication and Entity Framework Core.
- **Database:** SQL Server, with the schema project under `backend/Database/WoundcareDB`.
- **Azure integrations:** Key Vault, Blob Storage, Communication Services, Entra ID, and FHIR.

Docker is not required by the current repository: it contains no Dockerfile or Compose configuration. The API can be built and run with the .NET 8 SDK. A straightforward production layout is the static Vite frontend on Vercel and the .NET API plus SQL Server on Azure App Service and Azure SQL. Existing Azure resources should be reused where available.

## Local development

### Frontend

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Fill `.env` with the required public Vite configuration for the chosen API and Entra tenant. Values prefixed with `VITE_` are compiled into browser assets and must never contain passwords, client secrets, database credentials, or other server-only secrets. `VITE_DEFAULT_WHITE_LABEL_NAME` is used in development and as the production fallback on Vercel, apex, and `www` hosts; custom tenant subdomains continue to select their own white-label name.

### Backend

Install the .NET 8 SDK, configure the API settings from `backend/WoundcarePriorAuth.API/appsettings.example.json` using local user secrets or environment variables, then run:

```powershell
cd backend
dotnet run --project WoundcarePriorAuth.API/WoundcarePriorAuth.API.csproj
```

The API needs a reachable SQL Server database and the Azure resources configured for the selected environment. Use ASP.NET Core environment variables for secrets, for example `ConnectionStrings__DefaultConnection` and `AzureEntra__ClientSecret`. Do not commit local `appsettings.json` files or `.env` files.

## Vercel frontend settings

- **Root directory:** `frontend`
- **Framework:** Vite
- **Install command:** `npm ci`
- **Build command:** `npm run build`
- **Output directory:** `dist`

Set the frontend's `VITE_` variables in Vercel project settings. Point `VITE_APP_APIURL` at the deployed API. Configure the API to allow the exact production frontend origin; do not leave wildcard CORS enabled for production.

## API configuration

Provide database, Entra, Key Vault, Blob Storage, Communication Services, and FHIR settings to the API through the deployment platform's secret configuration. Keep production credentials out of this repository. Before public publication, rotate any credential that has appeared in a local settings file or Git history and publish only a clean, secret-free snapshot.

## Database

The database schema project is `backend/Database/WoundcareDB/WoundcareDB.sqlproj`. Production data and database credentials are not stored in Git. Provision or identify the managed SQL Server database separately and configure the API connection string as a server-side secret.



