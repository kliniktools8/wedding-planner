"use client";

import { useState } from "react";
import { ScheduleItem, initialSchedules } from "../data/planner";
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "./IosIcons";

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const DAY_HEADERS = ["M", "S", "S", "R", "K", "J", "S"];

type PickerView = "days" | "months" | "years";

type CalendarWidgetProps = {
  schedules?: ScheduleItem[];
  onOpenFullSchedule?: () => void;
};

export default function CalendarWidget({
  schedules = initialSchedules,
  onOpenFullSchedule,
}: CalendarWidgetProps) {
  const [view, setView] = useState<PickerView>("days");
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(9); // 0-indexed: 9 = Oktober
  const [selectedDay, setSelectedDay] = useState(15);

  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const monthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-`;
  const monthEvents = schedules.filter((s) => s.date.startsWith(monthPrefix));
  const selectedDateStr = `${monthPrefix}${String(selectedDay).padStart(2, "0")}`;
  const selectedEvents = monthEvents.filter((s) => s.date === selectedDateStr);

  // Decade range for year picker (12 years block like Windows/laptop calendar)
  const startYear = Math.floor(currentYear / 12) * 12;
  const yearList = Array.from({ length: 12 }, (_, i) => startYear + i);

  const handleHeaderClick = () => {
    if (view === "days") setView("months");
    else if (view === "months") setView("years");
    else setView("days");
  };

  const handlePrev = () => {
    if (view === "days") {
      if (currentMonth === 0) {
        setCurrentYear((y) => y - 1);
        setCurrentMonth(11);
      } else {
        setCurrentMonth((m) => m - 1);
      }
      setSelectedDay(1);
    } else if (view === "months") {
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentYear((y) => y - 12);
    }
  };

  const handleNext = () => {
    if (view === "days") {
      if (currentMonth === 11) {
        setCurrentYear((y) => y + 1);
        setCurrentMonth(0);
      } else {
        setCurrentMonth((m) => m + 1);
      }
      setSelectedDay(1);
    } else if (view === "months") {
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentYear((y) => y + 12);
    }
  };

  const handleJumpToday = () => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
    setSelectedDay(now.getDate());
    setView("days");
  };

  const cells: (number | null)[] = [
    ...Array(firstDayOfMonth).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const headerLabel =
    view === "days"
      ? `${MONTH_NAMES[currentMonth]} ${currentYear}`
      : view === "months"
        ? `${currentYear}`
        : `${startYear} – ${startYear + 11}`;

  return (
    <div className="flex h-full w-full min-w-0 flex-col justify-between rounded-3xl border border-[#DCE6DA] bg-white p-3 shadow-xs">
      <div>
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[#E8EFE6] pb-2">
          <div className="flex items-center gap-1.5 text-sm font-bold text-[#0F3D2E]">
            <CalendarIcon className="h-4 w-4 text-[#6B8F71]" />
            <h3>Kalender Jadwal</h3>
          </div>
          <button
            type="button"
            onClick={handleJumpToday}
            className="rounded-lg bg-[#E8EFE6] px-2 py-0.5 text-[11px] font-semibold text-[#0F3D2E] transition hover:bg-[#DCE6DA]"
          >
            Hari Ini
          </button>
        </div>

        {/* Laptop-style Month/Year Switcher */}
        <div className="mt-1.5 flex items-center justify-between">
          <button
            type="button"
            onClick={handleHeaderClick}
            title="Klik untuk pilih bulan atau tahun"
            className="flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-xs font-bold text-[#0F3D2E] transition hover:bg-[#E8EFE6]"
          >
            <span>{headerLabel}</span>
            <span className="text-[10px] text-[#6B8F71]">
              {view === "days" ? "▾" : "▴"}
            </span>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Bulan sebelumnya"
              className="flex h-6 w-6 items-center justify-center rounded-lg text-[#556B5C] transition hover:bg-[#E8EFE6] hover:text-[#0F3D2E]"
            >
              <ChevronLeftIcon className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Bulan berikutnya"
              className="flex h-6 w-6 items-center justify-center rounded-lg text-[#556B5C] transition hover:bg-[#E8EFE6] hover:text-[#0F3D2E]"
            >
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* View 1: Days Grid */}
        {view === "days" && (
          <div className="mt-1 grid grid-cols-7 gap-y-0 text-center">
            {DAY_HEADERS.map((day, idx) => (
              <div
                key={`${day}-${idx}`}
                className="py-0.5 text-[10px] font-medium text-[#6B8F71]"
              >
                {day}
              </div>
            ))}

            {cells.map((day, idx) => {
              if (day === null) return <div key={`empty-${idx}`} />;

              const dateStr = `${monthPrefix}${String(day).padStart(2, "0")}`;
              const isSelected = day === selectedDay;
              const hasEvent = monthEvents.some((e) => e.date === dateStr);

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className="flex flex-col items-center justify-center py-0"
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] transition ${
                      isSelected
                        ? "bg-[#0F3D2E] font-bold text-[#FAF9F6]"
                        : "text-[#0F3D2E] hover:bg-[#E8EFE6]"
                    }`}
                  >
                    {day}
                  </span>
                  <span
                    className={`mt-px h-1 w-1 rounded-full ${
                      hasEvent ? "bg-[#D4AF37]" : "bg-transparent"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* View 2: Month Picker Grid */}
        {view === "months" && (
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {SHORT_MONTHS.map((mName, idx) => (
              <button
                key={mName}
                type="button"
                onClick={() => {
                  setCurrentMonth(idx);
                  setSelectedDay(1);
                  setView("days");
                }}
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  idx === currentMonth
                    ? "bg-[#0F3D2E] text-[#FAF9F6]"
                    : "bg-[#FAF9F6] text-[#0F3D2E] hover:bg-[#E8EFE6]"
                }`}
              >
                {mName}
              </button>
            ))}
          </div>
        )}

        {/* View 3: Year Picker Grid */}
        {view === "years" && (
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {yearList.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => {
                  setCurrentYear(yr);
                  setView("months");
                }}
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  yr === currentYear
                    ? "bg-[#0F3D2E] text-[#FAF9F6]"
                    : "bg-[#FAF9F6] text-[#0F3D2E] hover:bg-[#E8EFE6]"
                }`}
              >
                {yr}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Compact Selected Date Footer */}
      <div className="mt-1.5 border-t border-dashed border-[#DCE6DA] pt-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#0F3D2E]">
            {selectedDay} {SHORT_MONTHS[currentMonth]} {currentYear}
          </span>
          {onOpenFullSchedule && (
            <button
              type="button"
              onClick={onOpenFullSchedule}
              className="font-semibold text-[#0F3D2E] hover:text-[#6B8F71]"
            >
              Buka Jadwal Lengkap →
            </button>
          )}
        </div>

        {selectedEvents.length > 0 ? (
          <div className="mt-1.5 space-y-1">
            {selectedEvents.map((event) => (
              <div
                key={event.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] px-2.5 py-1.5 text-[11px]"
              >
                <span className="flex items-center gap-1.5 font-medium text-[#0F3D2E]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
                  {event.title}
                </span>
                <span className="text-[10px] text-[#6B8F71]">
                  {event.assignee}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-[11px] text-[#6B8F71]">
            Tidak ada agenda di tanggal ini.
          </p>
        )}
      </div>
    </div>
  );
}
