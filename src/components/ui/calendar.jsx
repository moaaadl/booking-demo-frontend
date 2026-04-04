import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const DAYS_FR = ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"];
const MONTHS_FR = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

function Calendar({
  selected,
  onSelect,
  disabled,
  className = "",
}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const initialMonth = selected instanceof Date ? selected : today;
  const [viewDate, setViewDate] = useState(
    new Date(initialMonth.getFullYear(), initialMonth.getMonth(), 1)
  );

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1);
  // Monday = 0, Sunday = 6
  let startOffset = firstDay.getDay() - 1;
  if (startOffset < 0) startOffset = 6;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const isDisabled = (date) => {
    if (typeof disabled === "function") return disabled(date);
    return false;
  };

  const isSelected = (date) => {
    if (!selected) return false;
    return (
      date.getFullYear() === selected.getFullYear() &&
      date.getMonth() === selected.getMonth() &&
      date.getDate() === selected.getDate()
    );
  };

  const isToday = (date) => {
    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  };

  // Build the 6-row grid
  const cells = [];

  // Previous month trailing days
  for (let i = startOffset - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, prevMonthDays - i);
    cells.push({ date: d, outside: true });
  }

  // Current month
  for (let i = 1; i <= daysInMonth; i++) {
    const d = new Date(year, month, i);
    cells.push({ date: d, outside: false });
  }

  // Next month leading days
  const remaining = 42 - cells.length;
  for (let i = 1; i <= remaining; i++) {
    const d = new Date(year, month + 1, i);
    cells.push({ date: d, outside: true });
  }

  const rows = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }

  // Only show 5 rows if last row is all next month
  const visibleRows = rows.filter(
    (row) => !row.every((cell) => cell.outside)
  );

  return (
    <div className={`w-full ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-1 mb-4">
        <button
          type="button"
          onClick={prevMonth}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors active:scale-95"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-[14px] font-semibold text-gray-900 tracking-tight"
          style={{ fontFamily: "'Inter', -apple-system, sans-serif" }}
        >
          {MONTHS_FR[month]} {year}
        </span>
        <button
          type="button"
          onClick={nextMonth}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors active:scale-95"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Weekday labels */}
      <div className="grid grid-cols-7 mb-1">
        {DAYS_FR.map((day) => (
          <div
            key={day}
            className="text-center text-[11px] font-semibold text-gray-400 py-1 select-none"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-y-0.5">
        {visibleRows.flat().map((cell, idx) => {
          const dis = cell.outside || isDisabled(cell.date);
          const sel = isSelected(cell.date);
          const tod = isToday(cell.date);

          return (
            <button
              key={idx}
              type="button"
              disabled={dis}
              onClick={() => {
                if (!dis && onSelect) onSelect(cell.date);
              }}
              className={`
                relative w-full aspect-square flex items-center justify-center text-[13px] font-medium rounded-xl transition-all duration-150 select-none
                ${cell.outside
                  ? "text-gray-200 cursor-default"
                  : dis
                    ? "text-gray-300 cursor-not-allowed"
                    : sel
                      ? "bg-[#006AFF] text-white font-semibold shadow-sm shadow-blue-200"
                      : tod
                        ? "bg-gray-100 text-gray-900 font-semibold"
                        : "text-gray-700 hover:bg-blue-50 hover:text-[#006AFF] active:scale-90 cursor-pointer"
                }
              `}
            >
              {cell.date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export { Calendar };
