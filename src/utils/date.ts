// File: src/utils/date.ts

/**
 * Memeriksa apakah dua objek Date berada di hari kalender yang sama.
 */
export const isSameDay = (d1: Date, d2: Date): boolean => {
  if (!d1 || !d2) return false;
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
};

/**
 * Memformat tanggal untuk pemisah chat.
 * Menghasilkan "Hari ini", "Kemarin", atau format tanggal lengkap.
 */
export const formatDateSeparator = (date: Date): string => {
  if (!date) return '';

  const today = new Date();
  const yesterday = new Date(today.getTime() - 86400000); // 24 jam lalu

  if (isSameDay(date, today)) {
    return 'Hari ini';
  }

  if (isSameDay(date, yesterday)) {
    return 'Kemarin';
  }

  // Format lengkap: "Sabtu, 17 November 2025"
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
};
