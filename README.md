# 🎓 Campus Circle - Backend API

Backend service untuk platform sosial media kampus "Campus Circle". Dibangun dengan standar industri modern menggunakan TypeScript dan PostgreSQL.

## 🚀 Tech Stack
* **Language:** TypeScript
* **Runtime:** Node.js (Express.js)
* **Database:** PostgreSQL (via Prisma ORM)
* **Security:** JWT (JSON Web Tokens) & Bcrypt
* **Validation:** Strong typing

## 🛠️ Fitur Saat Ini (v1.0)
1.  **Authentication System:**
    * Register User (Password Hashing)
    * Login (Generate JWT Token)
    * Middleware Proteksi Route (Bearer Token)
2.  **User Profile:**
    * Get Authenticated User Data

## 📦 Cara Menjalankan (Local Development)

1.  **Clone Repository**
    ```bash
    git clone [https://github.com/USERNAME-KAMU/campus-circle-backend.git](https://github.com/USERNAME-KAMU/campus-circle-backend.git)
    cd campus-circle-backend
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Setup Environment**
    Buat file `.env` dan isi:
    ```env
    DATABASE_URL="postgresql://user:pass@localhost:5432/campus_circle_db"
    JWT_SECRET="rahasia_super_aman"
    ```

4.  **Run Database Migration**
    ```bash
    npx prisma db push
    ```

5.  **Start Server**
    ```bash
    npx ts-node src/index.ts
    ```

## 📝 API Endpoints
* `POST /register` - Mendaftar user baru
* `POST /login` - Masuk dan dapatkan token
* `GET /profile` - Cek data user (Wajib Header Auth)