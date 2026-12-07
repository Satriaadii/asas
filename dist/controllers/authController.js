"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = require("../config/database");
async function register(req, res) {
    try {
        const { nama, email, password } = req.body;
        if (!nama || !email || !password) {
            return res.status(400).json({ message: "Semua data wajib diisi" });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "Password minimal 6 karakter" });
        }
        const [cek] = await database_1.db.query("SELECT id FROM users WHERE email = ?", [email]);
        if (cek.length > 0) {
            return res.status(409).json({ message: "Email sudah digunakan" });
        }
        const hash = await bcryptjs_1.default.hash(password, 10);
        await database_1.db.query("INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, 'user')", [nama, email, hash]);
        res.status(201).json({ message: "Register berhasil" });
    }
    catch (error) {
        console.error("Register gagal:", error);
        res.status(500).json({ message: "Register gagal" });
    }
}
async function login(req, res) {
    console.info("Permintaan login diterima");
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email dan password wajib diisi" });
        }
        const [rows] = await database_1.db.query("SELECT * FROM users WHERE email = ?", [email]);
        if (rows.length === 0) {
            console.info("Login ditolak: akun tidak ditemukan");
            return res.status(401).json({ message: "Email atau password salah" });
        }
        const user = rows[0];
        let cocok = await bcryptjs_1.default.compare(password, user.password);
        if (!cocok && password === user.password) {
            const hash = await bcryptjs_1.default.hash(password, 10);
            await database_1.db.query("UPDATE users SET password = ? WHERE id = ?", [hash, user.id]);
            cocok = true;
        }
        if (!cocok) {
            console.info("Login ditolak: password tidak cocok");
            return res.status(401).json({ message: "Email atau password salah" });
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || "bahamas_secret", { expiresIn: "1d" });
        res.json({
            message: "Login berhasil",
            token,
            user: {
                id: user.id,
                nama: user.nama,
                email: user.email,
                role: user.role
            }
        });
    }
    catch (error) {
        console.error("Login gagal:", error);
        res.status(500).json({ message: "Login gagal" });
    }
}
