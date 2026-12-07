import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const allowedDevOrigins = process.env.ALLOWED_DEV_ORIGINS?.split(",")
	.map((origin) => origin.trim())
	.filter(Boolean);

/** @type {import('next').NextConfig} */
const nextConfig = {
	...(allowedDevOrigins?.length ? { allowedDevOrigins } : {}),
	images: {
		remotePatterns: [
			{
				hostname: "avatars.steamstatic.com",
			},
		],
	},
};

export default nextConfig;
