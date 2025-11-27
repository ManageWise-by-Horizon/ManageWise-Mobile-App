import * as FileSystem from 'expo-file-system';
import Constants from 'expo-constants';

/**
 * Upload an image to ImgBB from a local file URI
 * @param fileUri - The local URI of the image file to upload
 * @returns The URL of the uploaded image
 */
export async function uploadToImgBB(fileUri: string): Promise<string> {
  const apiKey = Constants.expoConfig?.extra?.imgbbApiKey;

  if (!apiKey) {
    throw new Error("ImgBB API key is not configured");
  }

  // Convert file to base64
  const base64 = await FileSystem.readAsStringAsync(fileUri, {
    encoding: 'base64',
  });

  // Upload to ImgBB
  const formData = new FormData();
  formData.append("key", apiKey);
  formData.append("image", base64);

  const response = await fetch("https://api.imgbb.com/1/upload", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to upload image to ImgBB");
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error?.message || "Failed to upload image");
  }

  return data.data.url;
}
