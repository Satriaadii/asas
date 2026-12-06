"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateImageContent = exports.uploadImage = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = require("path");
const storage = multer_1.default.memoryStorage();
const allowedMimeTypes = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const hasSupportedImageSignature = (buffer) => {
    const isJpeg = buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff;
    const isPng = buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const isWebp = buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP";
    return isJpeg || isPng || isWebp;
};
exports.uploadImage = (0, multer_1.default)({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const extension = (0, path_1.extname)(file.originalname).toLowerCase();
        if (!allowedMimeTypes.has(file.mimetype) && !allowedExtensions.has(extension)) {
            return cb(new Error("Gambar harus JPG, PNG, atau WEBP"));
        }
        cb(null, true);
    }
});
const validateImageContent = (req, _res, next) => {
    if (!req.file || hasSupportedImageSignature(req.file.buffer)) {
        return next();
    }
    next(new Error("Isi file bukan gambar JPG, PNG, atau WEBP yang valid"));
};
exports.validateImageContent = validateImageContent;
