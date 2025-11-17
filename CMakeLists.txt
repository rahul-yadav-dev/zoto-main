cmake_minimum_required(VERSION 3.10)
project(ZotoServer)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Add pthread for httplib
find_package(Threads REQUIRED)

# Include directories
include_directories(${CMAKE_SOURCE_DIR})
include_directories(${CMAKE_SOURCE_DIR}/vendor)
include_directories(${CMAKE_SOURCE_DIR}/models)
include_directories(${CMAKE_SOURCE_DIR}/managers)
include_directories(${CMAKE_SOURCE_DIR}/factories)
include_directories(${CMAKE_SOURCE_DIR}/strategies)
include_directories(${CMAKE_SOURCE_DIR}/services)
include_directories(${CMAKE_SOURCE_DIR}/Utils)

# Server executable
add_executable(zoto_server server.cpp)

# Link pthread
target_link_libraries(zoto_server PRIVATE Threads::Threads)

# Original main executable (optional)
add_executable(zoto_main main.cpp)
