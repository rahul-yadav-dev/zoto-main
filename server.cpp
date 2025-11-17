#include <iostream>
#include <map>
#include <mutex>
#include "vendor/httplib.h"
#include "vendor/json.hpp"
#include "Zoto.h"
#include "strategies/UpiPaymentStrategy.h"
#include "strategies/CreditCardPaymentStrategy.h"

using namespace std;
using json = nlohmann::json;

// Global state
Zoto* zotoApp = nullptr;
map<int, User*> users;
mutex userMutex;

// Helper function to convert MenuItem to JSON
json menuItemToJson(const MenuItem& item) {
    return {
        {"code", item.getCode()},
        {"name", item.getName()},
        {"price", item.getPrice()}
    };
}

// Helper function to convert Restaurant to JSON
json restaurantToJson(Restaurant* restaurant) {
    json menuItems = json::array();
    for (const auto& item : restaurant->getMenu()) {
        menuItems.push_back(menuItemToJson(item));
    }

    return {
        {"id", restaurant->getRestaurantId()},
        {"name", restaurant->getName()},
        {"location", restaurant->getLocation()},
        {"menu", menuItems}
    };
}

// Helper function to convert Cart to JSON
json cartToJson(const Cart* cart) {
    json itemsJson = json::array();
    for (const auto& item : cart->getItems()) {
        itemsJson.push_back(menuItemToJson(item));
    }

    json result = {
        {"items", itemsJson},
        {"totalCost", cart->getTotalCost()},
        {"isEmpty", cart->isEmpty()}
    };

    if (cart->getRestaurant()) {
        result["restaurant"] = {
            {"id", cart->getRestaurant()->getRestaurantId()},
            {"name", cart->getRestaurant()->getName()},
            {"location", cart->getRestaurant()->getLocation()}
        };
    } else {
        result["restaurant"] = nullptr;
    }

    return result;
}

