# Zoto - Food Delivery Application

A full-stack food delivery application with a **C++ REST API backend** and **Next.js frontend**, inspired by Zomato. This project demonstrates clean architecture, design patterns, and modern web development practices.

## Features

- 🍕 **Restaurant Search** - Find restaurants by location
- 📋 **Menu Browsing** - View restaurant menus and prices
- 🛒 **Shopping Cart** - Add items and manage your order
- 💳 **Multiple Payment Methods** - UPI and Credit Card support
- 🚚 **Delivery Options** - Choose between delivery and pickup
- ✨ **Modern UI** - Beautiful, responsive interface with Tailwind CSS

## Tech Stack

### Backend (C++)
- **Language**: C++17
- **HTTP Server**: cpp-httplib (header-only library)
- **JSON**: nlohmann/json
- **Build System**: CMake
- **Deployment**: Railway (Docker)

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Deployment**: Vercel

## Project Structure

```
zoto-main/
├── backend (C++)
│   ├── models/           # Data models (User, Restaurant, Cart, Order)
│   ├── managers/         # Singleton managers (OrderManager, RestaurantManager)
│   ├── factories/        # Factory pattern for creating orders
│   ├── strategies/       # Strategy pattern for payment methods
│   ├── services/         # Business services (NotificationService)
│   ├── Utils/            # Utility functions
│   ├── vendor/           # Third-party libraries (httplib, json)
│   ├── server.cpp        # REST API server
│   ├── main.cpp          # Original CLI demo
│   ├── CMakeLists.txt    # Build configuration
│   └── Dockerfile        # Docker build for Railway
└── frontend/
    ├── app/              # Next.js app directory
    ├── lib/              # API client and types
    ├── .env.local        # Environment variables
    └── vercel.json       # Vercel deployment config
```

## Design Patterns

### Backend
- **Facade Pattern** - `Zoto.h` provides a unified interface
- **Strategy Pattern** - Pluggable payment methods (`PaymentStrategy`)
- **Factory Pattern** - Order creation (`OrderFactory`, `NowOrderFactory`, `ScheduledFactory`)
- **Singleton Pattern** - Global managers (`OrderManager`, `RestaurantManager`)

### Frontend
- **Component Composition** - Modular UI components
- **State Management** - React hooks for local state
- **API Client** - Centralized API communication layer

## Getting Started

### Prerequisites
- C++ compiler with C++17 support
- CMake 3.10+
- Node.js 18+
- npm or yarn

### Local Development

#### 1. Start the Backend Server

```bash
# Build the server
mkdir build && cd build
cmake ..
cmake --build . --target zoto_server

# Run the server
./zoto_server
```

The server will start on `http://localhost:8080`

#### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:3000`

## API Endpoints

### Restaurants
- `GET /api/restaurants?location=<location>` - Search restaurants by location

### Users
- `POST /api/users` - Create a new user
- `GET /api/users/:userId` - Get user details

### Cart
- `POST /api/cart/select-restaurant` - Select a restaurant
- `POST /api/cart/add-item` - Add item to cart
- `GET /api/cart/:userId` - Get user's cart

### Orders
- `POST /api/checkout` - Checkout and process payment

### System
- `GET /health` - Health check endpoint

## Sample Data

The application includes three sample restaurants:

1. **Bikaner** (Delhi)
   - Chole Bhature - ₹120
   - Samosa - ₹15

2. **Haldiram** (Kolkata)
   - Raj Kachori - ₹200
   - Noodles - ₹180
   - Dhokla - ₹100

3. **Dominos** (Rajasthan)
   - Garlic Bread - ₹270
   - Cheese Pizza - ₹290

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy

**Backend to Railway:**
1. Connect your GitHub repository to Railway
2. Railway will auto-detect the Dockerfile and deploy

**Frontend to Vercel:**
1. Connect your GitHub repository to Vercel
2. Set root directory to `frontend`
3. Add environment variable: `NEXT_PUBLIC_API_URL=<your-railway-url>`

## Usage Flow

1. **Welcome** - Enter your name and address
2. **Search** - Search for restaurants by location (e.g., "Delhi")
3. **Browse** - View restaurant menus
4. **Order** - Add items to your cart
5. **Checkout** - Select delivery/pickup and payment method
6. **Success** - Receive order confirmation

## Development

### Backend Development
```bash
# Rebuild after changes
cd build
cmake --build . --target zoto_server

# Run tests (if available)
./zoto_main
```

### Frontend Development
```bash
cd frontend
npm run dev      # Start dev server
npm run build    # Build for production
npm run lint     # Run ESLint
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Future Enhancements

- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] User authentication and sessions
- [ ] Real payment gateway integration
- [ ] Order tracking
- [ ] Restaurant admin panel
- [ ] Real-time order updates (WebSockets)
- [ ] Reviews and ratings
- [ ] Search filters and sorting

## License

This project is for educational purposes.

## Acknowledgments

- Inspired by Zomato's food delivery platform
- Built with modern C++ and web technologies
- Uses open-source libraries: cpp-httplib, nlohmann/json

---

**Note**: This is a demonstration project. For production use, add proper database, authentication, error handling, and security measures.
