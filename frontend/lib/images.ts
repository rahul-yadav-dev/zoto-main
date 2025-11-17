// Restaurant and food images from Unsplash
export const restaurantImages: Record<string, string> = {
  'Bikaner': 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop',
  'Haldiram': 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&auto=format&fit=crop',
  'Dominos': 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop',
  'Paradise Biryani': 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&auto=format&fit=crop',
  'Sagar Ratna': 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&auto=format&fit=crop',
  'Barbeque Nation': 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop',
};

export const foodImages: Record<string, string> = {
  // Bikaner - Delhi - Using item codes
  'P1': 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=400&auto=format&fit=crop', // Chole Bhature
  'p2': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&auto=format&fit=crop', // Samosa

  // Haldiram - Kolkata
  'p3': 'https://indiasweethouse.in/cdn/shop/files/RajKachori.png?v=1718889710', // Raj Kachori
  'p4': 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400&auto=format&fit=crop', // Noodles
  'p5': 'https://t3.ftcdn.net/jpg/04/66/41/86/240_F_466418631_NcXa8k80Xqp0fPXLda9252anfF3iWJaF.jpg', // Dhokla


  // Dominos - Rajasthan
  'p6': 'https://images.unsplash.com/photo-1573140401552-3fab0b24306f?w=400&auto=format&fit=crop', // Garlic Bread
  'p7': 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop', // Cheese Pizza

  // Paradise Biryani - Hyderabad

  'p9': 'https://unsplash.com/photos/sandwich-with-boiled-egg-fdlZBWIP0aM', // Chole bhature
  'p10': 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400&auto=format&fit=crop', // Mutton Biryani
  'p11': 'https://images.unsplash.com/photo-1645696261268-d74d9a78e729?w=400&auto=format&fit=crop', // Raita

  // Sagar Ratna - Bangalore
  'p12': 'https://images.unsplash.com/photo-1630409346693-b6d8b0f7857f?w=400&auto=format&fit=crop', // Masala Dosa
  'p13': 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&auto=format&fit=crop', // Idli Sambhar
  'p14': 'https://images.unsplash.com/photo-1626776877083-5ff2e175488e?w=400&auto=format&fit=crop', // Filter Coffee

  // Barbeque Nation - Mumbai
  'p15': 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=400&auto=format&fit=crop', // Tandoori Chicken
  'p16': 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400&auto=format&fit=crop', // Paneer Tikka
  'p17': 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&auto=format&fit=crop', // Seekh Kebab

  // Default fallback
  'default': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop',
};

export function getRestaurantImage(name: string): string {
  return restaurantImages[name] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop';
}

export function getFoodImage(itemName: string, itemCode?: string): string {
  const normalized = itemName.toLowerCase();
  return foodImages[itemCode || ''] || foodImages[normalized] || foodImages['default'];
}
