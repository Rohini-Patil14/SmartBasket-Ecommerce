# 🛒 SmartBasket – Full Stack E-commerce Website

SmartBasket is a full-stack e-commerce web application developed using React.js, Django REST Framework, and PostgreSQL. It provides a user-friendly platform for browsing products, managing shopping carts, placing orders, and tracking purchases.

## 🚀 Technologies Used

### Frontend
- React.js
- HTML5
- CSS3
- JavaScript
- Tailwind CSS

### Backend
- Python
- Django
- Django REST Framework
- JWT Authentication

### Database
- PostgreSQL

### Tools
- Visual Studio Code
- Git
- GitHub
- Vite

## ✨ Features

### 👤 User Features
- User Registration and Login
- JWT Authentication
- Browse Products and Product Details
- Product Search and Filtering
- Add Products to Shopping Cart
- Update and Remove Cart Items
- Wishlist Management
- Checkout and Order Placement
- Order Tracking
- Product Reviews and Ratings
- Coupon and Discount System

### 🛠️ Admin Features
- Admin Dashboard
- Manage Products
- Manage Orders
- Manage Customers
- Sales Reports

## 📂 Project Structure

```text
ECOMMERCE-PROJECT/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── .gitignore
│
├── backend/
│   ├── manage.py
│   ├── main/
│   └── requirements.txt
│
├── Images/
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/SmartBasket-Ecommerce.git
cd SmartBasket-Ecommerce
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your PostgreSQL database and environment variables.

Run migrations:

```bash
python manage.py migrate
```

Start the Django server:

```bash
python manage.py runserver
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

## 🔐 Authentication and Security

- JWT-based user authentication.
- PostgreSQL database integration.


