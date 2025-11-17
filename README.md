# Store Rating Platform

A full-stack web application that allows users to submit ratings for stores registered on the platform. The application supports multiple user roles with different access levels and functionalities.

## 🚀 Features

### System Administrator
- ✅ Add new stores, normal users, and admin users
- ✅ Dashboard with statistics:
  - Total number of users
  - Total number of stores
  - Total number of submitted ratings
- ✅ View and manage stores with filtering and sorting
- ✅ View and manage users with filtering and sorting
- ✅ Filter listings by Name, Email, Address, and Role
- ✅ View detailed user information including ratings for store owners

### Normal User
- ✅ Sign up and log in to the platform
- ✅ Update password after logging in
- ✅ View list of all registered stores
- ✅ Search stores by Name and Address
- ✅ Submit ratings (1-5) for individual stores
- ✅ Modify submitted ratings
- ✅ View overall store ratings and personal submitted ratings

### Store Owner
- ✅ Log in to the platform
- ✅ Update password after logging in
- ✅ Dashboard showing:
  - List of users who rated their store
  - Average rating of their store

## 🛠️ Tech Stack

### Backend
- **Framework**: NestJS (Node.js)
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Authentication**: JWT (Passport.js)
- **Validation**: class-validator, class-transformer
- **Password Hashing**: bcrypt

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Library**: Chakra UI v2
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router DOM
- **Form Handling**: React Hook Form with Zod validation
- **HTTP Client**: Axios
- **Icons**: React Icons

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **PostgreSQL** (v12 or higher)
- **Git**

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/SnehaChauhan733/Rating-website.git
cd Rating-website
```

### 2. Backend Setup

```bash
cd backend
npm install
```

### 3. Database Setup

1. Create a PostgreSQL database:
```sql
CREATE DATABASE store_ratings;
```

2. Copy the environment example file:
```bash
cp env.example .env
```

3. Update `.env` file with your database credentials:
```env
PORT=3000
FRONTEND_URL=http://localhost:5173
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=store_ratings
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

### 4. Frontend Setup

```bash
cd ../frontend
npm install
```

5. Create `.env` file in frontend directory:
```env
VITE_API_URL=http://localhost:3000
```

## 🚀 Running the Application

### Start Backend Server

```bash
cd backend
npm run start:dev
```

The backend server will run on `http://localhost:3000`

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:5173`

### Production Build

**Backend:**
```bash
cd backend
npm run build
npm run start:prod
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

## 📁 Project Structure

```
Rating-website/
├── backend/
│   ├── src/
│   │   ├── admin/          # Admin module (dashboard, user/store management)
│   │   ├── auth/           # Authentication module (login, signup, JWT)
│   │   ├── common/         # Shared utilities (guards, decorators, constants)
│   │   ├── config/         # Configuration files (TypeORM, etc.)
│   │   ├── owner/          # Store owner module
│   │   ├── ratings/        # Rating entity and DTOs
│   │   ├── stores/         # Store module (CRUD operations)
│   │   ├── users/          # User module (user management)
│   │   ├── app.module.ts   # Root module
│   │   └── main.ts         # Application entry point
│   ├── test/               # E2E tests
│   ├── package.json
│   └── env.example         # Environment variables template
│
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   │   ├── feedback/   # Loading spinners, etc.
│   │   │   ├── layout/     # App layout, navigation
│   │   │   └── routing/    # Protected/public routes
│   │   ├── routes/         # Route configuration
│   │   ├── screens/        # Page components
│   │   │   ├── admin/      # Admin dashboard
│   │   │   ├── auth/       # Login, signup pages
│   │   │   ├── owner/      # Owner dashboard
│   │   │   ├── stores/     # Store listing page
│   │   │   └── misc/       # 404 page, etc.
│   │   ├── state/          # Context providers (Auth)
│   │   ├── types/          # TypeScript type definitions
│   │   ├── utils/          # Utility functions (API client, token storage)
│   │   └── main.tsx        # Application entry point
│   ├── package.json
│   └── vite.config.ts      # Vite configuration
│
└── README.md
```

