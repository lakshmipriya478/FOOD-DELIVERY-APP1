import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  MenuItem,
  Order,
  OrderStatus,
  Restaurant,
  UserRole,
} from '../src/types';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone: string;
  defaultAddress: string;
  createdAt: string;
}

interface DatabaseSchema {
  seedVersion?: number;
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  users: StoredUser[];
  orders: Order[];
  adminPasscodeHash: string | null;
}

const CURRENT_SEED_VERSION = 13;
const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'food_delivery_db.json');

const IMG = {
  spread: 'src/assets/images/hero_culinary_spread_1796560413950.jpg',
  pizza: 'src/assets/images/food_margherita_pizza_1796560413841.jpg',
  biryani: 'src/assets/images/food_hyderabadi_biryani_1796560413913.jpg',
  burger: 'src/assets/images/food_smash_burger_1796560415993.jpg',
  ramen: 'src/assets/images/food_ramen_bowl_1796560415885.jpg',
  dosa: 'src/assets/images/food_masala_dosa_1796560416134.jpg',
  curry: 'src/assets/images/food_butter_chicken_naan_1796561495644.jpg',
  sundae: 'src/assets/images/food_chocolate_sundae_1796561495593.jpg',
  tacos: 'src/assets/images/food_tacos_mexican_1796561496195.jpg',
  kebab: 'src/assets/images/food_tandoori_kebab_1796561497494.jpg',
  drinks: 'src/assets/images/food_filter_coffee_drinks_1796561497076.jpg',
  mezze: 'src/assets/images/food_mezze_salad_1796561498224.jpg',
  gulab: 'src/assets/images/food_gulab_jamun_dessert_1796562325332.jpg',
  tiramisu: 'src/assets/images/food_tiramisu_cake_1796562325462.jpg',
  shake: 'src/assets/images/food_cold_brew_shake_1796562326590.jpg',
  churros: 'src/assets/images/food_churros_brownie_1796562325830.jpg',
  wings: 'src/assets/images/food_crispy_wings_snacks_1796562326843.jpg',
  thali: 'src/assets/images/food_paneer_dal_thali_1796562325665.jpg',
};

export const SEED_RESTAURANTS: Restaurant[] = [
  {
    id: 'rest-dakshin',
    name: 'The Rameshwaram Cafe',
    cuisine: 'South Indian',
    neighborhood: 'Downtown Central',
    deliveryMinutes: '20-25 mins',
    rating: 4.8,
    reviewCount: 2450,
    priceForTwo: 250,
    imageUrl: IMG.dosa,
    featuredNote: 'Signature ghee podi idli, crisp roast dosas & filter coffee',
    isVegFriendly: true,
  },
  {
    id: 'rest-deccan',
    name: 'Meghana Foods',
    cuisine: 'Biryani & Andhra',
    neighborhood: 'Midtown Square',
    deliveryMinutes: '25-30 mins',
    rating: 4.7,
    reviewCount: 3820,
    priceForTwo: 600,
    imageUrl: IMG.biryani,
    featuredNote: 'Signature boneless chicken biryani & coastal spice starters',
    isVegFriendly: true,
  },
  {
    id: 'rest-napoli',
    name: 'The Pizza Bakery',
    cuisine: 'Italian & Sourdough',
    neighborhood: 'Parkview Avenue',
    deliveryMinutes: '30-35 mins',
    rating: 4.8,
    reviewCount: 1640,
    priceForTwo: 900,
    imageUrl: IMG.pizza,
    featuredNote: '48-hour fermented Neapolitan sourdough pizzas & garlic bread',
    isVegFriendly: true,
  },
  {
    id: 'rest-foundry',
    name: 'Truffles',
    cuisine: 'Burgers & Cafe',
    neighborhood: 'West End',
    deliveryMinutes: '20-25 mins',
    rating: 4.7,
    reviewCount: 4120,
    priceForTwo: 500,
    imageUrl: IMG.burger,
    featuredNote: 'All-American double smash burgers, fries & cold brew shakes',
    isVegFriendly: true,
  },
  {
    id: 'rest-kuroda',
    name: 'Naru Noodle Bar',
    cuisine: 'Japanese & Ramen',
    neighborhood: 'Riverside District',
    deliveryMinutes: '25-30 mins',
    rating: 4.9,
    reviewCount: 980,
    priceForTwo: 850,
    imageUrl: IMG.ramen,
    featuredNote: '18-hour simmered tonkotsu broths, miso bowls & gyoza',
    isVegFriendly: true,
  },
  {
    id: 'rest-saffron',
    name: 'Empire Restaurant',
    cuisine: 'North Indian & Kebabs',
    neighborhood: 'Downtown Central',
    deliveryMinutes: '25-30 mins',
    rating: 4.6,
    reviewCount: 5190,
    priceForTwo: 550,
    imageUrl: IMG.curry,
    featuredNote: 'Classic butter chicken, dal makhani, kebabs & garlic naan',
    isVegFriendly: true,
  },
  {
    id: 'rest-mtr',
    name: 'Vidyarthi Bhavan',
    cuisine: 'South Indian Tiffin',
    neighborhood: 'Midtown Square',
    deliveryMinutes: '20-25 mins',
    rating: 4.9,
    reviewCount: 3340,
    priceForTwo: 220,
    imageUrl: IMG.dosa,
    featuredNote: 'Golden butter masala dosa, khara bath & brass filter coffee',
    isVegFriendly: true,
  },
  {
    id: 'rest-corner',
    name: 'Corner House Ice Creams',
    cuisine: 'Desserts & Sundaes',
    neighborhood: 'Parkview Avenue',
    deliveryMinutes: '15-20 mins',
    rating: 4.9,
    reviewCount: 6210,
    priceForTwo: 350,
    imageUrl: IMG.sundae,
    featuredNote: 'Signature Death By Chocolate & warm hot chocolate fudge',
    isVegFriendly: true,
  },
  {
    id: 'rest-olive',
    name: 'Byblos Mezze & Grill',
    cuisine: 'Mediterranean',
    neighborhood: 'Parkview Avenue',
    deliveryMinutes: '25-30 mins',
    rating: 4.7,
    reviewCount: 740,
    priceForTwo: 750,
    imageUrl: IMG.mezze,
    featuredNote: 'Charcoal-grilled shawarma bowls, falafel & warm za’atar pita',
    isVegFriendly: true,
  },
  {
    id: 'rest-taco',
    name: 'Chinita Real Mexican',
    cuisine: 'Mexican',
    neighborhood: 'Midtown Square',
    deliveryMinutes: '25-30 mins',
    rating: 4.7,
    reviewCount: 890,
    priceForTwo: 700,
    imageUrl: IMG.tacos,
    featuredNote: 'Hand-pressed corn tacos, burritos, elote & cinnamon churros',
    isVegFriendly: true,
  },
  {
    id: 'rest-mtr1924',
    name: 'MTR 1924',
    cuisine: 'South Indian Heritage',
    neighborhood: 'West End',
    deliveryMinutes: '20-25 mins',
    rating: 4.9,
    reviewCount: 7420,
    priceForTwo: 300,
    imageUrl: IMG.dosa,
    featuredNote: 'Heritage Rava Idli, Bisibele Bath & pure ghee Masala Dosa',
    isVegFriendly: true,
  },
  {
    id: 'rest-toit',
    name: 'Toit Bistro Kitchen',
    cuisine: 'Continental & Pizza',
    neighborhood: 'Downtown Central',
    deliveryMinutes: '30-35 mins',
    rating: 4.8,
    reviewCount: 3150,
    priceForTwo: 1100,
    imageUrl: IMG.wings,
    featuredNote: 'Wood-fired artisan pizzas, glazed wings, mac & cheese & brownies',
    isVegFriendly: true,
  },
  {
    id: 'rest-karavalli',
    name: 'Karavalli Coastal Kitchen',
    cuisine: 'Coastal & Seafood',
    neighborhood: 'Riverside District',
    deliveryMinutes: '30-35 mins',
    rating: 4.9,
    reviewCount: 1820,
    priceForTwo: 950,
    imageUrl: IMG.kebab,
    featuredNote: 'Coastal ghee roast, kori rotti, neer dosa & tender coconut payasam',
    isVegFriendly: true,
  },
  {
    id: 'rest-thirdwave',
    name: 'Third Wave Coffee Roasters',
    cuisine: 'Cafe & Bakery',
    neighborhood: 'West End',
    deliveryMinutes: '15-20 mins',
    rating: 4.8,
    reviewCount: 2890,
    priceForTwo: 450,
    imageUrl: IMG.shake,
    featuredNote: 'Single-estate cold brews, sourdough toast & French croissants',
    isVegFriendly: true,
  },
];

interface CategoryRecipe {
  restaurantId: string;
  bases: string[];
  prefixes: string[];
  imageUrl: string;
  artworkKey: MenuItem['artworkKey'];
  basePrice: number;
  prepMinutes: number;
  vegOnly?: boolean;
}

