import api from "./axios";

// file is the resized image (Blob)
export const uploadPhoto = (file) => {
  const form = new FormData();
  form.append("photo", file, "photo.jpg");
  return api.put("/profile/photo", form);
};

export const removePhoto = () => api.delete("/profile/photo");
