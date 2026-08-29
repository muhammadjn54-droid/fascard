const IMAGE_BASE_URL = `${(import.meta.env.VITE_API_URL || "https://store-api.softclub.tj/").replace(/api\/?$/, "").replace(/\/$/, "")}/images/`;

export const getImageUrl = (imagePath: string | null | undefined): string => {
  if (!imagePath) {
    return "https://images.unsplash.com/photo-1545241047-6083a3684587?w=300";
  }

  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }

  if (imagePath.startsWith("/")) {
    return `${IMAGE_BASE_URL.replace(/\/images\/$/, "")}${imagePath}`;
  }

  if (imagePath.startsWith("images/")) {
    return `${IMAGE_BASE_URL.replace(/images\/$/, "")}${imagePath}`;
  }

  // Handle Unsplash images that were saved without the origin
  if (imagePath.startsWith("photo-")) {
    return `https://images.unsplash.com/${imagePath}`;
  }

  return `${IMAGE_BASE_URL}${imagePath}`;
};