int main() {
    httplib::Server svr;

    // Initialize Zoto app
    zotoApp = new Zoto();
    cout << "Zoto server initializing..." << endl;

    // Enable CORS
    svr.set_pre_routing_handler([](const httplib::Request& req, httplib::Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        res.set_header("Access-Control-Allow-Headers", "Content-Type, Authorization");

        if (req.method == "OPTIONS") {
            res.status = 200;
            return httplib::Server::HandlerResponse::Handled;
        }
        return httplib::Server::HandlerResponse::Unhandled;
    });

    // Health check endpoint
    svr.Get("/health", [](const httplib::Request&, httplib::Response& res) {
        json response = {{"status", "healthy"}, {"service", "zoto-api"}};
        res.set_content(response.dump(), "application/json");
    });

    // GET /api/restaurants - Search restaurants by location
    svr.Get("/api/restaurants", [](const httplib::Request& req, httplib::Response& res) {
        string location = req.has_param("location") ? req.get_param_value("location") : "";

        if (location.empty()) {
            res.status = 400;
            json error = {{"error", "Location parameter is required"}};
            res.set_content(error.dump(), "application/json");
            return;
        }

        vector<Restaurant*> restaurants = zotoApp->searchRestaurants(location);
        json restaurantsJson = json::array();

        for (auto restaurant : restaurants) {
            restaurantsJson.push_back(restaurantToJson(restaurant));
        }

        json response = {
            {"restaurants", restaurantsJson},
            {"count", restaurants.size()}
        };

        res.set_content(response.dump(), "application/json");
    });

    // POST /api/users - Create a new user
    svr.Post("/api/users", [](const httplib::Request& req, httplib::Response& res) {
        try {
            json body = json::parse(req.body);

            if (!body.contains("name") || !body.contains("address")) {
                res.status = 400;
                json error = {{"error", "Name and address are required"}};
                res.set_content(error.dump(), "application/json");
                return;
            }

            lock_guard<mutex> lock(userMutex);

            int userId = users.size() + 1;
            User* user = new User(userId, body["name"], body["address"]);
            users[userId] = user;

            json response = {
                {"userId", userId},
                {"name", user->getName()},
                {"address", user->getAddress()},
                {"message", "User created successfully"}
            };

            res.status = 201;
            res.set_content(response.dump(), "application/json");
        } catch (const exception& e) {
            res.status = 400;
            json error = {{"error", "Invalid request body"}};
            res.set_content(error.dump(), "application/json");
        }
    });

    // GET /api/users/:userId - Get user details
    svr.Get("/api/users/:userId", [](const httplib::Request& req, httplib::Response& res) {
        int userId = stoi(req.path_params.at("userId"));

        lock_guard<mutex> lock(userMutex);

        if (users.find(userId) == users.end()) {
            res.status = 404;
            json error = {{"error", "User not found"}};
            res.set_content(error.dump(), "application/json");
            return;
        }

        User* user = users[userId];
        json response = {
            {"userId", user->getUserId()},
            {"name", user->getName()},
            {"address", user->getAddress()},
            {"cart", cartToJson(user->getCart())}
        };

        res.set_content(response.dump(), "application/json");
    });

    // POST /api/cart/select-restaurant - Select a restaurant for the cart
    svr.Post("/api/cart/select-restaurant", [](const httplib::Request& req, httplib::Response& res) {
        try {
            json body = json::parse(req.body);

            if (!body.contains("userId") || !body.contains("restaurantId")) {
                res.status = 400;
                json error = {{"error", "userId and restaurantId are required"}};
                res.set_content(error.dump(), "application/json");
                return;
            }

            int userId = body["userId"];
            int restaurantId = body["restaurantId"];

            lock_guard<mutex> lock(userMutex);

            if (users.find(userId) == users.end()) {
                res.status = 404;
                json error = {{"error", "User not found"}};
                res.set_content(error.dump(), "application/json");
                return;
            }

            User* user = users[userId];

            // Find restaurant by ID
            vector<Restaurant*> allRestaurants = RestaurantManager::getinstance()->searchByLocation("");
            Restaurant* selectedRestaurant = nullptr;

            for (auto restaurant : allRestaurants) {
                if (restaurant->getRestaurantId() == restaurantId) {
                    selectedRestaurant = restaurant;
                    break;
                }
            }

            if (!selectedRestaurant) {
                res.status = 404;
                json error = {{"error", "Restaurant not found"}};
                res.set_content(error.dump(), "application/json");
                return;
            }

            zotoApp->selectRestauarnt(user, selectedRestaurant);

            json response = {
                {"message", "Restaurant selected successfully"},
                {"restaurant", restaurantToJson(selectedRestaurant)}
            };

            res.set_content(response.dump(), "application/json");
        } catch (const exception& e) {
            res.status = 400;
            json error = {{"error", "Invalid request body"}};
            res.set_content(error.dump(), "application/json");
        }
    });

    // POST /api/cart/add-item - Add item to cart
    svr.Post("/api/cart/add-item", [](const httplib::Request& req, httplib::Response& res) {
        try {
            json body = json::parse(req.body);

            if (!body.contains("userId") || !body.contains("itemCode")) {
                res.status = 400;
                json error = {{"error", "userId and itemCode are required"}};
                res.set_content(error.dump(), "application/json");
                return;
            }

            int userId = body["userId"];
            string itemCode = body["itemCode"];

            lock_guard<mutex> lock(userMutex);

            if (users.find(userId) == users.end()) {
                res.status = 404;
                json error = {{"error", "User not found"}};
                res.set_content(error.dump(), "application/json");
                return;
            }

            User* user = users[userId];

            if (!user->getCart()->getRestaurant()) {
                res.status = 400;
                json error = {{"error", "Please select a restaurant first"}};
                res.set_content(error.dump(), "application/json");
                return;
            }

            zotoApp->addToCart(user, itemCode);

            json response = {
                {"message", "Item added to cart"},
                {"cart", cartToJson(user->getCart())}
            };

            res.set_content(response.dump(), "application/json");
        } catch (const exception& e) {
            res.status = 400;
            json error = {{"error", "Invalid request body"}};
            res.set_content(error.dump(), "application/json");
        }
    });

    // GET /api/cart/:userId - Get user's cart
    svr.Get("/api/cart/:userId", [](const httplib::Request& req, httplib::Response& res) {
        int userId = stoi(req.path_params.at("userId"));

        lock_guard<mutex> lock(userMutex);

        if (users.find(userId) == users.end()) {
            res.status = 404;
            json error = {{"error", "User not found"}};
            res.set_content(error.dump(), "application/json");
            return;
        }

        User* user = users[userId];
        json response = cartToJson(user->getCart());

        res.set_content(response.dump(), "application/json");
    });

    // POST /api/checkout - Checkout the cart
    svr.Post("/api/checkout", [](const httplib::Request& req, httplib::Response& res) {
        try {
            json body = json::parse(req.body);

            if (!body.contains("userId") || !body.contains("orderType") || !body.contains("paymentMethod")) {
                res.status = 400;
                json error = {{"error", "userId, orderType, and paymentMethod are required"}};
                res.set_content(error.dump(), "application/json");
                return;
            }

            int userId = body["userId"];
            string orderType = body["orderType"];
            string paymentMethod = body["paymentMethod"];

            lock_guard<mutex> lock(userMutex);

            if (users.find(userId) == users.end()) {
                res.status = 404;
                json error = {{"error", "User not found"}};
                res.set_content(error.dump(), "application/json");
                return;
            }

            User* user = users[userId];

            if (user->getCart()->isEmpty()) {
                res.status = 400;
                json error = {{"error", "Cart is empty"}};
                res.set_content(error.dump(), "application/json");
                return;
            }

            // Create payment strategy based on method
            PaymentStrategy* paymentStrategy = nullptr;
            if (paymentMethod == "upi") {
                string upiId = body.contains("upiId") ? body["upiId"].get<string>() : "default@upi";
                paymentStrategy = new UpiPaymentStrategy(upiId);
            } else if (paymentMethod == "creditcard") {
                string cardNumber = body.contains("cardNumber") ? body["cardNumber"].get<string>() : "1234567890123456";
                paymentStrategy = new CreditCardPaymentStrategy(cardNumber);
            } else {
                res.status = 400;
                json error = {{"error", "Invalid payment method. Use 'upi' or 'creditcard'"}};
                res.set_content(error.dump(), "application/json");
                return;
            }

            Order* order = zotoApp->checkOutNow(user, orderType, paymentStrategy);

            if (!order) {
                res.status = 400;
                json error = {{"error", "Failed to create order"}};
                res.set_content(error.dump(), "application/json");
                return;
            }

            // Process payment immediately
            bool paymentSuccess = order->processPayment();

            if (paymentSuccess) {
                NotificationService* notification = new NotificationService();
                notification->notify(order);
                user->getCart()->clear();
                delete notification;

                json response = {
                    {"message", "Order placed successfully"},
                    {"orderId", order->getOrderId()},
                    {"paymentStatus", "success"},
                    {"orderType", orderType}
                };

                res.set_content(response.dump(), "application/json");
            } else {
                res.status = 400;
                json error = {{"error", "Payment failed"}};
                res.set_content(error.dump(), "application/json");
            }
        } catch (const exception& e) {
            res.status = 400;
            json error = {{"error", string("Error: ") + e.what()}};
            res.set_content(error.dump(), "application/json");
        }
    });

    // Get port from environment variable or use default
    const char* port_env = getenv("PORT");
    int port = port_env ? atoi(port_env) : 8080;

    cout << "Starting Zoto API server on port " << port << "..." << endl;
    cout << "Endpoints available:" << endl;
    cout << "  GET  /health" << endl;
    cout << "  GET  /api/restaurants?location=<location>" << endl;
    cout << "  POST /api/users" << endl;
    cout << "  GET  /api/users/:userId" << endl;
    cout << "  POST /api/cart/select-restaurant" << endl;
    cout << "  POST /api/cart/add-item" << endl;
    cout << "  GET  /api/cart/:userId" << endl;
    cout << "  POST /api/checkout" << endl;

    svr.listen("0.0.0.0", port);

    // Cleanup
    delete zotoApp;
    for (auto& pair : users) {
        delete pair.second;
    }

    return 0;
}