## 🗄️ Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `name` (String, 20-60 characters)
- `email` (String, Unique)
- `password_hash` (String, Hashed with bcrypt)
- `address` (String, Max 400 characters)
- `role` (Enum: 'admin', 'normal', 'store_owner')
- `createdAt`, `updatedAt` (Timestamps)

### Stores Table
- `id` (UUID, Primary Key)
- `name` (String, 20-60 characters)
- `email` (String, Unique)
- `address` (String, Max 400 characters)
- `owner_id` (UUID, Foreign Key to Users, Nullable)
- `createdAt`, `updatedAt` (Timestamps)

### Ratings Table
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key to Users)
- `store_id` (UUID, Foreign Key to Stores)
- `score` (Integer, 1-5)
- `createdAt`, `updatedAt` (Timestamps)
- Unique constraint on `(user_id, store_id)`

## 🔐 Authentication & Authorization

- **JWT-based authentication** for all users
- **Role-based access control (RBAC)**:
  - `admin`: Full access to all features
  - `normal`: Can view stores and submit ratings
  - `store_owner`: Can view ratings for their store
- **Protected routes** on both frontend and backend
- **Password hashing** using bcrypt with salt rounds

## ✅ Form Validations

### Name
- Minimum: 20 characters
- Maximum: 60 characters

### Address
- Maximum: 400 characters

### Password
- Length: 8-16 characters
- Must contain at least one uppercase letter
- Must contain at least one special character

### Email
- Standard email validation format

## 📡 API Endpoints

### Authentication
- `POST /auth/signup` - User registration (normal users only)
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `PATCH /auth/password` - Update password (authenticated users)

### Stores (Normal Users)
- `GET /stores` - Get list of stores with search and pagination
- `POST /stores/:storeId/ratings` - Submit rating for a store
- `PATCH /stores/:storeId/ratings` - Update rating for a store

### Admin
- `GET /admin/dashboard` - Get dashboard metrics
- `GET /admin/users` - Get list of users with filters and sorting
- `GET /admin/users/:id` - Get user details
- `POST /admin/users` - Create new user
- `GET /admin/stores` - Get list of stores with filters and sorting
- `POST /admin/stores` - Create new store

### Owner
- `GET /owner/dashboard` - Get owner dashboard data (ratings for their store)

## 🎨 Features Implementation

### Sorting
All tables support sorting (ascending/descending) for key fields:
- Name
- Email
- Address
- Role (for users)
- Rating (for stores)

### Filtering
- Filter by Name, Email, Address
- Filter by Role (for users)
- Search functionality for stores

### Pagination
- All list endpoints support pagination
- Frontend displays pagination controls

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm run test          # Unit tests
npm run test:e2e      # E2E tests
npm run test:cov      # Coverage report
```

### Frontend
Currently, manual testing is recommended. The application includes:
- Form validation on client-side
- Error handling and user feedback
- Loading states for async operations

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Role-based access control
- Input validation on both client and server
- SQL injection prevention (TypeORM parameterized queries)
- CORS configuration
- Environment variables for sensitive data

## 📝 Environment Variables

### Backend (.env)
```env
PORT=3000
FRONTEND_URL=http://localhost:5173
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=store_ratings
JWT_SECRET=your_secret_key
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3000
```

## 🐛 Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Verify database credentials in `.env`
- Check if database exists: `CREATE DATABASE store_ratings;`

### Port Already in Use
- Backend: Change `PORT` in `.env`
- Frontend: Vite will automatically use next available port

### CORS Errors
- Ensure `FRONTEND_URL` in backend `.env` matches frontend URL
- Check browser console for specific CORS error messages

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the UNLICENSED License.

## 👤 Author

**Sneha Chauhan**

- GitHub: [@SnehaChauhan733](https://github.com/SnehaChauhan733)

## 🙏 Acknowledgments

- NestJS team for the excellent framework
- Chakra UI for the beautiful component library
- All open-source contributors whose packages made this project possible

---

**Note**: This is a full-stack intern coding challenge project. Make sure to update the JWT_SECRET and database credentials before deploying to production.

