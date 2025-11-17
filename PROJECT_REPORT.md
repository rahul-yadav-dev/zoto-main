# Zoto - Food Delivery Application
## Comprehensive Project Report

---

## 1. PROJECT OVERVIEW

**Zoto** is a full-stack food delivery application inspired by Zomato, built with a **C++ REST API backend** and **Next.js TypeScript frontend**. The project demonstrates modern software engineering practices, design patterns, and clean architecture principles.

---

## 2. TECHNOLOGY STACK

### Backend
- **Language**: C++17
- **HTTP Server**: cpp-httplib (lightweight, header-only library)
- **JSON Processing**: nlohmann/json
- **Build System**: CMake 3.10+
- **Threading**: POSIX threads (pthread)
- **Deployment**: Docker + Railway

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State Management**: React Hooks + Context API
- **Deployment**: Vercel
- **Image Optimization**: Next.js Image component

---

## 3. BACKEND ARCHITECTURE & FEATURES

### 3.1 Core Features

#### RESTful API Server
- HTTP server running on port 8080 (configurable via PORT env variable)
- CORS enabled for cross-origin requests
- JSON request/response handling
- Thread-safe user management with mutex locks

#### Key Endpoints
1. **Health Check**: `GET /health`
2. **Restaurant Search**: `GET /api/restaurants?location=<location>`
3. **User Management**:
   - `POST /api/users` (Create user)
   - `GET /api/users/:userId` (Get user details)
4. **Cart Operations**:
   - `POST /api/cart/select-restaurant`
   - `POST /api/cart/add-item`
   - `GET /api/cart/:userId`
5. **Checkout**: `POST /api/checkout`

### 3.2 Design Patterns Implemented

#### 1. Facade Pattern
- **Implementation**: `Zoto.h` class
- **Purpose**: Provides a simplified, unified interface to complex subsystems
- **Benefits**:
  - Hides complexity of managers, factories, and strategies
  - Single entry point for all business operations
  - Easier to use and maintain

```cpp
class Zoto {
    // Simplified API:
    searchRestaurants()
    selectRestaurant()
    addToCart()
    checkOutNow()
    checkOutScheduled()
}
```

#### 2. Singleton Pattern
- **Implementation**: `OrderManager`, `RestaurantManager`
- **Purpose**: Ensure single instance of critical managers
- **Benefits**:
  - Global state management
  - Centralized control
  - Resource optimization

```cpp
RestaurantManager::getInstance()
OrderManager::getInstance()
```

#### 3. Strategy Pattern
- **Implementation**: Payment methods
- **Classes**:
  - `PaymentStrategy` (interface)
  - `UpiPaymentStrategy`
  - `CreditCardPaymentStrategy`
- **Purpose**: Allow runtime selection of payment algorithms
- **Benefits**:
  - Easy to add new payment methods
  - Decoupled payment logic
  - Flexible and extensible

#### 4. Factory Pattern
- **Implementation**: Order creation
- **Classes**:
  - `OrderFactory` (abstract)
  - `NowOrderFactory` (immediate orders)
  - `ScheduledFactory` (scheduled orders)
- **Purpose**: Encapsulate object creation logic
- **Benefits**:
  - Centralized order creation
  - Easy to add new order types (e.g., subscription orders)
  - Follows Open/Closed Principle

#### 5. Inheritance & Polymorphism
- **Implementation**: Order types
- **Classes**:
  - `Order` (base class)
  - `DeliveryOrder`
  - `PickupOrder`
- **Purpose**: Code reuse and type-specific behavior
- **Benefits**:
  - Common order logic in base class
  - Type-specific implementations

### 3.3 Data Models

#### Core Models
1. **User**: userId, name, address, cart
2. **Restaurant**: restaurantId, name, location, menu[]
3. **MenuItem**: code, name, price
4. **Cart**: items[], restaurant, totalCost
5. **Order**: orderId, user, restaurant, items[], paymentStrategy, total, scheduled

### 3.4 Business Logic

