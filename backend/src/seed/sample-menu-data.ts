import type { MenuItemCreate } from "../models/menu.model.js";

export const sampleMenuItems: MenuItemCreate[] = [
  // Appetizers
  {
    name: "Bruschetta Classica",
    description: "Toasted sourdough topped with fresh tomatoes, basil, garlic, and extra virgin olive oil. A classic Italian starter.",
    price: 8.99,
    category: "appetizer",
    dietary_tags: ["vegetarian", "vegan"],
  },
  {
    name: "Crispy Calamari",
    description: "Lightly battered squid rings served with marinara sauce and lemon aioli. Golden and crunchy.",
    price: 11.99,
    category: "appetizer",
    dietary_tags: [],
  },
  {
    name: "Spinach & Artichoke Dip",
    description: "Creamy blend of spinach, artichoke hearts, and three cheeses. Served with warm pita chips.",
    price: 9.99,
    category: "appetizer",
    dietary_tags: ["vegetarian", "gluten-free"],
  },
  {
    name: "Thai Chicken Satay",
    description: "Grilled chicken skewers marinated in lemongrass and turmeric. Served with spicy peanut sauce.",
    price: 10.99,
    category: "appetizer",
    dietary_tags: ["gluten-free", "spicy"],
  },

  // Main Courses
  {
    name: "Margherita Pizza",
    description: "Hand-tossed pizza with San Marzano tomato sauce, fresh mozzarella, basil leaves, and olive oil. Wood-fired to perfection.",
    price: 14.99,
    category: "main",
    dietary_tags: ["vegetarian"],
  },
  {
    name: "BBQ Chicken Pizza",
    description: "Smoky BBQ sauce base with grilled chicken, red onions, cilantro, and smoked gouda cheese.",
    price: 16.99,
    category: "main",
    dietary_tags: [],
  },
  {
    name: "Spicy Pepperoni Pizza",
    description: "Classic tomato sauce with double pepperoni, jalapeños, and chili flakes. For heat lovers.",
    price: 15.99,
    category: "main",
    dietary_tags: ["spicy"],
  },
  {
    name: "Grilled Atlantic Salmon",
    description: "Fresh salmon fillet with lemon dill butter sauce, served with roasted asparagus and wild rice.",
    price: 22.99,
    category: "main",
    dietary_tags: ["gluten-free"],
  },
  {
    name: "Chicken Parmesan",
    description: "Breaded chicken breast with marinara sauce and melted mozzarella. Served over linguine pasta.",
    price: 17.99,
    category: "main",
    dietary_tags: [],
  },
  {
    name: "Pad Thai Noodles",
    description: "Stir-fried rice noodles with shrimp, tofu, bean sprouts, peanuts, and tamarind sauce. A Thai classic.",
    price: 15.99,
    category: "main",
    dietary_tags: ["spicy"],
  },
  {
    name: "Mushroom Risotto",
    description: "Creamy Arborio rice with wild mushrooms, truffle oil, parmesan, and fresh herbs. Rich and earthy.",
    price: 16.99,
    category: "main",
    dietary_tags: ["vegetarian", "gluten-free"],
  },
  {
    name: "Zucchini Noodle Primavera",
    description: "Spiralized zucchini with roasted seasonal vegetables, cherry tomatoes, and basil pesto. Light and fresh.",
    price: 14.99,
    category: "main",
    dietary_tags: ["vegetarian", "vegan", "gluten-free"],
  },
  {
    name: "Fiery Chicken Burrito Bowl",
    description: "Grilled spicy chicken with cilantro lime rice, black beans, corn salsa, guacamole, and habanero crema.",
    price: 13.99,
    category: "main",
    dietary_tags: ["spicy", "gluten-free"],
  },
  {
    name: "8oz Angus Beef Burger",
    description: "Premium Angus beef patty with cheddar, lettuce, tomato, pickles, and house sauce on a brioche bun. Served with fries.",
    price: 16.99,
    category: "main",
    dietary_tags: [],
  },

  // Desserts
  {
    name: "Tiramisu",
    description: "Classic Italian dessert with layers of espresso-soaked ladyfingers, mascarpone cream, and cocoa powder.",
    price: 8.99,
    category: "dessert",
    dietary_tags: ["vegetarian"],
  },
  {
    name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with a molten center, served with vanilla bean ice cream and fresh berries.",
    price: 9.99,
    category: "dessert",
    dietary_tags: ["vegetarian"],
  },
  {
    name: "Mango Coconut Panna Cotta",
    description: "Silky coconut panna cotta topped with fresh mango coulis and toasted coconut flakes.",
    price: 7.99,
    category: "dessert",
    dietary_tags: ["vegetarian", "gluten-free"],
  },
  {
    name: "New York Cheesecake",
    description: "Dense and creamy cheesecake with a graham cracker crust, topped with seasonal berry compote.",
    price: 8.99,
    category: "dessert",
    dietary_tags: ["vegetarian"],
  },

  // Beverages
  {
    name: "Fresh Squeezed Lemonade",
    description: "House-made lemonade with fresh lemons, a hint of mint, and just the right amount of sweetness.",
    price: 4.99,
    category: "beverage",
    dietary_tags: ["vegan", "gluten-free"],
  },
  {
    name: "Mango Lassi",
    description: "Traditional Indian yogurt smoothie blended with ripe Alphonso mangoes and cardamom.",
    price: 5.99,
    category: "beverage",
    dietary_tags: ["vegetarian", "gluten-free"],
  },
  {
    name: "Espresso",
    description: "Double shot of premium Italian espresso. Rich, bold, and aromatic.",
    price: 3.49,
    category: "beverage",
    dietary_tags: ["vegan", "gluten-free"],
  },
  {
    name: "Thai Iced Tea",
    description: "Sweetened black tea with star anise, topped with creamy coconut milk. Served chilled.",
    price: 4.49,
    category: "beverage",
    dietary_tags: ["vegetarian", "gluten-free"],
  },

  // Specials
  {
    name: "Chef's Truffle Pasta",
    description: "Fresh handmade tagliatelle with black truffle cream sauce, wild mushrooms, and shaved Parmigiano-Reggiano. Limited availability.",
    price: 24.99,
    category: "special",
    dietary_tags: ["vegetarian"],
  },
  {
    name: "Lobster Thermidor",
    description: "Whole lobster tail with brandy cream sauce, gruyère cheese, and herbs. Served with garlic butter mashed potatoes.",
    price: 34.99,
    category: "special",
    dietary_tags: ["gluten-free"],
  },
];
