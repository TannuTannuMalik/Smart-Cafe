// ─────────────────────────────────────────────────────────────────────────────
// FACTORY PATTERN
// Encapsulates the creation logic for different menu item types.
// The controller calls MenuItemFactory.create() without needing to know
// which class is being instantiated.
//
// Architectural attributes addressed:
//   - Modifiability: add new category = add one class + one case, no other changes
//   - Extensibility: each item type can have unique properties/behaviour
//   - Scalability:   creation logic is isolated and independently testable
// ─────────────────────────────────────────────────────────────────────────────

class CoffeeItem {
  constructor(name, description, price) {
    this.name        = name;
    this.description = description || 'Hot coffee beverage';
    this.price       = parseFloat(price);
    this.category    = 'coffee';
    this.available   = true;
    this.type        = 'HOT_BEVERAGE';
  }
}

class FoodItem {
  constructor(name, description, price) {
    this.name        = name;
    this.description = description || 'Food item';
    this.price       = parseFloat(price);
    this.category    = 'food';
    this.available   = true;
    this.type        = 'FOOD';
  }
}

class DrinkItem {
  constructor(name, description, price) {
    this.name        = name;
    this.description = description || 'Cold drink';
    this.price       = parseFloat(price);
    this.category    = 'drinks';
    this.available   = true;
    this.type        = 'COLD_BEVERAGE';
  }
}

class DessertItem {
  constructor(name, description, price) {
    this.name        = name;
    this.description = description || 'Dessert item';
    this.price       = parseFloat(price);
    this.category    = 'desserts';
    this.available   = true;
    this.type        = 'DESSERT';
  }
}

// ── The Factory ───────────────────────────────────────────────────────────────
class MenuItemFactory {
  static create(category, name, description, price) {
    if (!name || !price || !category) {
      throw new Error('Name, price and category are required to create a menu item.');
    }

    switch (category.toLowerCase()) {
      case 'coffee':
        return new CoffeeItem(name, description, price);
      case 'food':
        return new FoodItem(name, description, price);
      case 'drinks':
        return new DrinkItem(name, description, price);
      case 'desserts':
        return new DessertItem(name, description, price);
      default:
        throw new Error(`Unknown menu item category: "${category}". Valid: coffee, food, drinks, desserts`);
    }
  }
}

module.exports = MenuItemFactory;