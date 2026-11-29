import { cardImagePath, type CardFormat } from "@/entities/share-card";

// The card's picture as a file, for the share sheet or a download
export const fetchCardImage = async (slug: string, format: CardFormat, language: string): Promise<File> => {
  const response = await fetch(cardImagePath(slug, format, language));
  if (!response.ok) throw new Error(`Card image: ${response.status}`);
  const blob = await response.blob();
  return new File([blob], `studytracker-${format}.png`, { type: "image/png" });
};

// The phone's share sheet with the picture where it can take files; false where it can't
export const shareFile = async (file: File, url: string, title: string): Promise<boolean> => {
  if (typeof navigator === "undefined" || !navigator.canShare?.({ files: [file] })) return false;

  try {
    await navigator.share({ files: [file], title, text: url, url });
  } catch (error) {
    // Closing the share sheet is not an error
    if (error instanceof DOMException && error.name === "AbortError") return true;
    throw error;
  }
  return true;
};

export const downloadFile = (file: File) => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
};
