import type { CalendarCell } from "@/types/stock-board";

export function toDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function buildCalendar(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const cells: CalendarCell[] = [];

  for (let offset = startWeekday - 1; offset >= 0; offset -= 1) {
    const day = prevMonthDays - offset;
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    cells.push({ day, month: prevMonth, year: prevYear, dim: true });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, month, year, dim: false });
  }

  const trailingCount = (7 - (cells.length % 7)) % 7;

  for (let day = 1; day <= trailingCount; day += 1) {
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;
    cells.push({ day, month: nextMonth, year: nextYear, dim: true });
  }

  return cells;
}

export function isSameCalendarDay(date: Date, year: number, month: number, day: number) {
  return year === date.getFullYear() && month === date.getMonth() && day === date.getDate();
}
