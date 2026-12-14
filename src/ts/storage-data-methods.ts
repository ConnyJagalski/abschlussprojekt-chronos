import * as data from "./classes.js";
import { workdayCheckboxes, timeElement } from "./dom-elements.js";
import { sumSaldo } from "./saldo.js";
import { currentAppState } from "./script.js";

export function loadDayLogs(): data.DayLog[] {
    const logs = localStorage.getItem("DayLog");

    if(logs === null) {
        return [];
    };

    try {
        const parsed = JSON.parse(logs) as data.DayLog[];

        return parsed.map((rawItem) => {
            const item = rawItem as data.DayLog;
            const dayLog = new data.DayLog();

            if(typeof item.dateKey === "string") {
                dayLog.dateKey = item.dateKey;
            };

            dayLog.logReason = item.logReason as data.LogCategory;
            dayLog.isAbsenceDay = item.isAbsenceDay;
            dayLog.targetWorkDays = item.targetWorkDays;
            dayLog.targetWorkMinutes = item.targetWorkMinutes;

            item.dailyLoggs.forEach((rawSingle) => {
                const single = rawSingle as data.SingleLog;
                const singleLog = new data.SingleLog();

                if(typeof single.timeStampStart === "number") {
                    singleLog.timeStampStart = single.timeStampStart;
                };

                if(typeof single.timeStampEnd === "number") {
                    singleLog.timeStampEnd = single.timeStampEnd;
                };

                if(typeof single.durationMinutes === "number") {
                    singleLog.durationMinutes = single.durationMinutes;
                };
                
                dayLog.addSingleLog(singleLog);
            });
            return dayLog;
        })
    } catch {
        return [];
    };
};

export function loadUserConfig() {
    const config = localStorage.getItem("UserConfig");
    const instance = new data.UserConfig();

    if(config === null) {
        return instance;
    };

    try {
        const parsed = JSON.parse(config) as data.UserConfig;
        instance.workDays = parsed.workDays as data.Weekday[];
        instance.workMinutes = parsed.workMinutes;
        return instance;
    } catch {
        return instance;
    }
};

export function storeUserConfig() {
    localStorage.setItem(
      "UserConfig",
      JSON.stringify(currentAppState.currentUserConfig),
    );
};

export function storeRegularWorkTime() {
    currentAppState.currentUserConfig.workMinutes = Number(
      timeElement.value,
    ) * 60;

    storeUserConfig();
    sumSaldo();
};

export function storeRegularWorkDays() {
    let checkedWeekdaysArray: data.Weekday[] = [];

    for(let i = 0; i < workdayCheckboxes.length; i++) {
        if(workdayCheckboxes[i]?.checked) {
            checkedWeekdaysArray.push(workdayCheckboxes[i]?.value as data.Weekday);
        };
    };

    currentAppState.currentUserConfig.workDays = checkedWeekdaysArray;

    storeUserConfig();
    sumSaldo();
};

export function storeFullLog() {
    currentAppState.currentStorageLoggs.sort((a, b) => b.dateKey.localeCompare(a.dateKey));

    for(const log of currentAppState.currentStorageLoggs) {
        log.dailyLoggs.sort((a, b) => b.timeStampStart - a.timeStampStart)
    };

    localStorage.setItem("DayLog", JSON.stringify(currentAppState.currentStorageLoggs));
};