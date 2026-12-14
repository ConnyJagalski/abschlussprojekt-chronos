import { loadDayLogs, loadUserConfig } from "./storage-data-methods.js";

export type Weekday = "Mo." | "Di." | "Mi." | "Do." | "Fr." | "Sa." | "So.";

export const LOG_CATEGORIES = [
  "Arbeit",
  "Feiertag",
  "Urlaub",
  "Krank",
  "Sonstige Abwesenheit",
] as const;

export type LogCategory = (typeof LOG_CATEGORIES)[number];

export class AppState {
    #currentUserConfig: UserConfig = loadUserConfig();
    #currentStorageLoggs: DayLog[] = loadDayLogs();

    get currentUserConfig(): UserConfig {
        return this.#currentUserConfig;
    };

    get currentStorageLoggs(): DayLog[] {
        return this.#currentStorageLoggs;
    };
};

export class UserConfig {
    #workDays: Weekday[] = ["Mo.", "Di.", "Mi.", "Do.", "Fr."];
    #workMinutes: number = 480;

    get workDays(): Weekday[] {
        return this.#workDays;
    };

    set workDays(days: Weekday[]) {
        this.#workDays = days;
    };

    get workMinutes(): number {
        return this.#workMinutes;
    };

    set workMinutes(minutes: number) {
        this.#workMinutes = minutes;
    };

    toJSON(): { workDays: Weekday[]; workMinutes: number } {
        return {
            workDays: this.#workDays,
            workMinutes: this.#workMinutes
        };
    };
};

export class DayLog {
  #dateKey: string = new Date().toLocaleDateString("sv-SE");
  #logReason: LogCategory = "Arbeit";
  #dailyLoggs: SingleLog[] = [];
  #isAbsenceDay: boolean = false;
  #targetWorkMinutes: number = 0;
  #targetWorkDays: Weekday[] = [];

  get dateKey(): string {
    return this.#dateKey;
  }

  set dateKey(key: string) {
    this.#dateKey = key;
  }

  get logReason(): LogCategory | "Arbeit" {
    return this.#logReason;
  }

  set logReason(reason: LogCategory) {
    this.#logReason = reason;

    if (reason !== "Arbeit") {
      this.#isAbsenceDay = true;
    } else {
      this.#isAbsenceDay = false;
    }
  }

  get dailyLoggs(): SingleLog[] {
    return this.#dailyLoggs;
  }

  get isAbsenceDay(): boolean {
    return this.#isAbsenceDay;
  }

  set isAbsenceDay(tf: boolean) {
    this.#isAbsenceDay = tf;
  }

  get targetWorkMinutes(): number {
    return this.#targetWorkMinutes;
  }

  set targetWorkMinutes(min: number) {
    this.#targetWorkMinutes = min;
  }

  get targetWorkDays(): Weekday[] {
    return this.#targetWorkDays;
  }

  set targetWorkDays(days: Weekday[]) {
    this.#targetWorkDays = days;
  }

  addSingleLog(log: SingleLog) {
    this.#dailyLoggs.push(log);
  }

  toJSON(): {
    dateKey: string;
    logReason: LogCategory;
    dailyLoggs: SingleLog[];
    isAbsenceDay: boolean;
    targetWorkMinutes: number;
    targetWorkDays: Weekday[];
  } {
    return {
      dateKey: this.#dateKey,
      logReason: this.#logReason,
      dailyLoggs: this.#dailyLoggs,
      isAbsenceDay: this.#isAbsenceDay,
      targetWorkMinutes: this.#targetWorkMinutes,
      targetWorkDays: this.#targetWorkDays,
    };
  }
};

export class SingleLog {
    #timeStampStart: number = Date.now();
    #timeStampEnd: number | null = null;
    #durationMinutes: number = 0;

    get timeStampStart(): number {
        return this.#timeStampStart;
    };

    set timeStampStart(stamp: number) {
        this.#timeStampStart = stamp;
    };

    get timeStampEnd(): number | null {
        return this.#timeStampEnd;
    };

    set timeStampEnd(stamp: number) {
        this.#timeStampEnd = stamp;
    };

    get durationMinutes(): number {
      return this.#durationMinutes;
    };

    set durationMinutes(min: number) {
      this.#durationMinutes = min;
    };

    stopLog() {
        this.#timeStampEnd = Date.now();
    };

    calcDurationMinutes() {
        if(this.#timeStampEnd === null) {
            this.#durationMinutes = Math.floor((Date.now() - this.#timeStampStart) / 60000);
        } else if(this.#timeStampEnd !== null) {
            this.#durationMinutes = Math.floor((this.#timeStampEnd - this.#timeStampStart) / 60000);
        };
    };

    toJSON(): { timeStampStart: number; timeStampEnd: number | null; durationMinutes: number } {
        return {
            timeStampStart: this.#timeStampStart,
            timeStampEnd: this.#timeStampEnd,
            durationMinutes: this.#durationMinutes
        };
    };
};