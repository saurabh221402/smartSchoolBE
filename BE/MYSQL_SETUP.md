# MySQL Setup Guide

## Quick Setup

### Option 1: Using MySQL Workbench (GUI - Recommended for Beginners)

**Step 1: Install MySQL Workbench**

Download and install from: https://dev.mysql.com/downloads/workbench/

**Step 2: Connect to MySQL Server**

1. Open MySQL Workbench
2. Click on the **"+"** icon next to "MySQL Connections"
3. Enter connection details:
   - **Connection Name**: DreamProject Local
   - **Hostname**: localhost
   - **Port**: 3306
   - **Username**: root
   - **Password**: (click "Store in Vault" and enter your password)
4. Click **"Test Connection"**
5. Click **"OK"** to save

**Step 3: Create Database**

1. Click on your connection to open it
2. In the query editor, paste:
   ```sql
   CREATE DATABASE IF NOT EXISTS dreamproject;
   USE dreamproject;
   ```
3. Click the **lightning bolt ⚡** icon to execute
4. You should see "Database created successfully"

**Step 4: Verify**

```sql
SHOW DATABASES;
```

You should see `dreamproject` in the list.

**Step 5: Update .env**

If you set a password in MySQL Workbench, update your `.env`:
```env
MYSQL_PASSWORD=your_mysql_password
```

---

### Option 2: Using MySQL Command Line

If you have MySQL installed, run this command to create the database:

```bash
mysql -u root -p < setup-mysql.sql
```

Or manually:
```bash
mysql -u root -p
```

Then in MySQL console:
```sql
CREATE DATABASE IF NOT EXISTS dreamproject;
USE dreamproject;
SHOW TABLES;
```

---

### Option 3: Install MySQL Server (if not installed)

#### Using MySQL Installer (Windows/macOS)

**Download MySQL Community Server:**
https://dev.mysql.com/downloads/mysql/

**Installation Steps:**
1. Download MySQL Community Server for your OS
2. Run the installer
3. Choose "Developer Default" or "Server Only"
4. Set root password (remember this!)
5. Complete installation
6. MySQL will start automatically

**Verify Installation:**
```bash
mysql --version
```

#### Using Homebrew (macOS)
```bash
# Install MySQL using Homebrew
brew install mysql

# Start MySQL service
brew services start mysql

# Secure installation (set root password)
mysql_secure_installation

# Create database
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS dreamproject;"
```

#### Using APT (Ubuntu/Debian Linux)
```bash
sudo apt-get update
sudo apt-get install mysql-server
sudo systemctl start mysql
sudo mysql_secure_installation
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS dreamproject;"
```

---

### Option 4: Use Docker (Containerized MySQL)

```bash
docker run --name mysql-dreamproject \
  -e MYSQL_ROOT_PASSWORD=yourpassword \
  -e MYSQL_DATABASE=dreamproject \
  -p 3306:3306 \
  -d mysql:8.0
```

Then update your `.env`:
```env
MYSQL_PASSWORD=yourpassword
```

Then update your `.env`:
```env
MYSQL_PASSWORD=yourpassword
```

**Connect via MySQL Workbench to Docker:**
- Hostname: localhost (or 127.0.0.1)
- Port: 3306
- Username: root
- Password: yourpassword

---

## Troubleshooting

### MySQL Workbench Connection Issues

**Problem: "Cannot connect to MySQL server"**

Solutions:
1. Make sure MySQL service is running
   ```bash
   # macOS
   brew services start mysql
   
   # Linux
   sudo systemctl start mysql
   
   # Windows
   # Start MySQL from Services (services.msc)
   ```

2. Check if MySQL is listening on port 3306
   ```bash
   # macOS/Linux
   netstat -an | grep 3306
   
   # Windows
   netstat -an | findstr 3306
   ```

3. Verify credentials are correct

**Problem: "Access denied for user 'root'@'localhost'"**

Solutions:
1. Reset MySQL root password
2. Check if password is set in `.env` file
3. In MySQL Workbench, clear stored password and re-enter

**Problem: "Unknown database 'dreamproject'"**

Solution: Create the database using MySQL Workbench as shown in Option 1, Step 3

---

## Using phpMyAdmin (Alternative GUI)

If you prefer phpMyAdmin:

1. Install XAMPP or MAMP (includes phpMyAdmin)
2. Start MySQL from control panel
3. Open phpMyAdmin (usually http://localhost/phpmyadmin)
4. Click "New" to create database
5. Enter "dreamproject" as database name
6. Click "Create"

---

## Verify Connection

After setting up, the server will automatically:
1. Connect to MySQL
2. Create tables (in development mode)
3. Log success message

Check logs for:
```
✓ MySQL Connected: localhost:3306
✓ MySQL database synchronized
```

---

## MySQL Workbench Tips

### View Tables
After your Node.js app creates tables:
1. In MySQL Workbench, right-click on "Tables" under dreamproject
2. Click "Refresh All"
3. You should see: `products`, `orders`

### Run Queries
```sql
-- View all products
SELECT * FROM products;

-- View all orders
SELECT * FROM orders;

-- Check table structure
DESCRIBE products;
DESCRIBE orders;
```

### Export Database
1. In MySQL Workbench, go to **Server** → **Data Export**
2. Select `dreamproject` database
3. Choose export location
4. Click **Start Export**

### Import Database
1. Go to **Server** → **Data Import**
2. Select import file
3. Choose `dreamproject` as target schema
4. Click **Start Import**

---

## Current Configuration

Your `.env` settings:
- Host: localhost
- Port: 3306
- User: root
- Password: (empty)
- Database: dreamproject

If MySQL requires a password, update `MYSQL_PASSWORD` in `.env`
