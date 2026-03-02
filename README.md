# Online Grocery Ordering and Delivery System

A full-stack web application for online grocery shopping with delivery management.

## Features

- **User Authentication**: Secure registration and login system
- **Product Browsing**: Browse products by categories with search functionality
- **Shopping Cart**: Add, update, and remove items from cart
- **Checkout**: Complete order with delivery details and payment method
- **Order Tracking**: Track order status in real-time
- **Admin Dashboard**: Manage products, orders, and view analytics
- **Delivery Management**: Assign delivery personnel and update delivery status

## Tech Stack

- **Frontend**: React.js, CSS
- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)

## Project Structure

```
├── backend/
│   ├── config/
│   │   └── db.js          # Database configuration
│   ├── middleware/
│   │   └── auth.js       # Authentication middleware
│   ├── routes/
│   │   ├── admin.js       # Admin routes
│   │   ├── auth.js        # Authentication routes
│   │   ├── cart.js       # Cart routes
│   │   ├── orders.js     # Order routes
│   │   └── products.js   # Product routes
│   ├── server.js         # Main server file
│   ├── seed.js          # Database seeding
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── api.js        # API configuration
│   │   ├── App.js        # Main app component
│   │   ├── index.js      # Entry point
│   │   ├── components/   # React components
│   │   ├── context/      # React contexts
│   │   └── pages/        # Page components
│   └── package.json
│
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)

### Database Setup

1. Install MySQL if not already installed
2. Create a MySQL database named `grocery_db`
3. Update the database credentials in `backend/.env`

### Backend Setup

```
bash
cd backend
npm install
npm run seed    # Seed database with sample data
npm start       # Start the server on port 5000
```

### Frontend Setup

```
bash
cd frontend
npm install
npm start       # Start the React app on port 3000
```

## Default Accounts

After running the seed script, the following accounts are created:

- **Admin**: admin@grocery.com / admin123
- **Delivery**: delivery@grocery.com / delivery123

## API Endpoints

### Authentication

- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/profile` - Get user profile

### Products

- GET `/api/products` - Get all products
- GET `/api/products/:id` - Get product by ID
- POST `/api/products` - Create product (admin)
- PUT `/api/products/:id` - Update product (admin)
- DELETE `/api/products/:id` - Delete product (admin)

### Cart

- GET `/api/cart` - Get user cart
- POST `/api/cart/add` - Add item to cart
- PUT `/api/cart/update/:id` - Update cart item
- DELETE `/api/cart/remove/:id` - Remove item from cart

### Orders

- POST `/api/orders` - Create new order
- GET `/api/orders` - Get user orders
- GET `/api/orders/:id` - Get order details
- PUT `/api/orders/:id/status` - Update order status
- PUT `/api/orders/:id/assign-delivery` - Assign delivery personnel

### Admin

- GET `/api/admin/dashboard` - Get dashboard stats
- GET `/api/admin/users` - Get all users
- GET `/api/admin/orders` - Get all orders
- GET `/api/admin/reports/sales` - Get sales report

## License

MIT
