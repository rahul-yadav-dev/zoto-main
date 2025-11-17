#ifndef ZOTO_H
#define ZOTO_H

#include <vector>
#include <string>
#include "models/User.h"
#include "models/Restaurant.h"
#include "models/Cart.h"
#include "managers/OrderManager.h"
#include "managers/RestrauntManager.h"
#include "strategies/UpiPaymentStrategy.h"
#include "factories/NowOrderFactory.h"
#include "factories/ScheduledFactory.h"
#include "services/NotificationService.h"
#include "Utils/TimeUtils.h"

using namespace std;

class Zoto {
    public:
        Zoto() {
            initialiseRestaurants();
        }

        void initialiseRestaurants() {
            // Delhi - Bikaner
            Restaurant* restaurant1 = new Restaurant("Bikaner", "Delhi");
            restaurant1->addMenuItem(MenuItem("P1", "Chole Bhature", 120));
            restaurant1->addMenuItem(MenuItem("p2", "Samosa", 15));

            // Kolkata - Haldiram
            Restaurant* restaurant2 = new Restaurant("Haldiram", "Kolkata");
            restaurant2->addMenuItem(MenuItem("p3", "Raj Kachori", 200));
            restaurant2->addMenuItem(MenuItem("p4", "Noodles", 180));
            restaurant2->addMenuItem(MenuItem("p5", "Dhokla", 100));

            // Rajasthan - Dominos
            Restaurant* restaurant3 = new Restaurant("Dominos", "Rajasthan");
            restaurant3->addMenuItem(MenuItem("p6", "Garlic Bread", 270));
            restaurant3->addMenuItem(MenuItem("p7", "Cheese Pizza", 290));

            // Hyderabad - Paradise Biryani
            Restaurant* restaurant4 = new Restaurant("Paradise Biryani", "Hyderabad");
            restaurant4->addMenuItem(MenuItem("p9", "Chicken Biryani", 350));
            restaurant4->addMenuItem(MenuItem("p10", "Mutton Biryani", 450));
            restaurant4->addMenuItem(MenuItem("p11", "Raita", 80));

            // Bangalore - Sagar Ratna
            Restaurant* restaurant5 = new Restaurant("Sagar Ratna", "Bangalore");
            restaurant5->addMenuItem(MenuItem("p12", "Masala Dosa", 150));
            restaurant5->addMenuItem(MenuItem("p13", "Idli Sambhar", 120));
            restaurant5->addMenuItem(MenuItem("p14", "Filter Coffee", 60));

            // Mumbai - Barbeque Nation
            Restaurant* restaurant6 = new Restaurant("Barbeque Nation", "Mumbai");
            restaurant6->addMenuItem(MenuItem("p15", "Tandoori Chicken", 400));
            restaurant6->addMenuItem(MenuItem("p16", "Paneer Tikka", 320));
            restaurant6->addMenuItem(MenuItem("p17", "Seekh Kebab", 380));

            RestaurantManager* restaurantManager = RestaurantManager::getinstance();
            restaurantManager->addRestraunt(restaurant1);
            restaurantManager->addRestraunt(restaurant2);
            restaurantManager->addRestraunt(restaurant3);
            restaurantManager->addRestraunt(restaurant4);
            restaurantManager->addRestraunt(restaurant5);
            restaurantManager->addRestraunt(restaurant6);
        }

        vector<Restaurant*> searchRestaurants(const string& location) {
            return RestaurantManager::getinstance()-> searchByLocation((location));
        }

        void selectRestauarnt(User* user, Restaurant* restaurant) {
            Cart* cart = user->getCart();
            cart->setRestaurant(restaurant);
        }

        void addToCart(User* user, const string& itemCode) {
            Restaurant* restaurant = user->getCart()->getRestaurant();
            if(!restaurant) {
                cout << "pls select a restauarant first" << endl;
                return;
            }
            for(const auto& item: restaurant->getMenu()) {
                if(item.getCode() == itemCode) {
                    user->getCart()->addItem(item);
                    break;
                }
            }
        }

        Order* checkOutNow(User* user, const string& orderType, PaymentStrategy* paymentStrategy) {
            return checkout(user,orderType, paymentStrategy, new NowOrderFactory());
        }

        Order* checkOutScheduled(User* user, const string& orderType, PaymentStrategy* paymentStrategy, const string& scheduleTime) {
            return checkout(user, orderType, paymentStrategy, new ScheduledOrderFactory(scheduleTime));
        }

      Order* checkout(User* user, const string& orderType, PaymentStrategy* paymentStrategy, OrderFactory* orderFactory) {
        if (user->getCart()->isEmpty()) {
            return nullptr;
        }

        Cart* userCart = user->getCart();
        Restaurant* orderedRestaurant = userCart->getRestaurant();
        vector<MenuItem> itemsOrdered = userCart->getItems();

        Order* order = orderFactory->createOrder(user, userCart, orderedRestaurant, itemsOrdered, paymentStrategy,
        orderType);

        OrderManager::getInstance()->addOrder(order);
        return order;
    }

    void payForOrder(User* user, Order* order) {
        bool isPaymentSuccess = order->processPayment();

        //clear cart if payment is successfull
        if(isPaymentSuccess) {
            NotificationService* notification = new NotificationService();
            notification->notify(order);
            user->getCart()->clear();
        }
    }

    void printUserCart(User* user) {
        cout << "items in cart: " << endl;
        cout << "------------------------------------" << endl;
        for(const auto &item: user->getCart()->getItems()) {
            cout << item.getCode() << "." << item.getName() << ": Rupees" << item.getPrice() << endl;
        }
        cout << "------------------------------------" << endl;
        cout << "Grand total: rupees" << user->getCart()->getTotalCost() << endl;
    }   
};
#endif