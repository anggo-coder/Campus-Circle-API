import express, { Request, Response, NextFunction} from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
const app = express();
const prisma = new PrismaClient();
const PORT = 3000;

app.use(express.json());

const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  // 1. Ambil header Authorization
  const authHeader = req.headers['authorization'];
  
  // 2. Cek apakah ada token? Formatnya: "Bearer <token>"
  // Kita ambil kata kedua (tokennya saja)
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
     res.status(401).json({ error: "Akses ditolak! Token tidak ada." });
     return; // Stop di sini
  }

  // 3. Verifikasi Token
  jwt.verify(token, process.env.JWT_SECRET as string, (err: any, user: any) => {
    if (err) {
       res.status(403).json({ error: "Token tidak valid atau kadaluarsa!" });
       return; // Stop di sini
    }

    // 4. Kalau aman, tempel data user ke request
    req.user = user;
    
    // 5. Lanjut ke Controller berikutnya
    next(); 
  });
};

// 1. Route Cek Server (GET)
app.get('/', (req: Request, res: Response) => {
  res.send('Server Campus Circle Berjalan! 🚀');
});

// 2. Route Register User Baru (POST)
app.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password} = req.body; // Ambil data dari pengirim

    // Cek apakah data lengkap?
    if (!name || !email || !password) {
       res.status(400).json({ error: "Nama dan Email wajib diisi!" });
       return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Simpan ke Database via Prisma
    const newUser = await prisma.user.create({
      data: {
        name: name,
        email: email,
        password : hashedPassword,
      },
    });

    // Kirim balasan sukses
    res.status(201).json({
      message: "User berhasil didaftarkan! 🎉",
      data: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email
      },
    });

  } catch (error) {
    // Kalau email kembar atau error lain
    res.status(500).json({ error: "Gagal mendaftar (Mungkin email sudah dipakai?)" });
  }
});

app.get('/profile', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  res.json({
    message: "Halaman ini diproteksi oleh Satpam JWT! 🛡️",
    user_data: req.user // Ini bukti kita tahu siapa yang login
  });
});

// Jalankan Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

app.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // 1. Cari user berdasarkan email di database
    const user = await prisma.user.findUnique({
      where: { email: email },
    });

    // 2. Jika user tidak ditemukan
    if (!user) {
       res.status(401).json({ error: "Email atau password salah!" });
       return;
    }

    // 3. Bandingkan password input dengan password di database (Hash)
    // Pastikan field password sudah ada di schema.prisma kamu
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
       res.status(401).json({ error: "Email atau password salah!" });
       return;
    }

    // 4. Buat JWT Token
    const token = jwt.sign(
      { userId: user.id, email: user.email }, // Data yang disimpan di token
      process.env.JWT_SECRET as string,       // Kunci rahasia dari .env
      { expiresIn: '1d' }                     // Masa berlaku token (1 hari)
    );

    // 5. Kirim response sukses (Gunakan helper sendResponse jika sudah ada)
    res.status(200).json({
      message: "Login berhasil! 🔑",
      token: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    res.status(500).json({ error: "Terjadi kesalahan pada server" });
  }
});

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
  };
}