import { storage } from "./supabase";

export async function upload(file: File, folder: string, types: Record<string, string>, maxMB: number) {
  const ext = types[file?.type];
  if (!ext || file.size > maxMB * 1024 * 1024) throw new Error(`Invalid file (max ${maxMB} MB)`);
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await storage().upload(path, file, { contentType: file.type });
  if (error) throw new Error(error.message);
  return path;
}
export const PHOTO = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const PDF = { "application/pdf": "pdf" };
