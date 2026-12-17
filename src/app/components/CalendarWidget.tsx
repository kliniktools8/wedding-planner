
"use client";

import { useState } from "react";
import { ScheduleItem, initialSchedules } from "../data/planner";
import {
  AnimatePresence,
  MOTION_TRANSITIONS,
  motion,
} from "./motion";
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "./IosIcons";

const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April",
  "Mei", "Juni", "Juli", "Agustus",
  "September", "Oktober", "November", "Desember",
];

const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

const DAY_HEADERS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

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
  const [currentMonth, setCurrentMonth] = useState(9);
  const [selectedDay, setSelectedDay] = useState(15);

  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const monthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-`;

  const monthEvents = schedules.filter((s) =>
    s.date.startsWith(monthPrefix)
  );

  const selectedDateStr = `${monthPrefix}${String(selectedDay).padStart(2, "0")}`;

  const selectedEvents = monthEvents.filter(
    (s) => s.date === selectedDateStr
  );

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

  const calendarViewKey =
    view === "days"
      ? `days-${currentYear}-${currentMonth}`
      : view === "months"
        ? `months-${currentYear}`
        : `years-${startYear}`;

  return (
    <div className="flex h-full min-h-[320px] w-full min-w-0 flex-col overflow-hidden self-start rounded-3xl border border-border bg-surface p-4 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-divider pb-3">
        <div className="flex items-center gap-2 text-sm font-bold text-foreground">
          <CalendarIcon className="h-4 w-4 text-accent-sage" />
          <h3 className="font-serif text-base font-medium text-foreground">
            Kalender Jadwal
          </h3>
        </div>

        <motion.button
          type="button"
          onClick={handleJumpToday}
          whileTap={{ scale: 0.96 }}
          transition={MOTION_TRANSITIONS.micro}
          className="rounded-full border border-border bg-surface-muted px-3 py-1 text-[11px] font-semibold text-foreground transition hover:border-accent-sage"
        >
          Hari Ini
        </motion.button>
      </div>

      {/* Month / Year Navigation */}
      <div className="mt-1.5 flex items-center justify-between">
        <button
          type="button"
          onClick={handleHeaderClick}
          title="Klik untuk pilih bulan atau tahun"
          className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold text-foreground transition hover:bg-surface-muted"
        >
          {headerLabel}
          <span className="text-[10px] text-accent-sage">
            {view === "days" ? "▾" : "▴"}
          </span>
        </button>

        <div className="flex items-center gap-1">
          <motion.button
            type="button"
            onClick={handlePrev}
            aria-label="Sebelumnya"
            whileTap={{ scale: 0.92 }}
            transition={MOTION_TRANSITIONS.micro}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </motion.button>

          <motion.button
            type="button"
            onClick={handleNext}
            aria-label="Berikutnya"
            whileTap={{ scale: 0.92 }}
            transition={MOTION_TRANSITIONS.micro}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </motion.button>
        </div>
      </div>

      {/* Calendar Picker Views (days / months / years & month switches) */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={calendarViewKey}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={MOTION_TRANSITIONS.listItem}
          >
            {/* Date Grid */}
            {view === "days" && (
              <div className="mt-1 grid grid-cols-7 gap-y-0 text-center">
                {DAY_HEADERS.map((day) => (
                  <div
                    key={day}
                    className="py-0.5 text-[9px] font-semibold text-muted-foreground"
                  >
                    {day}
                  </div>
                ))}

                {cells.map((day, idx) => {
                  if (day === null) {
                    return <div key={`empty-${idx}`} className="h-7" />;
                  }

                  const dateStr = `${monthPrefix}${String(day).padStart(2, "0")}`;
                  const isSelected = day === selectedDay;
                  const hasEvent = monthEvents.some((e) => e.date === dateStr);

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className="flex h-7 flex-col items-center justify-center"
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] transition ${
                          isSelected
                            ? "bg-primary font-bold text-primary-foreground"
                            : "text-foreground hover:bg-surface-muted"
                        }`}
                      >
                        {day}
                      </span>

                      <span
                        className={`mt-0.5 h-1 w-1 rounded-full ${
                          hasEvent ? "bg-accent-gold" : "bg-transparent"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Month Picker */}
            {view === "months" && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {SHORT_MONTHS.map((month, idx) => (
                  <button
                    key={month}
                    type="button"
                    onClick={() => {
                      setCurrentMonth(idx);
                      setSelectedDay(1);
                      setView("days");
                    }}
                    className={`rounded-xl py-2.5 text-xs font-semibold transition ${
                      idx === currentMonth
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface-subtle text-foreground hover:bg-surface-muted"
                    }`}
                  >
                    {month}
                  </button>
                ))}
              </div>
            )}

            {/* Year Picker */}
            {view === "years" && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {yearList.map((year) => (
                  <button
                    key={year}
                    type="button"
                    onClick={() => {
                      setCurrentYear(year);
                      setView("months");
                    }}
                    className={`rounded-xl py-2.5 text-xs font-semibold transition ${
                      year === currentYear
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface-subtle text-foreground hover:bg-surface-muted"
                    }`}
                  >
                    {year}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Selected Date & Events */}
      <div className="mt-auto shrink-0 border-t border-dashed border-border pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-foreground">
            {selectedDay} {SHORT_MONTHS[currentMonth]} {currentYear}
          </span>

          {onOpenFullSchedule && (
            <button
              type="button"
              onClick={onOpenFullSchedule}
              className="text-[11px] font-semibold text-primary transition hover:text-accent-sage"
            >
              Buka Jadwal Lengkap →
            </button>
          )}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selectedDateStr}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={MOTION_TRANSITIONS.listItem}
          >
            {selectedEvents.length > 0 ? (
              <div className="mt-2 space-y-1.5">
                {selectedEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-surface-subtle px-3 py-2 text-[11px]"
                  >
                    <span className="flex min-w-0 items-center gap-2 font-medium text-foreground">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-gold" />
                      <span className="truncate">{event.title}</span>
                    </span>

                    <span className="shrink-0 text-[10px] text-secondary-foreground">
                      {event.assignee}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-[11px] text-muted-foreground">
                Tidak ada agenda di tanggal ini.
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
