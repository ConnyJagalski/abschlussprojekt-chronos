import { saldoHour, saldoMinute } from "./dom-elements.js";
import { currentAppState } from "./script.js";
import type { Weekday } from "./classes.js";
import { formatFromMinutes } from "./helper.js";



const WEEKDAYS: Record<number, Weekday> = {
  0: "So.",
  1: "Mo.",
  2: "Di.",
  3: "Mi.",
  4: "Do.",
  5: "Fr.",
  6: "Sa.",
};

function getWeekdayFromDateKey(dateKey: string): Weekday | undefined {
  const [yearStr, monthStr, dayStr] = dateKey.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (!year || !month || !day) {
    return undefined;
  }

  const date = new Date(year, month - 1, day);
  return WEEKDAYS[date.getDay()];
};

export function sumSaldo() {
    const dayLoggs = currentAppState.currentStorageLoggs;
    let workedMinutes = 0;
    let targetMinutes = 0;
    
    for (let i = 0; i < dayLoggs.length; i++) {
        const currentDayLog = dayLoggs[i];
        
        if (currentDayLog) {
            if(!currentDayLog.isAbsenceDay) {
                const day = getWeekdayFromDateKey(currentDayLog.dateKey);
                if(day && currentDayLog.targetWorkDays.includes(day)) {
                    targetMinutes += currentDayLog.targetWorkMinutes;
                    };
                };
                
                for (let j = 0; j < currentDayLog.dailyLoggs.length; j++) {
                    const currentSingleLog = currentDayLog.dailyLoggs[j];
                    
                    if (currentSingleLog) {
                        workedMinutes += currentSingleLog.durationMinutes;
                    }
                }
            }
        }
    
    const sum = workedMinutes - targetMinutes;

    const isNegative = sum < 0;
    const {hours, minutes} = formatFromMinutes(Math.abs(sum));

    saldoHour.textContent =
      (isNegative ? "-" : "+") + hours;
    saldoMinute.textContent = minutes;
};