const CATEGORY_RECIPES: Record<string, CategoryRecipe> = {
  Mains: {
    restaurantId: 'rest-dakshin',
    bases: ['Butter Paneer Curry', 'Ghee Roast Chicken', 'Pepper Mushroom Masala', 'Heritage Dal Tadka', 'Coconut Vegetable Stew'],
    prefixes: ['Royal', "Chef's", 'Golden', 'Smoked', 'Heritage', 'Garden', 'Fire-Kissed', 'Velvet', 'Festival', 'Artisan'],
    imageUrl: IMG.curry,
    artworkKey: 'grill',
    basePrice: 260,
    prepMinutes: 16,
  },
  'Sides & Snacks': {
    restaurantId: 'rest-foundry',
    bases: ['Chilli Paneer Bites', 'Masala Corn Cups', 'Crispy Vegetable Rolls', 'Pepper Mushroom Skewers', 'Loaded Potato Tenders'],
    prefixes: ['Royal', "Chef's", 'Golden', 'Smoked', 'Heritage', 'Garden', 'Fire-Kissed', 'Velvet', 'Festival', 'Artisan'],
    imageUrl: IMG.wings,
    artworkKey: 'grill',
    basePrice: 190,
    prepMinutes: 10,
  },
  'Desserts & Drinks': {
    restaurantId: 'rest-thirdwave',
    bases: ['Chocolate Lava Sundae', 'Mango Saffron Shake', 'Rose Pistachio Cooler', 'Salted Caramel Coffee', 'Berry Cheesecake'],
    prefixes: ['Royal', "Chef's", 'Golden', 'Smoked', 'Heritage', 'Garden', 'Fire-Kissed', 'Velvet', 'Festival', 'Artisan'],
    imageUrl: IMG.shake,
    artworkKey: 'drink',
    basePrice: 180,
    prepMinutes: 6,
  },
  'Biryani & Bowls': {
    restaurantId: 'rest-deccan',
    bases: ['Chicken Dum Biryani', 'Paneer Tikka Biryani', 'Hyderabadi Vegetable Biryani', 'Kebab Rice Bowl', 'Saffron Mushroom Bowl'],
    prefixes: ['Royal', "Chef's", 'Golden', 'Smoked', 'Heritage', 'Garden', 'Fire-Kissed', 'Velvet', 'Festival', 'Artisan'],
    imageUrl: IMG.biryani,
    artworkKey: 'biryani',
    basePrice: 310,
    prepMinutes: 18,
  },
  'Burgers & Pizza': {
    restaurantId: 'rest-napoli',
    bases: ['Smash Cheese Burger', 'Peri Peri Vegetable Burger', 'Truffle Mushroom Pizza', 'Margherita Fire Pizza', 'BBQ Paneer Pizza'],
    prefixes: ['Royal', "Chef's", 'Golden', 'Smoked', 'Heritage', 'Garden', 'Fire-Kissed', 'Velvet', 'Festival', 'Artisan'],
    imageUrl: IMG.pizza,
    artworkKey: 'pizza',
    basePrice: 300,
    prepMinutes: 15,
  },
  'World Cuisine': {
    restaurantId: 'rest-kuroda',
    bases: ['Korean Bibimbap', 'Thai Green Curry', 'Japanese Katsu', 'Mexican Burrito', 'Mediterranean Falafel'],
    prefixes: ['Royal', "Chef's", 'Golden', 'Smoked', 'Heritage', 'Garden', 'Fire-Kissed', 'Velvet', 'Festival', 'Artisan'],
    imageUrl: IMG.ramen,
    artworkKey: 'ramen',
    basePrice: 340,
    prepMinutes: 19,
  },
  'Ice Cream & Cookies': {
    restaurantId: 'rest-corner',
    bases: ['Belgian Cookie Sundae', 'Pistachio Gelato', 'Matcha Soft Serve', 'Chocolate Chunk Cookie', 'Rose Kulfi'],
    prefixes: ['Royal', "Chef's", 'Golden', 'Smoked', 'Heritage', 'Garden', 'Fire-Kissed', 'Velvet', 'Festival', 'Artisan'],
    imageUrl: IMG.sundae,
    artworkKey: 'dessert',
    basePrice: 210,
    prepMinutes: 6,
    vegOnly: true,
  },
  'World Desserts': {
    restaurantId: 'rest-thirdwave',
    bases: ['Belgian Chocolate Tart', 'New York Cheesecake', 'French Creme Brulee', 'Japanese Mochi Cake', 'Italian Tiramisu'],
    prefixes: ['Royal', "Chef's", 'Golden', 'Smoked', 'Heritage', 'Garden', 'Fire-Kissed', 'Velvet', 'Festival', 'Artisan'],
    imageUrl: IMG.tiramisu,
    artworkKey: 'dessert',
    basePrice: 230,
    prepMinutes: 7,
    vegOnly: true,
  },
};

function createExpandedMenuItems(existingItems: MenuItem[]): MenuItem[] {
  const generated: MenuItem[] = [];
  const usedNames = new Set(existingItems.map((item) => item.name.toLowerCase()));

  Object.entries(CATEGORY_RECIPES).forEach(([category, recipe], categoryIndex) => {
    const existingCount = existingItems.filter(
      (item) => item.category === category
    ).length;
    const needed = Math.max(0, 50 - existingCount);
    let added = 0;
    let combinationIndex = 0;

    while (added < needed && combinationIndex < 50) {
      const prefix = recipe.prefixes[combinationIndex % recipe.prefixes.length];
      const base = recipe.bases[Math.floor(combinationIndex / recipe.prefixes.length)];
      let name = `${prefix} ${base}`;
      let edition = 2;

      while (usedNames.has(name.toLowerCase())) {
        name = `${prefix} ${base} Edition ${edition}`;
        edition += 1;
      }

      usedNames.add(name.toLowerCase());
      const isVeg =
        recipe.vegOnly ||
        (!/(Chicken|Prawn|Fish|Lamb|Beef|Kebab|Meat)/i.test(base) &&
          combinationIndex % 4 !== 0);

      generated.push({
        id: `expanded-${categoryIndex}-${combinationIndex + 1}`,
        restaurantId: recipe.restaurantId,
        name,
        description: `${prefix} ${base.toLowerCase()} prepared with fresh ingredients, balanced spices, and a signature finish.`,
        category,
        price: recipe.basePrice + (combinationIndex % 7) * 35,
        isVeg,
        isAvailable: true,
        isPopular: combinationIndex % 11 === 0,
        imageUrl: recipe.imageUrl,
        artworkKey: recipe.artworkKey,
        prepMinutes: recipe.prepMinutes + (combinationIndex % 5),
      });

      added += 1;
      combinationIndex += 1;
    }
  });

  return generated;
}

function createUniqueItemImages(items: MenuItem[]): MenuItem[] {
  return items.map((item, index) => {
    return {
      ...item,
      imageUrl: `generated-food/item-${String(index + 1).padStart(3, '0')}.jpg`,
    };
  });
}

