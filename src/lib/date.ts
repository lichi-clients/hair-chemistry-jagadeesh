const KOLKATA_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function getKolkataDateString(date: Date = new Date()): string {
  return KOLKATA_FORMATTER.format(date);
}

export function getKolkataCompactDate(date: Date = new Date()): string {
  return getKolkataDateString(date).replace(/-/g, "");
}
