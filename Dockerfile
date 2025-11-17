# Multi-stage build for C++ server
FROM gcc:12 AS builder

# Install CMake
RUN apt-get update && apt-get install -y cmake

# Set working directory
WORKDIR /app

# Copy source files
COPY . .

# Create build directory and build
RUN mkdir -p build && cd build && \
    cmake .. && \
    cmake --build . --target zoto_server

# Runtime stage
FROM debian:bookworm-slim

# Install runtime dependencies
RUN apt-get update && \
    apt-get install -y libstdc++6 && \
    rm -rf /var/lib/apt/lists/*

# Create app directory
WORKDIR /app

# Copy the built executable from builder
COPY --from=builder /app/build/zoto_server /app/zoto_server

# Expose port (Railway will set PORT env var)
EXPOSE 8080

# Run the server
CMD ["./zoto_server"]