const STATIC_MENU_ITEMS: MenuItem[] = [
  // The Rameshwaram Cafe
  {
    id: 'item-masala-dosa',
    restaurantId: 'rest-dakshin',
    name: 'Ghee Roast Masala Dosa',
    description:
      'Crisp golden dosa roasted in pure clarified butter with spiced potato palya, coconut chutney, and sambar.',
    category: 'Mains',
    price: 135,
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    imageUrl: IMG.dosa,
    artworkKey: 'dosa',
    prepMinutes: 12,
  },
  {
    id: 'item-podi-idli',
    restaurantId: 'rest-dakshin',
    name: 'Ghee Podi Idli (2 pcs)',
    description:
      'Steamed pillowy idlis generously coated in spicy roasted lentil podi and warm cultured ghee.',
    category: 'Sides & Snacks',
    price: 110,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.dosa,
    artworkKey: 'dosa',
    prepMinutes: 10,
  },
  {
    id: 'item-filter-coffee',
    restaurantId: 'rest-dakshin',
    name: 'Madras Brass Filter Coffee',
    description:
      'Single-estate peaberry decoction frothed with farm milk and packed in an insulated thermal flask.',
    category: 'Desserts & Drinks',
    price: 65,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.drinks,
    artworkKey: 'drink',
    prepMinutes: 5,
  },
  {
    id: 'item-mysore-bonda',
    restaurantId: 'rest-dakshin',
    name: 'Open Butter Masala & Vada Combo',
    description:
      'Signature open dosa topped with red garlic chutney, butter, and one crisp medu vada.',
    category: 'Sides & Snacks',
    price: 155,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.dosa,
    artworkKey: 'dosa',
    prepMinutes: 12,
  },
  {
    id: 'item-kesari-halwa',
    restaurantId: 'rest-dakshin',
    name: 'Pineapple Saffron Kesari Bath',
    description:
      'Warm roasted rava pudding infused with saffron strands, ripe pineapple, and ghee-toasted cashews.',
    category: 'Desserts & Drinks',
    price: 85,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.gulab,
    artworkKey: 'dessert',
    prepMinutes: 5,
  },

  // Meghana Foods
  {
    id: 'item-dum-biryani',
    restaurantId: 'rest-deccan',
    name: 'Meghana Special Chicken Biryani',
    description:
      'Signature boneless chicken tossed in coastal spice masala over fragrant saffron basmati with raita.',
    category: 'Biryani & Bowls',
    price: 340,
    isVeg: false,
    isAvailable: true,
    isPopular: true,
    imageUrl: IMG.biryani,
    artworkKey: 'biryani',
    prepMinutes: 20,
  },
  {
    id: 'item-paneer-biryani',
    restaurantId: 'rest-deccan',
    name: 'Special Paneer Biryani',
    description:
      'Soft malai paneer cubes sautéed in fiery spiced paste layered with aromatic basmati rice.',
    category: 'Biryani & Bowls',
    price: 295,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.biryani,
    artworkKey: 'biryani',
    prepMinutes: 18,
  },
  {
    id: 'item-tikka-platter',
    restaurantId: 'rest-deccan',
    name: 'Andhra Chilli Chicken (Boneless)',
    description:
      'Fiery green-chili and curry-leaf tossed chicken bites served with mint chutney.',
    category: 'Mains',
    price: 310,
    isVeg: false,
    isAvailable: true,
    imageUrl: IMG.kebab,
    artworkKey: 'grill',
    prepMinutes: 16,
  },
  {
    id: 'item-mutton-haleem',
    restaurantId: 'rest-deccan',
    name: 'Hyderabadi Mutton Dum Biryani',
    description:
      'Slow-cooked tender mutton pieces sealed with caramelized onions, mint, and long-grain basmati.',
    category: 'Biryani & Bowls',
    price: 395,
    isVeg: false,
    isAvailable: true,
    imageUrl: IMG.biryani,
    artworkKey: 'biryani',
    prepMinutes: 22,
  },
  {
    id: 'item-mirchi-bajji',
    restaurantId: 'rest-deccan',
    name: 'Gobi Manchurian Dry',
    description:
      'Crisp cauliflower florets glazed in soy-garlic-chili reduction with spring onions.',
    category: 'Sides & Snacks',
    price: 215,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.wings,
    artworkKey: 'grill',
    prepMinutes: 12,
  },
  {
    id: 'item-double-ka-meetha',
    restaurantId: 'rest-deccan',
    name: 'Saffron Gulab Jamun (3 pcs)',
    description:
      'Warm melt-in-mouth khoya dumplings soaked in rose-cardamom saffron syrup with pistachios.',
    category: 'Desserts & Drinks',
    price: 115,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.gulab,
    artworkKey: 'dessert',
    prepMinutes: 5,
  },

  // The Pizza Bakery
  {
    id: 'item-margherita',
    restaurantId: 'rest-napoli',
    name: 'Classic Neapolitan Margherita',
    description:
      '48-hour sourdough crust topped with San Marzano tomato sauce, fresh buffalo mozzarella, and basil.',
    category: 'Burgers & Pizza',
    price: 445,
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    imageUrl: IMG.pizza,
    artworkKey: 'pizza',
    prepMinutes: 18,
  },
  {
    id: 'item-truffle-bianca',
    restaurantId: 'rest-napoli',
    name: 'Wild Mushroom & Truffle Oil Pizza',
    description:
      'Roasted cremini mushrooms, whipped ricotta, thyme, parmesan, and aromatic white truffle oil.',
    category: 'Burgers & Pizza',
    price: 525,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.pizza,
    artworkKey: 'pizza',
    prepMinutes: 20,
  },
  {
    id: 'item-pepperoni-honey',
    restaurantId: 'rest-napoli',
    name: 'Smoked Pepperoni & Hot Honey Pie',
    description:
      'Crisp cupped pepperoni, fior di latte mozzarella, chili flakes, and wildflower hot honey drizzle.',
    category: 'Burgers & Pizza',
    price: 565,
    isVeg: false,
    isAvailable: true,
    imageUrl: IMG.pizza,
    artworkKey: 'pizza',
    prepMinutes: 20,
  },
  {
    id: 'item-garlic-knots',
    restaurantId: 'rest-napoli',
    name: 'Stuffed Cheese Garlic Bread',
    description:
      'Pull-apart sourdough stuffed with melted mozzarella and roasted garlic herb butter.',
    category: 'Sides & Snacks',
    price: 265,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.spread,
    artworkKey: 'pizza',
    prepMinutes: 12,
  },
  {
    id: 'item-burrata-salad',
    restaurantId: 'rest-napoli',
    name: 'Creamy Burrata & Pesto Salad',
    description:
      'Fresh artisanal burrata over heirloom cherry tomatoes, arugula, and basil pine-nut pesto.',
    category: 'Sides & Snacks',
    price: 385,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.mezze,
    artworkKey: 'salad',
    prepMinutes: 10,
  },
  {
    id: 'item-tiramisu',
    restaurantId: 'rest-napoli',
    name: 'Classic Espresso Tiramisu',
    description:
      'Espresso-soaked savoiardi layered with mascarpone cream and Valrhona dark cocoa dusting.',
    category: 'Desserts & Drinks',
    price: 275,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.tiramisu,
    artworkKey: 'dessert',
    prepMinutes: 5,
  },

  // Truffles
  {
    id: 'item-smash-burger',
    restaurantId: 'rest-foundry',
    name: 'All-American Cheese Burger',
    description:
      'Juicy double-cheese smash burger with house burger sauce, pickles, and salted fries.',
    category: 'Burgers & Pizza',
    price: 295,
    isVeg: false,
    isAvailable: true,
    isPopular: true,
    imageUrl: IMG.burger,
    artworkKey: 'burger',
    prepMinutes: 15,
  },
  {
    id: 'item-portobello-burger',
    restaurantId: 'rest-foundry',
    name: 'Crispy Paneer & Herb Burger',
    description:
      'Golden-fried spiced paneer steak with cheddar slice, crisp lettuce, and smoky chipotle mayo.',
    category: 'Burgers & Pizza',
    price: 245,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.burger,
    artworkKey: 'burger',
    prepMinutes: 15,
  },
  {
    id: 'item-nashville-chicken',
    restaurantId: 'rest-foundry',
    name: 'Peri-Peri Crispy Chicken Burger',
    description:
      'Crunchy buttermilk-fried chicken fillet glazed in peri-peri spice with coleslaw on toasted brioche.',
    category: 'Burgers & Pizza',
    price: 275,
    isVeg: false,
    isAvailable: true,
    imageUrl: IMG.burger,
    artworkKey: 'burger',
    prepMinutes: 16,
  },
  {
    id: 'item-rosemary-fries',
    restaurantId: 'rest-foundry',
    name: 'Loaded Cheese & Rosemary Fries',
    description:
      'Crisp golden skin-on fries topped with warm cheddar cheese sauce, rosemary, and herb ranch.',
    category: 'Sides & Snacks',
    price: 165,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.wings,
    artworkKey: 'burger',
    prepMinutes: 10,
  },
  {
    id: 'item-onion-rings',
    restaurantId: 'rest-foundry',
    name: 'Crunchy Crumb Onion Rings',
    description:
      'Thick-cut onion rings fried golden crisp and served with garlic herb dip.',
    category: 'Sides & Snacks',
    price: 145,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.wings,
    artworkKey: 'burger',
    prepMinutes: 10,
  },
  {
    id: 'item-caramel-shake',
    restaurantId: 'rest-foundry',
    name: 'Ferrero Rocher Cold Coffee Shake',
    description:
      'Thick chocolate hazelnut cold brew shake blended with roasted espresso and cream foam.',
    category: 'Desserts & Drinks',
    price: 195,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.shake,
    artworkKey: 'drink',
    prepMinutes: 5,
  },

  // Naru Noodle Bar
  {
    id: 'item-tonkotsu-ramen',
    restaurantId: 'rest-kuroda',
    name: 'Signature Tonkotsu Ramen',
    description:
      'Rich 18-hour pork bone broth with seared chashu, jammy ajitama egg, bamboo shoots, nori, and scallions.',
    category: 'Biryani & Bowls',
    price: 540,
    isVeg: false,
    isAvailable: true,
    isPopular: true,
    imageUrl: IMG.ramen,
    artworkKey: 'ramen',
    prepMinutes: 18,
  },
  {
    id: 'item-miso-ramen',
    restaurantId: 'rest-kuroda',
    name: 'Spicy Miso Shiitake Ramen',
    description:
      'Umami red miso kombu dashi with crispy tofu, charred sweet corn, chili oil, and wild shiitake.',
    category: 'Biryani & Bowls',
    price: 460,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.ramen,
    artworkKey: 'ramen',
    prepMinutes: 16,
  },
  {
    id: 'item-gyoza',
    restaurantId: 'rest-kuroda',
    name: 'Pan-Seared Chicken Gyoza (6 pcs)',
    description:
      'Crisp-bottomed dumplings stuffed with ginger, garlic chives, and chicken with soy chili dip.',
    category: 'Sides & Snacks',
    price: 280,
    isVeg: false,
    isAvailable: true,
    imageUrl: IMG.spread,
    artworkKey: 'ramen',
    prepMinutes: 12,
  },
  {
    id: 'item-karaage-bites',
    restaurantId: 'rest-kuroda',
    name: 'Crispy Chicken Karaage',
    description:
      'Soy-ginger marinated chicken bites fried extra crisp with yuzu kosho mayo.',
    category: 'Sides & Snacks',
    price: 310,
    isVeg: false,
    isAvailable: true,
    imageUrl: IMG.wings,
    artworkKey: 'grill',
    prepMinutes: 12,
  },
  {
    id: 'item-yuzu-cheesecake',
    restaurantId: 'rest-kuroda',
    name: 'Burnt Basque Cheesecake',
    description:
      'Creamy caramelized Basque cheesecake baked golden with a molten vanilla custard center.',
    category: 'Desserts & Drinks',
    price: 260,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.tiramisu,
    artworkKey: 'dessert',
    prepMinutes: 5,
  },
  {
    id: 'item-yuzu-matcha-tonic',
    restaurantId: 'rest-kuroda',
    name: 'Iced Caramel Espresso Tonic',
    description:
      'Double espresso layered over chilled salted caramel cream and sparkling tonic.',
    category: 'Desserts & Drinks',
    price: 210,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.shake,
    artworkKey: 'drink',
    prepMinutes: 4,
  },

  // Empire Restaurant
  {
    id: 'item-butter-chicken',
    restaurantId: 'rest-saffron',
    name: 'Empire Ghee Rice & Butter Chicken',
    description:
      'Fragrant jeera ghee rice paired with rich tomato-butter chicken and blistered garlic naan.',
    category: 'Mains',
    price: 330,
    isVeg: false,
    isAvailable: true,
    isPopular: true,
    imageUrl: IMG.curry,
    artworkKey: 'biryani',
    prepMinutes: 18,
  },
  {
    id: 'item-dal-makhani',
    restaurantId: 'rest-saffron',
    name: '24-Hour Dal Makhani & Garlic Naan',
    description:
      'Slow-simmered black lentils finished with white butter and cream, served with crisp garlic naan & jeera rice.',
    category: 'Mains',
    price: 255,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.thali,
    artworkKey: 'biryani',
    prepMinutes: 15,
  },
  {
    id: 'item-paneer-makhani',
    restaurantId: 'rest-saffron',
    name: 'Paneer Makhani & Jeera Rice Thali',
    description:
      'Soft cottage cheese simmered in velvety tomato-cashew gravy served with dal, garlic naan, and rice.',
    category: 'Mains',
    price: 285,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.thali,
    artworkKey: 'grill',
    prepMinutes: 16,
  },
  {
    id: 'item-chettinad-bowl',
    restaurantId: 'rest-saffron',
    name: 'Smoky Chicken Tikka Kebab Platter',
    description:
      'Char-grilled spiced chicken skewers garnished with crispy curry leaves, pickled onions, and mint chutney.',
    category: 'Sides & Snacks',
    price: 290,
    isVeg: false,
    isAvailable: true,
    imageUrl: IMG.kebab,
    artworkKey: 'grill',
    prepMinutes: 15,
  },
  {
    id: 'item-mango-lassi',
    restaurantId: 'rest-saffron',
    name: 'Sweet Saffron Mango Lassi',
    description:
      'Thick churned curd blended with ripe Alphonso mango pulp, saffron, and crushed pistachios.',
    category: 'Desserts & Drinks',
    price: 120,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.drinks,
    artworkKey: 'drink',
    prepMinutes: 4,
  },

  // Vidyarthi Bhavan
  {
    id: 'item-vb-benne-dosa',
    restaurantId: 'rest-mtr',
    name: 'Heritage Butter Masala Dosa',
    description:
      'Thick-rimmed crisp golden dosa fried in white farm butter with mild potato sagu and chutney.',
    category: 'Mains',
    price: 110,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.dosa,
    artworkKey: 'dosa',
    prepMinutes: 12,
  },
  {
    id: 'item-vb-chow-chow',
    restaurantId: 'rest-mtr',
    name: 'Chow Chow Bath (Khara + Kesari)',
    description:
      'Traditional morning duo of spicy vegetable upma and sweet saffron kesari bath.',
    category: 'Mains',
    price: 105,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.dosa,
    artworkKey: 'dosa',
    prepMinutes: 10,
  },
  {
    id: 'item-vb-uddina-vada',
    restaurantId: 'rest-mtr',
    name: 'Crisp Uddina Vada Plate (2 pcs)',
    description:
      'Golden black-gram lentil doughnuts crisp outside and fluffy inside with fresh coconut chutney.',
    category: 'Sides & Snacks',
    price: 85,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.dosa,
    artworkKey: 'dosa',
    prepMinutes: 8,
  },
  {
    id: 'item-vb-coffee',
    restaurantId: 'rest-mtr',
    name: 'Classic Brass Filter Kaapi',
    description:
      'Hot frothy South Indian filter coffee brewed fresh with dark roast chicory blend.',
    category: 'Desserts & Drinks',
    price: 55,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.drinks,
    artworkKey: 'drink',
    prepMinutes: 4,
  },

  // Corner House Ice Creams
  {
    id: 'item-ch-dbc',
    restaurantId: 'rest-corner',
    name: 'Death By Chocolate (DBC)',
    description:
      'Moist dark chocolate cake, vanilla bean ice cream, hot chocolate fudge, roasted nuts & cherry.',
    category: 'Desserts & Drinks',
    price: 235,
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    imageUrl: IMG.sundae,
    artworkKey: 'dessert',
    prepMinutes: 6,
  },
  {
    id: 'item-ch-hcf',
    restaurantId: 'rest-corner',
    name: 'Hot Chocolate Fudge Sundae',
    description:
      'Double scoop vanilla bean ice cream drenched in warm dark chocolate fudge and roasted hazelnuts.',
    category: 'Desserts & Drinks',
    price: 195,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.sundae,
    artworkKey: 'dessert',
    prepMinutes: 5,
  },
  {
    id: 'item-ch-lychee',
    restaurantId: 'rest-corner',
    name: 'Tiramisu & Basque Cheesecake Duo',
    description:
      'Artisan espresso mascarpone tiramisu paired with a rich slice of caramelized Basque cheesecake.',
    category: 'Desserts & Drinks',
    price: 265,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.tiramisu,
    artworkKey: 'dessert',
    prepMinutes: 5,
  },
  {
    id: 'item-ch-brownie',
    restaurantId: 'rest-corner',
    name: 'Walnut Brownie & Molten Fudge',
    description:
      'Warm walnut chocolate brownie served with cinnamon churros and molten dark chocolate sauce.',
    category: 'Desserts & Drinks',
    price: 210,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.churros,
    artworkKey: 'dessert',
    prepMinutes: 6,
  },

  // Byblos Mezze & Grill
  {
    id: 'item-shawarma-bowl',
    restaurantId: 'rest-olive',
    name: 'Charred Chicken Shawarma Bowl',
    description:
      'Sumac-spiced grilled chicken over saffron rice with pickled turnips, salad, and whipped toum.',
    category: 'Biryani & Bowls',
    price: 320,
    isVeg: false,
    isAvailable: true,
    imageUrl: IMG.kebab,
    artworkKey: 'grill',
    prepMinutes: 16,
  },
  {
    id: 'item-falafel-plate',
    restaurantId: 'rest-olive',
    name: 'Crispy Herb Falafel & Hummus',
    description:
      'Six herbaceous chickpea fritters over silky tahini hummus with warm pita wedges and arugula salad.',
    category: 'Mains',
    price: 265,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.mezze,
    artworkKey: 'salad',
    prepMinutes: 14,
  },
  {
    id: 'item-halloumi-flatbread',
    restaurantId: 'rest-olive',
    name: "Grilled Halloumi & Za'atar Flatbread",
    description:
      "Hand-stretched flatbread brushed with wild za'atar olive oil, seared halloumi, and pomegranate.",
    category: 'Sides & Snacks',
    price: 285,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.pizza,
    artworkKey: 'pizza',
    prepMinutes: 14,
  },
  {
    id: 'item-mezze-platter',
    restaurantId: 'rest-olive',
    name: 'Grand Mediterranean Mezze Platter',
    description:
      'Whipped tahini hummus, crispy falafel, marinated olives, feta, arugula salad, and warm pita.',
    category: 'Mains',
    price: 360,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.mezze,
    artworkKey: 'salad',
    prepMinutes: 12,
  },
  {
    id: 'item-baklava',
    restaurantId: 'rest-olive',
    name: 'Saffron Pistachio Dessert Bowl',
    description:
      'Warm honey-cardamom pastry bites garnished with slivered pistachios and fragrant rose petals.',
    category: 'Desserts & Drinks',
    price: 190,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.gulab,
    artworkKey: 'dessert',
    prepMinutes: 5,
  },
  {
    id: 'item-blood-orange',
    restaurantId: 'rest-olive',
    name: 'Chilled Mango Saffron Cooler',
    description:
      'Ripe Alphonso mango puree whipped with saffron, yogurt, and roasted pistachios.',
    category: 'Desserts & Drinks',
    price: 130,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.drinks,
    artworkKey: 'drink',
    prepMinutes: 4,
  },

  // Chinita Real Mexican
  {
    id: 'item-birria-tacos',
    restaurantId: 'rest-taco',
    name: 'Slow-Braised Chicken Tinga Tacos (3 pcs)',
    description:
      'Chipotle-braised pulled chicken in handmade corn tortillas with salsa verde, crema, and cilantro.',
    category: 'Mains',
    price: 340,
    isVeg: false,
    isAvailable: true,
    imageUrl: IMG.tacos,
    artworkKey: 'grill',
    prepMinutes: 15,
  },
  {
    id: 'item-avocado-tacos',
    restaurantId: 'rest-taco',
    name: 'Crispy Avocado Baja Tacos (3 pcs)',
    description:
      'Tempura-fried avocado slices with pickled cabbage, lime crema, and charred tomatillo salsa.',
    category: 'Mains',
    price: 310,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.tacos,
    artworkKey: 'salad',
    prepMinutes: 14,
  },
  {
    id: 'item-street-corn',
    restaurantId: 'rest-taco',
    name: 'Charred Chipotle Elote & Nachos',
    description:
      'Stone-ground corn tortilla chips with roasted corn salsa, guacamole, pico de gallo, and queso.',
    category: 'Sides & Snacks',
    price: 245,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.tacos,
    artworkKey: 'salad',
    prepMinutes: 10,
  },
  {
    id: 'item-churros',
    restaurantId: 'rest-taco',
    name: 'Cinnamon Churros & Chocolate Dip',
    description:
      'Warm crispy churros dusted with cinnamon sugar and served with molten dark chocolate ganache.',
    category: 'Desserts & Drinks',
    price: 185,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.churros,
    artworkKey: 'dessert',
    prepMinutes: 8,
  },

  // MTR 1924
  {
    id: 'item-mtr-rava-idli',
    restaurantId: 'rest-mtr1924',
    name: 'MTR Original Rava Idli & Aloo Sagu',
    description:
      'Steamed semolina idli studded with roasted cashews, curry leaves, and mustard, served with potato sagu.',
    category: 'Mains',
    price: 115,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.dosa,
    artworkKey: 'dosa',
    prepMinutes: 10,
  },
  {
    id: 'item-mtr-bisibele',
    restaurantId: 'rest-mtr1924',
    name: 'Ghee Bisibele Bath & Khara Boondi',
    description:
      'Traditional spiced lentil-rice hotpot finished with pure ghee and crunchy spiced boondi.',
    category: 'Biryani & Bowls',
    price: 130,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.biryani,
    artworkKey: 'biryani',
    prepMinutes: 12,
  },
  {
    id: 'item-mtr-dosa',
    restaurantId: 'rest-mtr1924',
    name: 'MTR Heritage Special Masala Dosa',
    description:
      'Crisp brown-edged dosa smeared with red chutney and butter, served with classic coconut chutney.',
    category: 'Mains',
    price: 140,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.dosa,
    artworkKey: 'dosa',
    prepMinutes: 12,
  },
  {
    id: 'item-mtr-halwa',
    restaurantId: 'rest-mtr1924',
    name: 'Warm Saffron Gulab Jamun Bowl',
    description:
      'Melt-in-mouth caramelized milk dumplings steeped in saffron cardamom syrup and pistachios.',
    category: 'Desserts & Drinks',
    price: 120,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.gulab,
    artworkKey: 'dessert',
    prepMinutes: 5,
  },

  // Toit Bistro Kitchen
  {
    id: 'item-toit-pizza',
    restaurantId: 'rest-toit',
    name: 'Wood-Fired Pepperoni & Jalapeno Pizza',
    description:
      'Thin-crust wood-fired pie loaded with spicy pepperoni, pickled jalapenos, and aged mozzarella.',
    category: 'Burgers & Pizza',
    price: 545,
    isVeg: false,
    isAvailable: true,
    imageUrl: IMG.pizza,
    artworkKey: 'pizza',
    prepMinutes: 18,
  },
  {
    id: 'item-toit-wings',
    restaurantId: 'rest-toit',
    name: 'Glazed Crispy BBQ Wings & Cheese Fries',
    description:
      'Eight crisp double-fried wings tossed in smoky BBQ chili glaze with rosemary cheese fries and herb ranch.',
    category: 'Sides & Snacks',
    price: 340,
    isVeg: false,
    isAvailable: true,
    imageUrl: IMG.wings,
    artworkKey: 'grill',
    prepMinutes: 15,
  },
  {
    id: 'item-toit-mac',
    restaurantId: 'rest-toit',
    name: 'Truffle Four-Cheese Baked Mac',
    description:
      'Macaroni folded into cheddar, gruyere, parmesan, and cream sauce baked under a herb crumb crust.',
    category: 'Mains',
    price: 390,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.spread,
    artworkKey: 'pizza',
    prepMinutes: 16,
  },
  {
    id: 'item-toit-brownie',
    restaurantId: 'rest-toit',
    name: 'Dark Chocolate Walnut Brownie & Churros',
    description:
      'Rich fudgy Belgian chocolate walnut brownie paired with crisp churros and warm chocolate sauce.',
    category: 'Desserts & Drinks',
    price: 240,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.churros,
    artworkKey: 'dessert',
    prepMinutes: 6,
  },

  // Karavalli Coastal Kitchen
  {
    id: 'item-karavalli-ghee-roast',
    restaurantId: 'rest-karavalli',
    name: 'Coastal Chicken Ghee Roast & Naan',
    description:
      'Byadagi chili and roasted-spice chicken cooked in pure ghee, paired with warm garlic naan.',
    category: 'Mains',
    price: 420,
    isVeg: false,
    isAvailable: true,
    imageUrl: IMG.curry,
    artworkKey: 'grill',
    prepMinutes: 20,
  },
  {
    id: 'item-karavalli-kori-rotti',
    restaurantId: 'rest-karavalli',
    name: 'Kori Rotti & Coastal Coconut Curry',
    description:
      'Crisp sun-dried rice wafers served alongside fragrant coastal chicken coconut curry.',
    category: 'Mains',
    price: 395,
    isVeg: false,
    isAvailable: true,
    imageUrl: IMG.curry,
    artworkKey: 'biryani',
    prepMinutes: 18,
  },
  {
    id: 'item-karavalli-paneer',
    restaurantId: 'rest-karavalli',
    name: 'Coastal Paneer & Dal Thali',
    description:
      'Soft malai paneer curry paired with slow-cooked black dal, garlic naan, and saffron jeera rice.',
    category: 'Mains',
    price: 330,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.thali,
    artworkKey: 'grill',
    prepMinutes: 16,
  },
  {
    id: 'item-karavalli-payasam',
    restaurantId: 'rest-karavalli',
    name: 'Chilled Mango Saffron Lassi',
    description:
      'Creamy whipped yogurt blended with sweet Alphonso mango, saffron, and toasted pistachios.',
    category: 'Desserts & Drinks',
    price: 175,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.drinks,
    artworkKey: 'drink',
    prepMinutes: 5,
  },

  // Third Wave Coffee Roasters
  {
    id: 'item-tw-cold-brew',
    restaurantId: 'rest-thirdwave',
    name: 'Sea Salt Caramel Cold Brew',
    description:
      '18-hour steeped Arabica cold brew topped with velvety salted caramel cream foam and cocoa.',
    category: 'Desserts & Drinks',
    price: 210,
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    imageUrl: IMG.shake,
    artworkKey: 'drink',
    prepMinutes: 4,
  },
  {
    id: 'item-tw-vietnamese',
    restaurantId: 'rest-thirdwave',
    name: 'Classic Iced Chocolate Mocha Shake',
    description:
      'Double espresso shaken over ice with Belgian dark chocolate, whipped cream, and roasted beans.',
    category: 'Desserts & Drinks',
    price: 225,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.shake,
    artworkKey: 'drink',
    prepMinutes: 4,
  },
  {
    id: 'item-tw-avocado-toast',
    restaurantId: 'rest-thirdwave',
    name: 'Mediterranean Mezze & Salad Bowl',
    description:
      'Crisp herb falafel, tahini hummus, arugula cherry tomato salad, olives, and warm flatbread.',
    category: 'Sides & Snacks',
    price: 285,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.mezze,
    artworkKey: 'salad',
    prepMinutes: 10,
  },
  {
    id: 'item-tw-croissant',
    restaurantId: 'rest-thirdwave',
    name: 'Basque Cheesecake & Espresso Tiramisu',
    description:
      'Creamy caramelized Basque cheesecake slice paired with classic mascarpone espresso tiramisu.',
    category: 'Desserts & Drinks',
    price: 245,
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    imageUrl: IMG.tiramisu,
    artworkKey: 'dessert',
    prepMinutes: 5,
  },
  {
    id: 'item-truffles-milkshake',
    restaurantId: 'rest-foundry',
    name: 'Belgian Chocolate Espresso Shake',
    description:
      'Double espresso and dark Belgian chocolate blended thick with vanilla bean ice cream and whipped cream.',
    category: 'Desserts & Drinks',
    price: 215,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.shake,
    artworkKey: 'drink',
    prepMinutes: 5,
  },
  {
    id: 'item-pizza-churros-box',
    restaurantId: 'rest-napoli',
    name: 'Cinnamon Churros & Fudge Brownie Box',
    description:
      'Crisp cinnamon-sugar churros and warm walnut fudge brownie served with dipping chocolate.',
    category: 'Desserts & Drinks',
    price: 230,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.churros,
    artworkKey: 'dessert',
    prepMinutes: 7,
  },
  {
    id: 'item-corner-fudge-cake',
    restaurantId: 'rest-corner',
    name: 'Triple Chocolate Fudge Sundae Cup',
    description:
      'Layers of chocolate truffle sponge, hot chocolate fudge, roasted cashews, and vanilla scoop.',
    category: 'Desserts & Drinks',
    price: 225,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.sundae,
    artworkKey: 'dessert',
    prepMinutes: 5,
  },
  {
    id: 'item-mtr-mango-lassi',
    restaurantId: 'rest-mtr1924',
    name: 'Saffron Mango Lassi & Filter Coffee',
    description:
      'Chilled creamy Alphonso mango lassi paired with freshly brewed frothy brass filter coffee.',
    category: 'Desserts & Drinks',
    price: 165,
    isVeg: true,
    isAvailable: true,
    imageUrl: IMG.drinks,
    artworkKey: 'drink',
    prepMinutes: 4,
  },

  // International food collection - 60 dishes across Asia, Europe, America and Africa
  { id: 'world-001', restaurantId: 'rest-kuroda', name: 'Korean Bibimbap', description: 'Korean warm rice bowl with sesame vegetables, mushrooms, egg and gochujang.', category: 'World Cuisine', price: 390, isVeg: true, isAvailable: true, isPopular: true, imageUrl: IMG.ramen, artworkKey: 'ramen', prepMinutes: 18 },
  { id: 'world-002', restaurantId: 'rest-kuroda', name: 'Japanese Katsu Curry', description: 'Crisp Japanese cutlet with golden curry, steamed rice and crunchy cabbage.', category: 'World Cuisine', price: 450, isVeg: false, isAvailable: true, imageUrl: IMG.ramen, artworkKey: 'ramen', prepMinutes: 20 },
  { id: 'world-003', restaurantId: 'rest-kuroda', name: 'Thai Green Curry', description: 'Creamy Thai coconut curry with basil, baby corn, beans and jasmine rice.', category: 'World Cuisine', price: 410, isVeg: true, isAvailable: true, imageUrl: IMG.ramen, artworkKey: 'ramen', prepMinutes: 18 },
  { id: 'world-004', restaurantId: 'rest-kuroda', name: 'Thai Pad Thai', description: 'Wok-tossed rice noodles with tamarind, peanuts, bean sprouts and lime.', category: 'World Cuisine', price: 360, isVeg: true, isAvailable: true, imageUrl: IMG.ramen, artworkKey: 'ramen', prepMinutes: 16 },
  { id: 'world-005', restaurantId: 'rest-kuroda', name: 'Chinese Kung Pao Chicken', description: 'Sichuan-style chicken with peanuts, dried chilli, peppers and spring onion.', category: 'World Cuisine', price: 420, isVeg: false, isAvailable: true, imageUrl: IMG.wings, artworkKey: 'grill', prepMinutes: 18 },
  { id: 'world-006', restaurantId: 'rest-kuroda', name: 'Vietnamese Pho', description: 'Vietnamese aromatic broth with rice noodles, herbs, sprouts and lime.', category: 'World Cuisine', price: 380, isVeg: true, isAvailable: true, imageUrl: IMG.ramen, artworkKey: 'ramen', prepMinutes: 20 },
  { id: 'world-007', restaurantId: 'rest-kuroda', name: 'Singapore Hokkien Mee', description: 'Singapore-style noodles with prawns, egg, vegetables and smoky seafood stock.', category: 'World Cuisine', price: 430, isVeg: false, isAvailable: true, imageUrl: IMG.ramen, artworkKey: 'ramen', prepMinutes: 18 },
  { id: 'world-008', restaurantId: 'rest-kuroda', name: 'Malaysian Laksa', description: 'Spicy coconut laksa with noodles, tofu, herbs and fragrant curry broth.', category: 'World Cuisine', price: 390, isVeg: true, isAvailable: true, imageUrl: IMG.ramen, artworkKey: 'ramen', prepMinutes: 18 },
  { id: 'world-009', restaurantId: 'rest-kuroda', name: 'Indonesian Nasi Goreng', description: 'Indonesian sweet-spicy fried rice with egg, vegetables and prawn crackers.', category: 'World Cuisine', price: 350, isVeg: false, isAvailable: true, imageUrl: IMG.biryani, artworkKey: 'biryani', prepMinutes: 16 },
  { id: 'world-010', restaurantId: 'rest-kuroda', name: 'Philippine Chicken Adobo', description: 'Filipino braised chicken in soy-vinegar garlic glaze with steamed rice.', category: 'World Cuisine', price: 400, isVeg: false, isAvailable: true, imageUrl: IMG.curry, artworkKey: 'grill', prepMinutes: 22 },

  { id: 'world-011', restaurantId: 'rest-napoli', name: 'Italian Lasagna', description: 'Baked Italian lasagna with tomato ragù, béchamel and parmesan.', category: 'World Cuisine', price: 490, isVeg: true, isAvailable: true, isPopular: true, imageUrl: IMG.pizza, artworkKey: 'pizza', prepMinutes: 24 },
  { id: 'world-012', restaurantId: 'rest-napoli', name: 'Italian Carbonara', description: 'Classic Roman pasta with pecorino, egg, pepper and crispy pancetta.', category: 'World Cuisine', price: 480, isVeg: false, isAvailable: true, imageUrl: IMG.pizza, artworkKey: 'pizza', prepMinutes: 18 },
  { id: 'world-013', restaurantId: 'rest-napoli', name: 'French Ratatouille', description: 'Provençal vegetables slow-cooked with tomato, herbs and olive oil.', category: 'World Cuisine', price: 420, isVeg: true, isAvailable: true, imageUrl: IMG.mezze, artworkKey: 'salad', prepMinutes: 22 },
  { id: 'world-014', restaurantId: 'rest-napoli', name: 'French Croque Monsieur', description: 'French toasted sandwich with ham, gruyère and creamy béchamel.', category: 'World Cuisine', price: 390, isVeg: false, isAvailable: true, imageUrl: IMG.burger, artworkKey: 'burger', prepMinutes: 14 },
  { id: 'world-015', restaurantId: 'rest-napoli', name: 'Spanish Paella', description: 'Saffron Valencia rice with vegetables, prawns, mussels and lemon.', category: 'World Cuisine', price: 620, isVeg: false, isAvailable: true, imageUrl: IMG.spread, artworkKey: 'grill', prepMinutes: 28 },
  { id: 'world-016', restaurantId: 'rest-napoli', name: 'Greek Spanakopita', description: 'Flaky Greek filo pastry filled with spinach, feta and herbs.', category: 'World Cuisine', price: 340, isVeg: true, isAvailable: true, imageUrl: IMG.mezze, artworkKey: 'salad', prepMinutes: 16 },
  { id: 'world-017', restaurantId: 'rest-napoli', name: 'Turkish Pide', description: 'Boat-shaped Turkish flatbread with spiced lamb, peppers and cheese.', category: 'World Cuisine', price: 440, isVeg: false, isAvailable: true, imageUrl: IMG.kebab, artworkKey: 'grill', prepMinutes: 20 },
  { id: 'world-018', restaurantId: 'rest-napoli', name: 'Portuguese Chicken Piri Piri', description: 'Char-grilled Portuguese chicken with piri-piri sauce and roasted vegetables.', category: 'World Cuisine', price: 520, isVeg: false, isAvailable: true, imageUrl: IMG.kebab, artworkKey: 'grill', prepMinutes: 24 },
  { id: 'world-019', restaurantId: 'rest-napoli', name: 'Swiss Mushroom Fondue', description: 'Velvety Swiss cheese fondue with mushrooms and toasted bread bites.', category: 'World Cuisine', price: 560, isVeg: true, isAvailable: true, imageUrl: IMG.mezze, artworkKey: 'salad', prepMinutes: 18 },
  { id: 'world-020', restaurantId: 'rest-napoli', name: 'German Potato Schnitzel', description: 'Crisp German-style potato schnitzel with mustard slaw and herb sauce.', category: 'World Cuisine', price: 410, isVeg: true, isAvailable: true, imageUrl: IMG.burger, artworkKey: 'burger', prepMinutes: 17 },

  { id: 'world-021', restaurantId: 'rest-olive', name: 'Lebanese Falafel', description: 'Lebanese chickpea falafel with hummus, pickles and warm pita.', category: 'World Cuisine', price: 330, isVeg: true, isAvailable: true, isPopular: true, imageUrl: IMG.mezze, artworkKey: 'salad', prepMinutes: 14 },
  { id: 'world-022', restaurantId: 'rest-olive', name: 'Egyptian Koshari', description: 'Egyptian rice, lentils and pasta topped with tomato sauce and crispy onions.', category: 'World Cuisine', price: 310, isVeg: true, isAvailable: true, imageUrl: IMG.biryani, artworkKey: 'biryani', prepMinutes: 16 },
  { id: 'world-023', restaurantId: 'rest-olive', name: 'Moroccan Tagine', description: 'Slow-cooked Moroccan vegetables and olives in aromatic saffron sauce.', category: 'World Cuisine', price: 460, isVeg: true, isAvailable: true, imageUrl: IMG.mezze, artworkKey: 'grill', prepMinutes: 26 },
  { id: 'world-024', restaurantId: 'rest-olive', name: 'Nigerian Jollof Rice', description: 'West African tomato-pepper rice with grilled vegetables and plantain.', category: 'World Cuisine', price: 380, isVeg: true, isAvailable: true, imageUrl: IMG.biryani, artworkKey: 'biryani', prepMinutes: 20 },
  { id: 'world-025', restaurantId: 'rest-olive', name: 'South African Bunny Chow', description: 'Durban-style hollow bread filled with aromatic vegetable curry.', category: 'World Cuisine', price: 360, isVeg: true, isAvailable: true, imageUrl: IMG.curry, artworkKey: 'grill', prepMinutes: 18 },
  { id: 'world-026', restaurantId: 'rest-olive', name: 'Ethiopian Doro Wat', description: 'Spiced Ethiopian chicken stew with injera-style flatbread and lentils.', category: 'World Cuisine', price: 490, isVeg: false, isAvailable: true, imageUrl: IMG.curry, artworkKey: 'grill', prepMinutes: 28 },
  { id: 'world-027', restaurantId: 'rest-olive', name: 'Kenyan Nyama Choma', description: 'Kenyan charcoal-grilled chicken with kachumbari and roasted corn.', category: 'World Cuisine', price: 470, isVeg: false, isAvailable: true, imageUrl: IMG.kebab, artworkKey: 'grill', prepMinutes: 24 },
  { id: 'world-028', restaurantId: 'rest-olive', name: 'Ghanaian Red Red', description: 'Ghanaian black-eyed beans and tomato stew with fried plantains.', category: 'World Cuisine', price: 320, isVeg: true, isAvailable: true, imageUrl: IMG.thali, artworkKey: 'salad', prepMinutes: 18 },
  { id: 'world-029', restaurantId: 'rest-olive', name: 'Algerian Couscous', description: 'Steamed couscous with chickpeas, root vegetables and harissa broth.', category: 'World Cuisine', price: 400, isVeg: true, isAvailable: true, imageUrl: IMG.thali, artworkKey: 'salad', prepMinutes: 22 },
  { id: 'world-030', restaurantId: 'rest-olive', name: 'Iraqi Masgouf', description: 'Iraqi-style grilled fish platter with sumac onions and flatbread.', category: 'World Cuisine', price: 540, isVeg: false, isAvailable: true, imageUrl: IMG.kebab, artworkKey: 'grill', prepMinutes: 26 },

  { id: 'world-031', restaurantId: 'rest-taco', name: 'Mexican Baja Tacos', description: 'Mexican crispy fish tacos with cabbage, lime crema and pico de gallo.', category: 'World Cuisine', price: 390, isVeg: false, isAvailable: true, isPopular: true, imageUrl: IMG.tacos, artworkKey: 'grill', prepMinutes: 16 },
  { id: 'world-032', restaurantId: 'rest-taco', name: 'Mexican Burrito Bowl', description: 'Mexican rice bowl with beans, fajita vegetables, salsa and guacamole.', category: 'World Cuisine', price: 380, isVeg: true, isAvailable: true, imageUrl: IMG.tacos, artworkKey: 'grill', prepMinutes: 15 },
  { id: 'world-033', restaurantId: 'rest-taco', name: 'Brazilian Feijoada', description: 'Brazilian black bean stew with rice, greens and smoky plant-based sausage.', category: 'World Cuisine', price: 420, isVeg: true, isAvailable: true, imageUrl: IMG.biryani, artworkKey: 'biryani', prepMinutes: 24 },
  { id: 'world-034', restaurantId: 'rest-taco', name: 'Peruvian Ceviche', description: 'Peruvian citrus-marinated vegetables with corn, sweet potato and herbs.', category: 'World Cuisine', price: 410, isVeg: true, isAvailable: true, imageUrl: IMG.mezze, artworkKey: 'salad', prepMinutes: 12 },
  { id: 'world-035', restaurantId: 'rest-taco', name: 'Argentine Empanadas', description: 'Argentine baked pastries filled with spiced vegetables and corn.', category: 'World Cuisine', price: 300, isVeg: true, isAvailable: true, imageUrl: IMG.tacos, artworkKey: 'grill', prepMinutes: 16 },
  { id: 'world-036', restaurantId: 'rest-taco', name: 'Jamaican Jerk Chicken', description: 'Jamaican jerk-spiced grilled chicken with rice and plantain.', category: 'World Cuisine', price: 460, isVeg: false, isAvailable: true, imageUrl: IMG.kebab, artworkKey: 'grill', prepMinutes: 22 },
  { id: 'world-037', restaurantId: 'rest-taco', name: 'Cuban Black Bean Bowl', description: 'Cuban-style black beans, rice, peppers, avocado and coriander lime salsa.', category: 'World Cuisine', price: 350, isVeg: true, isAvailable: true, imageUrl: IMG.thali, artworkKey: 'salad', prepMinutes: 15 },
  { id: 'world-038', restaurantId: 'rest-taco', name: 'Chilean Pastel de Choclo', description: 'Chilean corn pie with vegetables, olives and sweet basil topping.', category: 'World Cuisine', price: 390, isVeg: true, isAvailable: true, imageUrl: IMG.thali, artworkKey: 'grill', prepMinutes: 20 },
  { id: 'world-039', restaurantId: 'rest-taco', name: 'Canadian Poutine', description: 'Canadian fries with cheese curds and rich mushroom gravy.', category: 'World Cuisine', price: 330, isVeg: true, isAvailable: true, imageUrl: IMG.wings, artworkKey: 'grill', prepMinutes: 12 },
  { id: 'world-040', restaurantId: 'rest-taco', name: 'American Southern Waffles', description: 'American waffles with maple syrup, whipped butter and berry compote.', category: 'World Cuisine', price: 350, isVeg: true, isAvailable: true, imageUrl: IMG.churros, artworkKey: 'dessert', prepMinutes: 12 },

  { id: 'world-041', restaurantId: 'rest-corner', name: 'Italian Gelato Trio', description: 'Italian pistachio, vanilla bean and dark chocolate gelato trio.', category: 'Ice Cream & Cookies', price: 280, isVeg: true, isAvailable: true, isPopular: true, imageUrl: IMG.sundae, artworkKey: 'dessert', prepMinutes: 5 },
  { id: 'world-042', restaurantId: 'rest-corner', name: 'Belgian Cookie Sundae', description: 'Belgian chocolate cookies, vanilla ice cream and fudge sauce sundae.', category: 'Ice Cream & Cookies', price: 260, isVeg: true, isAvailable: true, imageUrl: IMG.sundae, artworkKey: 'dessert', prepMinutes: 6 },
  { id: 'world-043', restaurantId: 'rest-corner', name: 'American Double Cookie Shake', description: 'Creamy vanilla shake blended with chocolate sandwich cookies and cream.', category: 'Ice Cream & Cookies', price: 250, isVeg: true, isAvailable: true, imageUrl: IMG.shake, artworkKey: 'drink', prepMinutes: 5 },
  { id: 'world-044', restaurantId: 'rest-corner', name: 'French Macaron Ice Cream', description: 'French vanilla macarons served with raspberry sorbet and cream.', category: 'Ice Cream & Cookies', price: 310, isVeg: true, isAvailable: true, imageUrl: IMG.tiramisu, artworkKey: 'dessert', prepMinutes: 7 },
  { id: 'world-045', restaurantId: 'rest-corner', name: 'Japanese Matcha Soft Serve', description: 'Japanese matcha soft serve with mochi bites and white chocolate curls.', category: 'Ice Cream & Cookies', price: 290, isVeg: true, isAvailable: true, imageUrl: IMG.shake, artworkKey: 'drink', prepMinutes: 5 },
  { id: 'world-046', restaurantId: 'rest-corner', name: 'Indian Kulfi Falooda', description: 'Indian saffron-pistachio kulfi with vermicelli, rose syrup and basil seeds.', category: 'Ice Cream & Cookies', price: 220, isVeg: true, isAvailable: true, imageUrl: IMG.gulab, artworkKey: 'dessert', prepMinutes: 6 },
  { id: 'world-047', restaurantId: 'rest-corner', name: 'Turkish Maraş Ice Cream', description: 'Traditional Turkish stretchy ice cream with pistachio and honey.', category: 'Ice Cream & Cookies', price: 270, isVeg: true, isAvailable: true, imageUrl: IMG.sundae, artworkKey: 'dessert', prepMinutes: 5 },
  { id: 'world-048', restaurantId: 'rest-corner', name: 'Australian Cookie Skillet', description: 'Warm Australian-style chocolate chunk cookie with vanilla ice cream.', category: 'Ice Cream & Cookies', price: 300, isVeg: true, isAvailable: true, imageUrl: IMG.churros, artworkKey: 'dessert', prepMinutes: 8 },
  { id: 'world-049', restaurantId: 'rest-corner', name: 'British Sticky Toffee Ice Cream', description: 'Sticky toffee pudding served warm with vanilla ice cream and caramel.', category: 'Ice Cream & Cookies', price: 290, isVeg: true, isAvailable: true, imageUrl: IMG.tiramisu, artworkKey: 'dessert', prepMinutes: 7 },
  { id: 'world-050', restaurantId: 'rest-corner', name: 'Thai Mango Sticky Ice Cream', description: 'Thai mango sticky rice flavour ice cream with coconut crumble.', category: 'Ice Cream & Cookies', price: 250, isVeg: true, isAvailable: true, imageUrl: IMG.sundae, artworkKey: 'dessert', prepMinutes: 5 },

  { id: 'world-051', restaurantId: 'rest-thirdwave', name: 'Dutch Stroopwafel Latte', description: 'Dutch stroopwafel latte with caramel cookie foam and cinnamon dust.', category: 'World Desserts', price: 260, isVeg: true, isAvailable: true, imageUrl: IMG.shake, artworkKey: 'drink', prepMinutes: 6 },
  { id: 'world-052', restaurantId: 'rest-thirdwave', name: 'New York Cheesecake', description: 'Classic New York baked cheesecake with berry compote and cookie crumb.', category: 'World Desserts', price: 320, isVeg: true, isAvailable: true, imageUrl: IMG.tiramisu, artworkKey: 'dessert', prepMinutes: 7 },
  { id: 'world-053', restaurantId: 'rest-thirdwave', name: 'Australian Lamington', description: 'Australian sponge squares dipped in chocolate and rolled in coconut.', category: 'World Desserts', price: 180, isVeg: true, isAvailable: true, imageUrl: IMG.churros, artworkKey: 'dessert', prepMinutes: 5 },
  { id: 'world-054', restaurantId: 'rest-thirdwave', name: 'Swedish Cinnamon Kanelbullar', description: 'Swedish cardamom cinnamon buns with pearl sugar and vanilla glaze.', category: 'World Desserts', price: 220, isVeg: true, isAvailable: true, imageUrl: IMG.churros, artworkKey: 'dessert', prepMinutes: 8 },
  { id: 'world-055', restaurantId: 'rest-thirdwave', name: 'Middle Eastern Baklava', description: 'Honey-soaked Middle Eastern filo pastry with pistachio and walnut.', category: 'World Desserts', price: 240, isVeg: true, isAvailable: true, imageUrl: IMG.gulab, artworkKey: 'dessert', prepMinutes: 6 },
  { id: 'world-056', restaurantId: 'rest-thirdwave', name: 'Greek Yogurt Honey Bowl', description: 'Greek yogurt, wild honey, walnuts, dates and dried fruit bowl.', category: 'World Desserts', price: 230, isVeg: true, isAvailable: true, imageUrl: IMG.mezze, artworkKey: 'dessert', prepMinutes: 5 },
  { id: 'world-057', restaurantId: 'rest-thirdwave', name: 'Singapore Pandan Cake', description: 'Light Singapore pandan sponge with coconut cream and toasted coconut.', category: 'World Desserts', price: 210, isVeg: true, isAvailable: true, imageUrl: IMG.tiramisu, artworkKey: 'dessert', prepMinutes: 6 },
  { id: 'world-058', restaurantId: 'rest-thirdwave', name: 'Mexican Tres Leches', description: 'Mexican sponge cake soaked in three milks with cinnamon cream.', category: 'World Desserts', price: 260, isVeg: true, isAvailable: true, imageUrl: IMG.sundae, artworkKey: 'dessert', prepMinutes: 7 },
  { id: 'world-059', restaurantId: 'rest-thirdwave', name: 'American Red Velvet Cookie', description: 'Soft red velvet cookie with vanilla cream and white chocolate chips.', category: 'Ice Cream & Cookies', price: 190, isVeg: true, isAvailable: true, imageUrl: IMG.churros, artworkKey: 'dessert', prepMinutes: 5 },
  { id: 'world-060', restaurantId: 'rest-thirdwave', name: 'South African Malva Pudding', description: 'Warm South African sponge pudding with caramel sauce and vanilla cream.', category: 'World Desserts', price: 280, isVeg: true, isAvailable: true, imageUrl: IMG.gulab, artworkKey: 'dessert', prepMinutes: 8 },
];

