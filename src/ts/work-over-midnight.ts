import { DayLog, SingleLog } from "./classes.js";
import { currentAppState } from "./script.js";
import { formatDateKey, saveAndUpdate } from "./helper.js";



function getNextDayStart(dateKey: string): Date {
  const [year = 0, month = 1, day = 1] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day + 1, 0, 0, 0, 0);
};

function hasNewerSingleLog(
  targetLog: SingleLog,
  existingLoggs: DayLog[],
): boolean {
  for (const dayLog of existingLoggs) {
    for (const log of dayLog.dailyLoggs) {
      if (log.timeStampStart > targetLog.timeStampStart) {
        return true;
      };
    };
  };

  return false;
};

export function handleMidnightSplit(
  openDayLog: DayLog,
  openSingleLog: SingleLog,
  existingLoggs: DayLog[],
): {
  activeDayLog: DayLog;
  activeSingleLog: SingleLog;
  currentTodayKey: string;
} {
  const currentTodayKey = formatDateKey();
  let activeDayLog = openDayLog;
  let activeSingleLog = openSingleLog;

  while (activeDayLog.dateKey < currentTodayKey) {
    const nextDayDate = getNextDayStart(activeDayLog.dateKey);
    const nextDayTimestamp = nextDayDate.getTime();
    const nextDayKey = formatDateKey(nextDayDate);

    activeSingleLog.timeStampEnd = nextDayTimestamp;
    activeSingleLog.calcDurationMinutes();

    let nextDayLog = existingLoggs.find((d) => d.dateKey === nextDayKey);
    if (!nextDayLog) {
      nextDayLog = new DayLog();
      nextDayLog.dateKey = nextDayKey;
      nextDayLog.targetWorkMinutes =
        currentAppState.currentUserConfig.workMinutes;
      nextDayLog.targetWorkDays = [
        ...currentAppState.currentUserConfig.workDays,
      ];
      existingLoggs.push(nextDayLog);
    };

    const newSingleLog = new SingleLog();
    newSingleLog.timeStampStart = nextDayTimestamp;
    nextDayLog.addSingleLog(newSingleLog);

    activeDayLog = nextDayLog;
    activeSingleLog = newSingleLog;
  };

  saveAndUpdate();

  return {
    activeDayLog,
    activeSingleLog,
    currentTodayKey,
  };
};

export function resolveOpenLogs(
  existingLoggs: DayLog[],
  todayKey: string,
): {
  activeDayLog: DayLog | undefined;
  activeSingleLog: SingleLog | undefined;
} {
  let openLog: SingleLog | undefined;
  let openDayLog: DayLog | undefined;
  let closedOrphanedLogs = false;

  for (const dayLog of existingLoggs) {
    for (const log of dayLog.dailyLoggs) {
      if (log.timeStampEnd === null) {
        if (
          dayLog.dateKey < todayKey &&
          hasNewerSingleLog(log, existingLoggs)
        ) {
          log.timeStampEnd = getNextDayStart(dayLog.dateKey).getTime();
          log.calcDurationMinutes();
          closedOrphanedLogs = true;
        } else {
          openLog = log;
          openDayLog = dayLog;
        };
      };
    };
  };

  if (openLog && openDayLog && openDayLog.dateKey < todayKey) {
    const splitResult = handleMidnightSplit(openDayLog, openLog, existingLoggs);
    return {
      activeDayLog: splitResult.activeDayLog,
      activeSingleLog: splitResult.activeSingleLog,
    };
  };

  if (closedOrphanedLogs) {
    saveAndUpdate();
  };

  return {
    activeDayLog: openDayLog,
    activeSingleLog: openLog,
  };
};