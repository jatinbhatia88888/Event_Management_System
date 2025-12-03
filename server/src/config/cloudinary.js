import { v2 as cloudinary } from "cloudinary";

export const configureCloudinary = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
    process.env;

  const isConfigured = 
    CLOUDINARY_CLOUD_NAME && 
    CLOUDINARY_CLOUD_NAME !== "your_cloud_name" &&
    CLOUDINARY_API_KEY && 
    CLOUDINARY_API_KEY !== "your_api_key" &&
    CLOUDINARY_API_SECRET && 
    CLOUDINARY_API_SECRET !== "your_api_secret";

  if (!isConfigured) {
    console.warn("\n⚠️  WARNING: Cloudinary env vars not fully set. Image upload may fail.");
    console.warn("Please set the following in your .env file:");
    console.warn("  - CLOUDINARY_CLOUD_NAME");
    console.warn("  - CLOUDINARY_API_KEY");
    console.warn("  - CLOUDINARY_API_SECRET\n");
  } else {
    console.log("✅ Cloudinary configured successfully");
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME || "",
    api_key: CLOUDINARY_API_KEY || "",
    api_secret: CLOUDINARY_API_SECRET || ""
  });

  return cloudinary;
};