export const SEED_MENU_ITEMS: MenuItem[] = createUniqueItemImages([
  ...STATIC_MENU_ITEMS,
  ...createExpandedMenuItems(STATIC_MENU_ITEMS),
]);

const nowIso = new Date().toISOString();

const SEED_ORDERS: Order[] = [
  {
    id: 'ord-seed-1042',
    orderCode: 'FD-1042',
    userId: null,
    customerName: 'Aarav Mehta',
    items: [
      {
        menuItemId: 'item-dum-biryani',
        restaurantId: 'rest-deccan',
        restaurantName: 'Meghana Foods',
        name: 'Meghana Special Chicken Biryani',
        price: 340,
        quantity: 2,
        isVeg: false,
      },
      {
        menuItemId: 'item-filter-coffee',
        restaurantId: 'rest-dakshin',
        restaurantName: 'The Rameshwaram Cafe',
        name: 'Madras Brass Filter Coffee',
        price: 65,
        quantity: 1,
        isVeg: true,
      },
    ],
    address: {
      fullName: 'Aarav Mehta',
      phone: '+91 98450 12345',
      street: '420 Parkview Avenue',
      apartment: 'Apt 4B, Downtown Central',
      city: 'Metro City',
      postalCode: '560038',
      instructions: 'Leave at security gate if no answer.',
    },
    paymentMethod: 'UPI',
    paymentDetail: 'aarav@okicici',
    promoCode: '',
    subtotal: 745,
    discount: 0,
    deliveryFee: 0,
    tax: 37.25,
    total: 782.25,
    status: 'Preparing',
    etaMinutes: 22,
    courierName: 'Rohan Kulkarni',
    courierPhone: '+91 99001 44210',
    createdAt: nowIso,
    updatedAt: nowIso,
    timeline: [
      {
        status: 'Confirmed',
        timestamp: nowIso,
        note: 'Order received by Meghana Foods kitchen.',
      },
      {
        status: 'Preparing',
        timestamp: nowIso,
        note: 'Chefs are freshly packing your biryani.',
      },
    ],
  },
];

function ensureDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial: DatabaseSchema = {
      seedVersion: CURRENT_SEED_VERSION,
      restaurants: SEED_RESTAURANTS,
      menuItems: SEED_MENU_ITEMS,
      users: [],
      orders: SEED_ORDERS,
      adminPasscodeHash: null,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  const parsed = JSON.parse(raw) as DatabaseSchema;

  if ((parsed.seedVersion ?? 0) < CURRENT_SEED_VERSION) {
    parsed.seedVersion = CURRENT_SEED_VERSION;
    parsed.restaurants = SEED_RESTAURANTS;

    const customItems = parsed.menuItems.filter(
      (m) => !SEED_MENU_ITEMS.some((sm) => sm.id === m.id)
    );
    parsed.menuItems = [...SEED_MENU_ITEMS, ...customItems];

    const nonSeedOrders = parsed.orders.filter(
      (o) => o.id !== 'ord-seed-1042'
    );
    parsed.orders = [...nonSeedOrders, ...SEED_ORDERS];
    fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), 'utf8');
  }
  return parsed;
}

let db: DatabaseSchema = ensureDb();

function saveDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

export function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifySecret(secret: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(secret, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function getRestaurants(): Restaurant[] {
  return db.restaurants;
}

export function getMenuItems(): MenuItem[] {
  return db.menuItems;
}

export function findMenuItem(id: string): MenuItem | undefined {
  return db.menuItems.find((item) => item.id === id);
}

export function findRestaurant(id: string): Restaurant | undefined {
  return db.restaurants.find((rest) => rest.id === id);
}

export function addMenuItem(item: MenuItem): MenuItem {
  db.menuItems.unshift(item);
  saveDb();
  return item;
}

export function updateMenuItem(
  id: string,
  patch: Partial<MenuItem>
): MenuItem | null {
  const idx = db.menuItems.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  db.menuItems[idx] = { ...db.menuItems[idx], ...patch, id };
  saveDb();
  return db.menuItems[idx];
}

export function deleteMenuItem(id: string): boolean {
  const before = db.menuItems.length;
  db.menuItems = db.menuItems.filter((item) => item.id !== id);
  if (db.menuItems.length !== before) {
    saveDb();
    return true;
  }
  return false;
}

export function findUserByEmail(email: string): StoredUser | undefined {
  return db.users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  );
}

export function findUserById(id: string): StoredUser | undefined {
  return db.users.find((u) => u.id === id);
}

export function createUser(user: StoredUser): StoredUser {
  db.users.push(user);
  saveDb();
  return user;
}

export function updateUserAddress(
  userId: string,
  defaultAddress: string,
  phone?: string
) {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return;
  user.defaultAddress = defaultAddress;
  if (phone) user.phone = phone;
  saveDb();
}

export function getOrders(): Order[] {
  return db.orders;
}

function advanceLiveOrderProgress(order: Order): Order {
  if (
    order.id === 'ord-seed-1042' ||
    order.status === 'Delivered' ||
    order.status === 'Cancelled' ||
    order.status === 'Out for Delivery'
  ) {
    return order;
  }

  const elapsedSec = (Date.now() - new Date(order.createdAt).getTime()) / 1000;
  let changed = false;

  if (order.status === 'Confirmed' && elapsedSec >= 6) {
    const ts = new Date().toISOString();
    order.status = 'Preparing';
    order.etaMinutes = 20;
    order.updatedAt = ts;
    order.timeline.push({
      status: 'Preparing',
      timestamp: ts,
      note: 'Kitchen accepted your order and started cooking fresh.',
    });
    changed = true;
  }

  if (order.status === 'Preparing' && elapsedSec >= 16) {
    const ts = new Date().toISOString();
    order.status = 'Out for Delivery';
    order.etaMinutes = 9;
    order.updatedAt = ts;
    order.timeline.push({
      status: 'Out for Delivery',
      timestamp: ts,
      note: `${order.courierName} picked up your order and is on the way.`,
    });
    changed = true;
  }

  if (changed) {
    saveDb();
  }
  return order;
}

export function getOrdersForUser(userId: string): Order[] {
  return db.orders
    .filter((o) => o.userId === userId)
    .map((o) => advanceLiveOrderProgress(o));
}

export function findOrderByCode(orderCode: string): Order | undefined {
  const normalized = orderCode.trim().toUpperCase();
  const found = db.orders.find((o) => o.orderCode.toUpperCase() === normalized);
  return found ? advanceLiveOrderProgress(found) : undefined;
}

export function findOrderById(id: string): Order | undefined {
  return db.orders.find((o) => o.id === id);
}

export function createOrder(order: Order): Order {
  db.orders.unshift(order);
  saveDb();
  return order;
}

export function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  note: string
): Order | null {
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return null;
  const ts = new Date().toISOString();
  order.status = status;
  order.updatedAt = ts;
  if (status === 'Delivered') {
    order.etaMinutes = 0;
  } else if (status === 'Out for Delivery') {
    order.etaMinutes = 10;
  } else if (status === 'Preparing') {
    order.etaMinutes = 22;
  } else if (status === 'Cancelled') {
    order.etaMinutes = 0;
  }
  order.timeline.push({ status, timestamp: ts, note });
  saveDb();
  return order;
}

export function isAdminConfigured(): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  return Boolean(envPass || db.adminPasscodeHash);
}

export function setupInitialAdminPasscode(passcode: string): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass || db.adminPasscodeHash) {
    return false;
  }
  db.adminPasscodeHash = hashSecret(passcode);
  saveDb();
  return true;
}

export function verifyAdminPasscode(passcode: string): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(envPass);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  if (!db.adminPasscodeHash) return false;
  return verifySecret(passcode, db.adminPasscodeHash);
}

