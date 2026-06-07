require('dotenv').config();
const mongoose  = require('mongoose');
const bcrypt    = require('bcryptjs');
const MenuItem  = require('./models/MenuItem');
const User      = require('./models/User');

const menuItems = [
  { name: 'Flat White',   description: 'Smooth espresso with steamed milk',        price: 5.50, category: 'coffee',   available: true },
  { name: 'Latte',        description: 'Espresso with lots of steamed milk',        price: 5.00, category: 'coffee',   available: true },
  { name: 'Long Black',   description: 'Double espresso over hot water',            price: 4.50, category: 'coffee',   available: true },
  { name: 'Cappuccino',   description: 'Espresso with steamed milk and foam',       price: 5.00, category: 'coffee',   available: true },
  { name: 'Muffin',       description: 'Freshly baked blueberry muffin',            price: 4.00, category: 'food',     available: true },
  { name: 'Cheese Toast', description: 'Toasted sourdough with melted cheese',      price: 6.50, category: 'food',     available: true },
  { name: 'Banana Bread', description: 'Warm banana bread with butter',             price: 5.50, category: 'food',     available: true },
  { name: 'Orange Juice', description: 'Fresh squeezed orange juice',               price: 5.00, category: 'drinks',   available: true },
  { name: 'Green Tea',    description: 'Organic green tea',                         price: 3.50, category: 'drinks',   available: true },
  { name: 'Brownie',      description: 'Rich chocolate brownie',                    price: 4.50, category: 'desserts', available: true },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await MenuItem.deleteMany({});
  await MenuItem.insertMany(menuItems);
  console.log('Menu items seeded');

  await User.deleteMany({ email: 'staff@smartcafe.com' });
  await User.create({ name: 'Cafe Staff', email: 'staff@smartcafe.com', password: 'Staff@1234', role: 'staff' });
  console.log('Staff user seeded — email: staff@smartcafe.com | password: Staff@1234');

  await mongoose.disconnect();
  console.log('Seed complete');
};

seed().catch(console.error);
