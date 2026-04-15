# Multi-stage Dockerfile for StudentManagementSystemApi

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["StudentManagementSystemApi.csproj", "./"]
RUN dotnet restore "StudentManagementSystemApi.csproj"
COPY . .
RUN dotnet build "StudentManagementSystemApi.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "StudentManagementSystemApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENV ASPNETCORE_URLS=http://+:8080
ENTRYPOINT ["dotnet", "StudentManagementSystemApi.dll"]