#### Restaurant Initialization
- 6 sample restaurants across Indian cities:
  - **Bikaner** (Delhi) - Chole Bhature, Samosa
  - **Haldiram** (Kolkata) - Raj Kachori, Noodles, Dhokla
  - **Dominos** (Rajasthan) - Garlic Bread, Cheese Pizza
  - **Paradise Biryani** (Hyderabad) - Chicken/Mutton Biryani, Raita
  - **Sagar Ratna** (Bangalore) - Masala Dosa, Idli, Filter Coffee
  - **Barbeque Nation** (Mumbai) - Tandoori Chicken, Paneer Tikka, Seekh Kebab

#### Order Processing Flow
1. User selects restaurant → Cart.setRestaurant()
2. User adds items → Cart.addItem()
3. User proceeds to checkout → OrderFactory.createOrder()
4. Payment processed → PaymentStrategy.pay()
5. Order confirmed → NotificationService.notify()
6. Cart cleared

### 3.5 Thread Safety
- Mutex locks (`userMutex`) protect user map operations
- Thread-safe singleton implementations
- Concurrent request handling via httplib

---

## 4. FRONTEND ARCHITECTURE & FEATURES

### 4.1 Core Features

#### Single-Page Application Flow
1. **Welcome Page**: User registration (name + address)
2. **Search Page**: Location-based restaurant search
3. **Restaurant List**: Browse available restaurants
4. **Menu Page**: View restaurant menu with prices
5. **Cart Page**: Review selected items and total
6. **Checkout Page**: Select delivery type + payment method
7. **Success Page**: Order confirmation

### 4.2 Component Architecture

#### Pages
- `page.tsx` - Main application with state management
- `layout.tsx` - Root layout with metadata

#### Components
- `Navbar.tsx` - Navigation component with user context

#### Library Structure
```
lib/
├── api.ts           # Centralized API client
├── types.ts         # TypeScript interfaces
├── images.ts        # Image mapping utilities
└── contexts/
    └── AuthContext.tsx  # User authentication context
```

### 4.3 State Management

#### React Hooks Usage
- `useState` - Local component state (page, location, restaurants, cart, etc.)
- `useEffect` - Side effects and data fetching
- `useContext` - Global user authentication state

#### Key State Variables
```typescript
const [user, setUser] = useState<User | null>(null)
const [page, setPage] = useState<Page>('home')
const [restaurants, setRestaurants] = useState<Restaurant[]>([])
const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null)
const [cartItems, setCartItems] = useState<MenuItem[]>([])
const [totalCost, setTotalCost] = useState(0)
const [orderType, setOrderType] = useState<'Delivery' | 'Pickup'>('Delivery')
const [paymentMethod, setPaymentMethod] = useState<'upi' | 'creditcard'>('upi')
```

### 4.4 API Integration

#### Centralized API Client
- Single `fetchAPI` utility function
- Automatic JSON handling
- Error handling with meaningful messages
- Base URL configuration via environment variable

#### API Methods
```typescript
api.searchRestaurants(location)
api.createUser(name, address)
api.getUser(userId)
api.selectRestaurant(userId, restaurantId)
api.addItemToCart(userId, itemCode)
api.getCart(userId)
api.checkout(checkoutData)
api.healthCheck()
```

### 4.5 UI/UX Features

#### Design Elements
- Responsive layout with Tailwind CSS
- Beautiful gradient backgrounds
- Image optimization with Next.js Image component
- Loading states for async operations
- Error handling with user-friendly messages
- Cart badge with item count

#### User Flow
- Intuitive step-by-step ordering process
- Visual feedback (loading spinners, error messages)
- Cart preview in navbar
- Smooth page transitions

---

## 5. DATA FLOW & ARCHITECTURE

### 5.1 Request Flow

```
User Action (Frontend)
    ↓
React Event Handler
    ↓
API Client (api.ts)
    ↓
HTTP Request to Backend
    ↓
C++ HTTP Server (server.cpp)
    ↓
Zoto Facade
    ↓
Managers/Factories/Strategies
    ↓
Business Logic Execution
    ↓
JSON Response
    ↓
Frontend State Update
    ↓
UI Re-render
```

### 5.2 Example: Adding Item to Cart

#### Frontend
```typescript
handleAddToCart(item)
    → api.addItemToCart(userId, itemCode)
    → POST /api/cart/add-item
```

#### Backend
```cpp
POST handler receives request
    → Parse JSON body
    → Validate user exists
    → zotoApp->addToCart(user, itemCode)
    → Find item in restaurant menu
    → cart->addItem(item)
    → Return updated cart as JSON
```

