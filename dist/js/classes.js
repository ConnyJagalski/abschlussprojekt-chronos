import { loadDayLogs, loadUserConfig } from "./storage-data-methods.js";
export const LOG_CATEGORIES = [
    "Arbeit",
    "Feiertag",
    "Urlaub",
    "Krank",
    "Sonstige Abwesenheit",
];
export class AppState {
    #currentUserConfig = loadUserConfig();
    #currentStorageLoggs = loadDayLogs();
    get currentUserConfig() {
        return this.#currentUserConfig;
    }
    ;
    get currentStorageLoggs() {
        return this.#currentStorageLoggs;
    }
    ;
}
;
export class UserConfig {
    #workDays = ["Mo.", "Di.", "Mi.", "Do.", "Fr."];
    #workMinutes = 480;
    get workDays() {
        return this.#workDays;
    }
    ;
    set workDays(days) {
        this.#workDays = days;
    }
    ;
    get workMinutes() {
        return this.#workMinutes;
    }
    ;
    set workMinutes(minutes) {
        this.#workMinutes = minutes;
    }
    ;
    toJSON() {
        return {
            workDays: this.#workDays,
            workMinutes: this.#workMinutes
        };
    }
    ;
}
;
export class DayLog {
    #dateKey = new Date().toLocaleDateString("sv-SE");
    #logReason = "Arbeit";
    #dailyLoggs = [];
    #isAbsenceDay = false;
    #targetWorkMinutes = 0;
    #targetWorkDays = [];
    get dateKey() {
        return this.#dateKey;
    }
    set dateKey(key) {
        this.#dateKey = key;
    }
    get logReason() {
        return this.#logReason;
    }
    set logReason(reason) {
        this.#logReason = reason;
        if (reason !== "Arbeit") {
            this.#isAbsenceDay = true;
        }
        else {
            this.#isAbsenceDay = false;
        }
    }
    get dailyLoggs() {
        return this.#dailyLoggs;
    }
    get isAbsenceDay() {
        return this.#isAbsenceDay;
    }
    set isAbsenceDay(tf) {
        this.#isAbsenceDay = tf;
    }
    get targetWorkMinutes() {
        return this.#targetWorkMinutes;
    }
    set targetWorkMinutes(min) {
        this.#targetWorkMinutes = min;
    }
    get targetWorkDays() {
        return this.#targetWorkDays;
    }
    set targetWorkDays(days) {
        this.#targetWorkDays = days;
    }
    addSingleLog(log) {
        this.#dailyLoggs.push(log);
    }
    toJSON() {
        return {
            dateKey: this.#dateKey,
            logReason: this.#logReason,
            dailyLoggs: this.#dailyLoggs,
            isAbsenceDay: this.#isAbsenceDay,
            targetWorkMinutes: this.#targetWorkMinutes,
            targetWorkDays: this.#targetWorkDays,
        };
    }
}
;
export class SingleLog {
    #timeStampStart = Date.now();
    #timeStampEnd = null;
    #durationMinutes = 0;
    get timeStampStart() {
        return this.#timeStampStart;
    }
    ;
    set timeStampStart(stamp) {
        this.#timeStampStart = stamp;
    }
    ;
    get timeStampEnd() {
        return this.#timeStampEnd;
    }
    ;
    set timeStampEnd(stamp) {
        this.#timeStampEnd = stamp;
    }
    ;
    get durationMinutes() {
        return this.#durationMinutes;
    }
    ;
    set durationMinutes(min) {
        this.#durationMinutes = min;
    }
    ;
    stopLog() {
        this.#timeStampEnd = Date.now();
    }
    ;
    calcDurationMinutes() {
        if (this.#timeStampEnd === null) {
            this.#durationMinutes = Math.floor((Date.now() - this.#timeStampStart) / 60000);
        }
        else if (this.#timeStampEnd !== null) {
            this.#durationMinutes = Math.floor((this.#timeStampEnd - this.#timeStampStart) / 60000);
        }
        ;
    }
    ;
    toJSON() {
        return {
            timeStampStart: this.#timeStampStart,
            timeStampEnd: this.#timeStampEnd,
            durationMinutes: this.#durationMinutes
        };
    }
    ;
}
;
