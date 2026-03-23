# Database Structure Documentation

This application uses a **dual-database architecture** with both MongoDB and MySQL to leverage the strengths of each database system.

## 🗄️ Database Architecture

### MongoDB (NoSQL)
**Use Case**: User authentication and profile management

**Connection**: MongoDB Atlas
- Flexible schema for user profiles
- Fast reads for authentication
- Easy to scale horizontally

**Models**:
- **User** - User authentication and profile data

### MySQL (SQL)
**Use Case**: E-commerce data with relational integrity

**Connection**: Local MySQL or Remote MySQL Server
- Strong ACID compliance
- Complex relationships between entities
- Structured data with referential integrity

**Models**:
- **Product** - Product catalog
- **Order** - Customer orders with product relationships

---

## 📊 Database Schema

### MongoDB Schema

#### User Collection
```javascript
{
  _id: ObjectId,
  name: String (required, 2-50 chars),
  email: String (required, unique, indexed),
  password: String (hashed, select: false),
  role: String (enum: ['user', 'admin']),
  isActive: Boolean,
  avatar: String,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `email` (unique)
- `createdAt` (desc)

---

### MySQL Schema

#### Products Table
```sql
CREATE TABLE products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  sku VARCHAR(50) NOT NULL UNIQUE,
  category VARCHAR(50),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_sku (sku),
  INDEX idx_category (category),
  INDEX idx_is_active (is_active)
);
```

#### Orders Table
```sql
CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_number VARCHAR(50) NOT NULL UNIQUE,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
  customer_name VARCHAR(100) NOT NULL,
  customer_email VARCHAR(100) NOT NULL,
  shipping_address TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  INDEX idx_order_number (order_number),
  INDEX idx_product_id (product_id),
  INDEX idx_status (status),
  INDEX idx_customer_email (customer_email)
);
```

---

## 🔄 Database Relationships

### MySQL Relationships
- **Product** `1:N` **Order**
  - One product can have many orders
  - Each order belongs to one product
  - Foreign key: `orders.product_id` → `products.id`

---

## 🚀 API Endpoints by Database

### MongoDB Endpoints (Users)
```
POST   /api/v1/auth/register      - Register new user
POST   /api/v1/auth/login         - Login user
POST   /api/v1/auth/refresh-token - Refresh access token
POST   /api/v1/auth/logout        - Logout user
GET    /api/v1/auth/me            - Get current user
GET    /api/v1/users              - Get all users
GET    /api/v1/users/:id          - Get user by ID
PUT    /api/v1/users/:id          - Update user
DELETE /api/v1/users/:id          - Delete user (Admin)
```

### MySQL Endpoints (Products)
```
GET    /api/v1/products           - Get all products
GET    /api/v1/products/:id       - Get product by ID
POST   /api/v1/products           - Create product (Admin)
PUT    /api/v1/products/:id       - Update product (Admin)
DELETE /api/v1/products/:id       - Delete product (Admin)
```

---

## ⚙️ Configuration

### Environment Variables

#### MongoDB Configuration
```env
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/
MONGODB_NAME=dreamproject
```

#### MySQL Configuration
```env
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your-password
MYSQL_DATABASE=dreamproject
MYSQL_DIALECT=mysql
MYSQL_POOL_MAX=5
MYSQL_POOL_MIN=0
MYSQL_POOL_ACQUIRE=30000
MYSQL_POOL_IDLE=10000
```

---

## 🔧 Database Connection Files

### MongoDB Connection
- **File**: `src/config/database.js`
- **ORM**: Mongoose
- **Features**: Auto-reconnection, connection pooling, event handlers

### MySQL Connection
- **File**: `src/config/mysqlDatabase.js`
- **ORM**: Sequelize
- **Features**: Connection pooling, auto-sync in dev, graceful shutdown

---

## 📝 Best Practices

### When to use MongoDB:
- ✅ User profiles and authentication
- ✅ Flexible schema requirements
- ✅ Rapid development and iteration
- ✅ Document-based data
- ✅ Horizontal scaling needs

### When to use MySQL:
- ✅ E-commerce transactions
- ✅ Complex relationships
- ✅ ACID compliance required
- ✅ Reporting and analytics
- ✅ Structured data with strong constraints

---

## 🛠️ Database Management

### Sequelize Commands (MySQL)

**Sync database (Development)**:
```javascript
await sequelize.sync({ alter: false }); // Creates tables if not exist
```

**Force sync (WARNING: Drops tables)**:
```javascript
await sequelize.sync({ force: true }); // Drops and recreates
```

### Mongoose (MongoDB)

Models are automatically synced when documents are created.

---

## 🔒 Security Considerations

1. **Passwords**: Hashed using bcryptjs (12 rounds)
2. **Connection Strings**: Never commit to version control
3. **Database Users**: Use separate users with minimal privileges
4. **Indexes**: Properly indexed for performance
5. **Validation**: Both schema-level and application-level validation
6. **SQL Injection**: Protected by Sequelize parameterized queries
7. **NoSQL Injection**: Protected by Mongoose schema validation

---

## 📊 Performance Optimization

### MongoDB
- Indexes on frequently queried fields (email, createdAt)
- Lean queries for read-only operations
- Projection to limit returned fields

### MySQL
- Indexes on foreign keys and frequently filtered columns
- Connection pooling (5 max connections)
- Query optimization with proper joins

---

## 🧪 Testing Database Connections

Both databases are tested on server startup. Check logs:

```
✓ MongoDB Connected: cluster0.mongodb.net
✓ MySQL Connected: localhost:3306
```

If MySQL fails, the application continues with MongoDB only.

---

## 📚 Additional Resources

- [Mongoose Documentation](https://mongoosejs.com/)
- [Sequelize Documentation](https://sequelize.org/)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [MongoDB Documentation](https://www.mongodb.com/docs/)
