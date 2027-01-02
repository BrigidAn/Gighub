# ---- Stage 1: build the React frontend ----
FROM node:24-alpine AS client
WORKDIR /client

COPY client/package.json client/package-lock.json ./
RUN npm ci

COPY client/ ./
RUN npm run build

# ---- Stage 2: build the .NET API ----
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY GigHub.Api/GigHub.Api.csproj GigHub.Api/
RUN dotnet restore GigHub.Api/GigHub.Api.csproj

COPY GigHub.Api/ GigHub.Api/
RUN dotnet publish GigHub.Api/GigHub.Api.csproj -c Release -o /app/publish --no-restore

# ---- Stage 3: the final, small runtime image ----
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app

COPY --from=build /app/publish .
COPY --from=client /client/dist ./wwwroot

ENTRYPOINT ["dotnet", "GigHub.Api.dll"]