#### Frontend Update
```typescript
Receive response
    → setCartItems(result.cart.items)
    → setTotalCost(result.cart.totalCost)
    → UI updates automatically
```

### 5.3 Checkout Flow

```
User fills checkout form
    ↓
Frontend validation
    ↓
API call with: userId, orderType, paymentMethod, payment details
    ↓
Backend creates Order using Factory pattern
    ↓
Payment processed using Strategy pattern
    ↓
NotificationService sends confirmation
    ↓
Cart cleared
    ↓
Order ID returned
    ↓
Success page displayed
```

---

## 6. KEY LEARNINGS

### 6.1 Backend (C++) Learnings

#### Design Patterns in Practice
- **Learned**: How to implement and combine multiple design patterns in a real application
- **Impact**: Code is more maintainable, extensible, and follows SOLID principles
- **Example**: Easy to add new payment methods without modifying existing code (Strategy pattern)

#### Modern C++ Practices
- **Learned**: C++17 features, smart pointers, STL containers
- **Challenge**: Memory management with raw pointers (potential for improvement)
- **Future**: Could migrate to smart pointers (unique_ptr, shared_ptr)

#### HTTP Server Development
- **Learned**: Building RESTful APIs in C++ using cpp-httplib
- **Surprise**: C++ can be used for web backends effectively
- **Benefits**: High performance, low resource usage

#### Thread Safety
- **Learned**: Importance of mutex locks for shared state
- **Implementation**: Protected user map with mutex in concurrent environment
- **Trade-off**: Performance vs. safety

#### JSON Handling
- **Learned**: Working with nlohmann/json library
- **Benefits**: Easy serialization/deserialization
- **Pattern**: Helper functions for model-to-JSON conversion

### 6.2 Frontend (Next.js/React) Learnings

#### Next.js App Router
- **Learned**: Modern Next.js 15 with App Router
- **Features**: Server/client components, improved routing
- **Benefits**: Better performance and developer experience

#### TypeScript Integration
- **Learned**: Strong typing for entire application
- **Benefits**:
  - Catch errors at compile time
  - Better IDE autocomplete
  - Self-documenting code
- **Example**: Type-safe API responses

#### State Management
- **Learned**: When to use local state vs. context
- **Pattern**: Context for global user auth, local state for page-specific data
- **Trade-off**: Context API vs. more complex state libraries

#### API Client Pattern
- **Learned**: Centralized API communication layer
- **Benefits**:
  - DRY principle
  - Single point for error handling
  - Easy to modify base URL or add headers
- **Pattern**: Generic `fetchAPI<T>` function

#### Image Optimization
- **Learned**: Next.js Image component with remote patterns
- **Configuration**: `next.config.ts` with `remotePatterns`
- **Benefits**: Automatic optimization, lazy loading, responsive images

### 6.3 Full-Stack Integration Learnings

#### CORS Configuration
- **Challenge**: Cross-origin requests between frontend and backend
- **Solution**: Pre-routing handler for CORS headers
- **Learned**: Proper CORS setup for development and production

#### Environment Variables
- **Pattern**: `NEXT_PUBLIC_API_URL` for API endpoint
- **Benefits**: Different URLs for dev/prod
- **Best Practice**: Never commit sensitive env vars

#### Deployment Strategy
- **Learned**: Separate deployment for frontend and backend
- **Platform**: Railway for C++ backend (Docker), Vercel for Next.js
- **Challenge**: Managing environment variables across platforms

### 6.4 Architecture & Design Learnings

#### Separation of Concerns
- **Backend**: Business logic, data management, API
- **Frontend**: Presentation, user interaction, state management
- **Benefits**: Independent scaling, easier testing, clear boundaries

#### Clean Code Practices
- **Learned**: Importance of naming conventions, code organization
- **Example**: Separate directories for models, managers, factories, strategies
- **Impact**: Easier to navigate and understand codebase

#### Error Handling
- **Frontend**: Try-catch blocks, error state variables, user-friendly messages
- **Backend**: HTTP status codes, JSON error responses
- **Learned**: Importance of consistent error handling

### 6.5 Project Management Learnings

#### Progressive Development
- **Approach**: Start with CLI version (main.cpp), then build REST API (server.cpp)
- **Benefits**: Test business logic before adding HTTP layer
- **Pattern**: Build incrementally, test frequently

