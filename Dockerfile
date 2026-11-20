# TrustLens - production image (used by Render, Railway, Fly.io or any Docker host)
#
#   docker build -t trustlens .
#   docker run -p 8080:8080 trustlens        ->  http://localhost:8080

# ---- build stage: compile the C++ programs and train the models ----
FROM debian:bookworm-slim AS build
RUN apt-get update \
 && apt-get install -y --no-install-recommends g++ make libsqlite3-dev \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /src
COPY . .
RUN make all && ./trustlens run

# ---- run stage: only the server and the files it needs ----
FROM debian:bookworm-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends libsqlite3-0 libstdc++6 \
 && rm -rf /var/lib/apt/lists/* \
 && useradd --system --uid 10001 --create-home trustlens
WORKDIR /app
COPY --from=build /src/trustlens_server ./
COPY --from=build /src/web ./web
COPY --from=build /src/sql ./sql
COPY --from=build /src/models ./models
COPY --from=build /src/results ./results
COPY --from=build /src/db ./db
RUN chown -R trustlens /app/db

# Listen on all interfaces; the platform sets PORT. Trust X-Forwarded-For (set by the proxy).
ENV PORT=8080 TRUSTLENS_HOST=0.0.0.0 TRUSTLENS_TRUST_PROXY=1
USER trustlens
EXPOSE 8080
CMD ["./trustlens_server"]
