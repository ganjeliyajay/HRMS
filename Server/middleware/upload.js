import multer from "multer";
import path from "path";
import {
    CLOUDINARY_FOLDERS,
    deleteFromCloudinary,
    uploadBufferToCloudinary,
    validateCloudinaryConfig
} from "../configs/cloudinary.js";

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_MIME_TYPES = new Set([
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp"
]);
export const ALLOWED_IMAGE_EXTENSIONS = new Set([
    ".jpg",
    ".jpeg",
    ".png",
    ".webp"
]);

const INVALID_IMAGE_TYPE_MESSAGE =
    "Only safe image files (JPG, JPEG, PNG, WEBP) are allowed";

/**
 * Checks common image file signatures (JPEG, PNG, WEBP) to prevent spoofed extensions/MIME types.
 */
export const hasValidImageSignature = (buffer) => {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
        return false;
    }

    // JPEG: FF D8 FF
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    if (isJpeg) return true;

    // PNG: 89 50 4E 47 0D 0A 1A 0A
    const isPng =
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a;
    if (isPng) return true;

    // WEBP: "RIFF".... "WEBP"
    const isWebp =
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP";
    if (isWebp) return true;

    return false;
};

const createMulterUploader = () =>
    multer({
        storage: multer.memoryStorage(),
        limits: {
            fileSize: MAX_IMAGE_SIZE_BYTES,
            files: 1
        },
        fileFilter: (req, file, cb) => {
            const ext = path.extname(file.originalname || "").toLowerCase();
            const mime = (file.mimetype || "").toLowerCase();

            if (!ALLOWED_IMAGE_EXTENSIONS.has(ext) || !ALLOWED_IMAGE_MIME_TYPES.has(mime)) {
                const err = new Error(INVALID_IMAGE_TYPE_MESSAGE);
                err.status = 400;
                return cb(err, false);
            }

            return cb(null, true);
        }
    });

const defaultMulter = createMulterUploader();

/**
 * Reusable single-image Multer memory-storage middleware with clear 400 error handling.
 */
export const parseSingleImageUpload = (fieldName = "profileImage") => {
    const singleUpload = defaultMulter.single(fieldName);

    return (req, res, next) => {
        singleUpload(req, res, (err) => {
            if (!err) {
                return next();
            }

            if (err instanceof multer.MulterError) {
                if (err.code === "LIMIT_FILE_SIZE") {
                    return res.status(400).json({
                        success: false,
                        message: "Image file size must not exceed 5MB"
                    });
                }
                if (err.code === "LIMIT_UNEXPECTED_FILE") {
                    return res.status(400).json({
                        success: false,
                        message: `Unexpected upload field. Expected "${fieldName}".`
                    });
                }
                return res.status(400).json({
                    success: false,
                    message: err.message || "Invalid file upload request"
                });
            }

            return res.status(err.status || 400).json({
                success: false,
                message: err.message || INVALID_IMAGE_TYPE_MESSAGE
            });
        });
    };
};

/**
 * Validates an uploaded Multer memory file and uploads it directly to Cloudinary.
 */
export const uploadImageFileToCloudinary = async (file, options = {}) => {
    if (!file) return null;

    if (!hasValidImageSignature(file.buffer)) {
        const err = new Error(INVALID_IMAGE_TYPE_MESSAGE);
        err.status = 400;
        throw err;
    }

    validateCloudinaryConfig();

    const { folder = CLOUDINARY_FOLDERS.EMPLOYEES, publicId } = options;
    return uploadBufferToCloudinary(file.buffer, { folder, publicId });
};

/**
 * Best-effort cleanup of a newly uploaded Cloudinary image when a subsequent DB write fails.
 */
export const rollbackUploadedImage = async (uploadedImage) => {
    if (!uploadedImage?.publicId) return;
    await deleteFromCloudinary(uploadedImage.publicId);
};

export { CLOUDINARY_FOLDERS, deleteFromCloudinary };
export default parseSingleImageUpload;
