export const isSameDay = (d1: Date, d2: Date): boolean => {
  if (!d1 || !d2) return false;
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
};

export const formatDateSeparator = (date: Date): string => {
  if (!date) return '';

  const today = new Date();
  const yesterday = new Date(today.getTime() - 86400000);

  if (isSameDay(date, today)) {
    return 'Hari ini';
  }

  if (isSameDay(date, yesterday)) {
    return 'Kemarin';
  }

  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
};
