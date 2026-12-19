# clicKart – Frontend

**clicKart** is a modern, responsive e-commerce web application built using React.js. It provides customers with a seamless online shopping experience and administrators with a dedicated dashboard to manage products, categories, orders, customers, and inventory.

The frontend communicates with a Spring Boot REST API backend and integrates Razorpay for online payment processing.

## Project Links

- **Live Application:** [clicKart](https://clickart-one.vercel.app/)
- **Frontend Repository:** [clicKart-frontend](https://github.com/Satyamverma2604/clicKart)
- **Backend Repository:** [clicKart-Backend](https://github.com/Satyamverma2604/clicKart-Backend)
- **Backend API:** [https://clickart-backend-lgyv.onrender.com](https://clickart-backend-lgyv.onrender.com)

## Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend library |
| JavaScript (ES6+) | Application logic |
| React Router DOM | Client-side routing |
| Context API | Global state management |
| Axios | REST API communication |
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| Vite | Development server and build tool |
| Razorpay | Online payment integration |

## Features

### Customer Features

- **User Authentication:** Registration, login, and JWT-based authentication.
- **Product Browsing:** Explore products and browse by category.
- **Product Search:** Search products by name, brand, and description.
- **Product Sorting:** Sort products by price and name.
- **Product Details:** View product descriptions, pricing, and availability.
- **Shopping Cart:** Add products, update quantities, and remove cart items.
- **Address Management:** Add, update, and manage delivery addresses.
- **Order Management:** Place orders, view order history, and cancel eligible orders.
- **Online Payments:** Integrated Razorpay checkout.
- **User Profile:** View and update account information.
- **Password Management:** Change account password.
- **Responsive Design:** Optimized experience across desktop, tablet, and mobile devices.
- **Theme Support:** Light and dark theme.

### Admin Features

- **Dashboard:** View store statistics and order summaries.
- **Product Management:** Create, update, delete, and manage product availability.
- **Category Management:** Manage product categories.
- **Order Management:** View orders and update order and payment statuses.
- **Inventory Management:** Monitor stock levels, low-stock products, and out-of-stock products.
- **Customer Management:** View customers and manage account status and roles.
- **Admin Settings:** Manage admin profile and application preferences.

## Project Architecture

The frontend follows a component-based architecture with reusable components, centralized API services, and Context API for shared application state.

```text
React Application
      |
      v
React Router DOM
      |
      v
Pages and Components
      |
      v
Context API
      |
      v
Axios API Services
      |
      | HTTP Requests / JSON
      v
Spring Boot REST API
      |
      v
Backend Business Logic
```

## Project Structure

```text
src/
│
├── admin/
│   ├── components/
│   └── pages/
│
├── api/
│   ├── axiosInstance.js
│   ├── productApi.js
│   ├── cartApi.js
│   ├── orderApi.js
│   ├── paymentApi.js
│   └── ...
│
├── assets/
│
├── components/
│   ├── common/
│   ├── product/
│   └── ...
│
├── context/
│   ├── AuthContext.jsx
│   ├── AuthProvider.jsx
│   └── ...
│
├── pages/
│
├── App.jsx
└── main.jsx
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js (LTS recommended).
- npm.
- Git.
- clicKart Spring Boot backend (optional for local frontend setup if using the deployed API).

### 1. Clone the Repository

```bash
git clone https://github.com/Satyamverma2604/clicKart-frontend.git
```

Navigate to the project directory:

```bash
cd clicKart-frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Backend Connection

The frontend communicates with the Spring Boot backend using Axios.

**Production Backend API:**

```text
https://clickart-backend-lgyv.onrender.com/api
```

**Local Backend API:**

```text
http://localhost:8080/api
```

Configure the appropriate API base URL in your Axios configuration (`src/api/axiosInstance.js`).

If you use environment variables for the API URL, configure the corresponding Vite variable in your environment file.

Example:

```env
VITE_API_BASE_URL=https://clickart-backend-lgyv.onrender.com/api
```

Make sure your Axios instance reads the same variable name.

### 4. Start the Development Server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

### 5. Build for Production

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Backend Integration

The frontend communicates with the Spring Boot backend through RESTful APIs.

Backend technologies include:

- Java
- Spring Boot
- Spring MVC
- Spring Security
- JWT Authentication
- Spring Data JPA
- Hibernate
- MySQL

The backend handles authentication, authorization, business logic, database operations, order processing, and payment verification.

**Backend Repository:** [clicKart-Backend](https://github.com/Satyamverma2604/clicKart-Backend)

**Production API:** [clicKart Backend](https://clickart-backend-lgyv.onrender.com)

## Payment Integration

clicKart integrates the Razorpay payment gateway for online payments.

The payment workflow includes:

1. Customer places an order.
2. Backend creates a Razorpay order.
3. Frontend opens the Razorpay checkout interface.
4. Customer completes the payment.
5. Frontend sends payment details to the backend.
6. Backend verifies the payment signature and updates payment and order status.

## Deployment

The frontend is deployed on **Vercel**.

- **Live Application:** [https://clic-kart-frontend.vercel.app/](https://clic-kart-frontend.vercel.app/)
- **Backend Hosting:** Render

## Future Enhancements

- AI-powered shopping assistant.
- Product recommendations.
- Wishlist functionality.
- Advanced product filtering.
- Enhanced admin analytics dashboard.

## Author

**Satyam Verma**

Computer Science Engineering Student | Full Stack Developer

- **GitHub:** [Satyamverma2604](https://github.com/Satyamverma2604)
- **Frontend Repository:** [clicKart-frontend](https://github.com/Satyamverma2604/clicKart-frontend)
- **Backend Repository:** [clicKart-Backend](https://github.com/Satyamverma2604/clicKart-Backend)
- **Live Project:** [clicKart](https://clic-kart-frontend.vercel.app/)

---

If you find this project interesting, consider giving the repository a star!