#### Documentation
- **Created**: README.md, DEPLOYMENT.md, code comments
- **Learned**: Good documentation is crucial for collaboration
- **Benefits**: Easier onboarding, self-explanatory codebase

---

## 7. AREAS FOR IMPROVEMENT

### 7.1 Backend Improvements

#### Database Integration
- **Current**: In-memory storage (lost on restart)
- **Needed**: PostgreSQL or MongoDB
- **Benefits**: Persistent data, better querying

#### Authentication & Security
- **Current**: No auth, all endpoints open
- **Needed**: JWT tokens, session management, user passwords
- **Security**: Input validation, SQL injection prevention

#### Memory Management
- **Current**: Raw pointers, manual delete
- **Improvement**: Smart pointers (unique_ptr, shared_ptr)
- **Benefits**: Automatic memory management, prevent leaks

#### Testing
- **Current**: Manual testing
- **Needed**: Unit tests, integration tests
- **Tools**: Google Test, Catch2

### 7.2 Frontend Improvements

#### State Management
- **Current**: Local state + Context API
- **Future**: Consider Zustand or Redux for complex state
- **When**: As app grows and state becomes more complex

#### Form Validation
- **Current**: Basic validation
- **Improvement**: React Hook Form + Zod for schema validation
- **Benefits**: Better UX, type-safe forms

#### Caching & Performance
- **Current**: No caching
- **Improvement**: React Query for data fetching and caching
- **Benefits**: Faster load times, offline support

#### Accessibility
- **Current**: Basic HTML
- **Improvement**: ARIA labels, keyboard navigation, screen reader support
- **Tools**: axe DevTools, Lighthouse

### 7.3 Features to Add

1. **Real-time Order Tracking**: WebSockets for live updates
2. **Reviews & Ratings**: User feedback system
3. **Search Filters**: Price range, cuisine type, ratings
4. **Order History**: View past orders
5. **Restaurant Admin Panel**: Menu management, order tracking
6. **Payment Gateway**: Integrate real payment (Stripe, Razorpay)
7. **Email Notifications**: Order confirmations via email
8. **Mobile App**: React Native version

---

## 8. DEPLOYMENT ARCHITECTURE

### Current Setup

```
┌─────────────────┐         ┌─────────────────┐
│   Vercel        │         │    Railway      │
│  (Frontend)     │◄────────┤   (Backend)     │
│  Next.js App    │  HTTP   │  C++ Server     │
│  Static Assets  │ Requests│  Docker         │
└─────────────────┘         └─────────────────┘
```

### Benefits
- **Vercel**: CDN, automatic deployments, edge functions
- **Railway**: Easy Docker deployment, environment variables, logs
- **Separation**: Scale frontend and backend independently

---

## 9. PROJECT STATISTICS

- **Backend Files**: 20+ header files, 2 implementation files
- **Frontend Files**: 10+ TypeScript/TSX files
- **Lines of Code**: ~2000+ (Backend + Frontend)
- **Design Patterns**: 5 major patterns
- **API Endpoints**: 8 endpoints
- **Restaurants**: 6 sample restaurants
- **Menu Items**: 17 items across restaurants
- **Technologies Used**: 10+ tools and frameworks

---

## 10. CONCLUSION

### What We Built
Zoto is a fully functional food delivery application that demonstrates:
- Clean architecture and design patterns
- Full-stack development with C++ and Next.js
- RESTful API design
- Modern web development practices
- Deployment to production platforms

### Key Takeaways
1. **Design patterns** are not just theory - they solve real problems
2. **C++ can be used** for modern web backends effectively
3. **Type safety** (TypeScript + C++ strong typing) prevents bugs
4. **Separation of concerns** makes code maintainable
5. **Good architecture** makes features easy to add

### Educational Value
This project serves as an excellent learning resource for:
- Object-oriented programming in C++
- Design pattern implementation
- Full-stack development
- API design and integration
- Modern frontend frameworks
- Deployment and DevOps basics

---

**Project Status**: ✅ Fully Functional
**Deployment**: 🚀 Production Ready (with noted improvements)
**Educational Purpose**: 📚 Excellent for learning and portfolio

---

*Generated: November 2025*
*Author: Zoto Development Team*
