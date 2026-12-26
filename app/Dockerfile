# Builds the website and the API into one release archive. Used only as a build tool:
# the servers run the release under systemd, not in a container.
FROM node:24-alpine AS web
WORKDIR /src
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS api
WORKDIR /src
COPY appointments-api/AppointmentsApi.csproj ./
RUN dotnet restore --runtime linux-x64
COPY appointments-api/ ./
COPY --from=web /src/dist ./wwwroot
RUN dotnet publish --configuration Release --runtime linux-x64 --self-contained --output /out \
    && tar -czf /appointments-api.tar.gz -C /out .

FROM scratch
COPY --from=api /appointments-api.tar.gz /
