import { describe, it, expect, vi, beforeEach } from "vitest";
import { DayLog, SingleLog } from "./classes.js";
// vi.hoisted sorgt dafür, dass diese Variablen VOR vi.mock initialisiert werden
const { mockStorageLoggs, mockUserConfig, mockSaldoHour, mockSaldoMinute } = vi.hoisted(() => ({
    mockStorageLoggs: [],
    mockUserConfig: {
        workDays: ["Mo.", "Di.", "Mi.", "Do.", "Fr."],
        workMinutes: 480,
    },
    mockSaldoHour: { textContent: "" },
    mockSaldoMinute: { textContent: "" },
}));
vi.mock("./dom-elements.js", () => ({
    saldoHour: mockSaldoHour,
    saldoMinute: mockSaldoMinute,
    startButton: { disabled: false, addEventListener: vi.fn() },
    stopButton: { disabled: true, addEventListener: vi.fn() },
    regularWorkTimeButton: { addEventListener: vi.fn() },
    regularWorkDaysButton: { addEventListener: vi.fn() },
    workdayCheckboxes: [],
    timeElement: { value: "8" },
    runningHour: { textContent: "" },
    runningMinute: { textContent: "" },
    runningSecond: { textContent: "" },
    runningTitle: { hidden: true },
    logContainer: null,
}));
vi.mock("./script.js", () => ({
    currentAppState: {
        get currentStorageLoggs() {
            return mockStorageLoggs;
        },
        get currentUserConfig() {
            return mockUserConfig;
        },
    },
}));
vi.mock("./storage-data-methods.js", () => ({
    loadDayLogs: vi.fn(() => []),
    loadUserConfig: vi.fn(() => mockUserConfig),
    storeFullLog: vi.fn(),
}));
vi.mock("./render-loggs.js", () => ({
    renderDayLogContainer: vi.fn(),
}));
import { sumSaldo } from "./saldo.js";
import { resolveOpenLogs } from "./work-over-midnight.js";
describe("SingleLog", () => {
    it("berechnet die Dauer in vollen Minuten korrekt", () => {
        const log = new SingleLog();
        log.timeStampStart = new Date(2026, 11, 1, 8, 0, 0).getTime();
        log.timeStampEnd = new Date(2026, 11, 1, 10, 35, 50).getTime();
        log.calcDurationMinutes();
        expect(log.durationMinutes).toBe(155);
    });
});
describe("DayLog", () => {
    it("setzt isAbsenceDay automatisch auf true bei Abwesenheitsgründen", () => {
        const day = new DayLog();
        expect(day.isAbsenceDay).toBe(false);
        day.logReason = "Urlaub";
        expect(day.isAbsenceDay).toBe(true);
        day.logReason = "Arbeit";
        expect(day.isAbsenceDay).toBe(false);
    });
});
describe("sumSaldo", () => {
    beforeEach(() => {
        mockStorageLoggs.length = 0;
        mockSaldoHour.textContent = "";
        mockSaldoMinute.textContent = "";
    });
    it("berechnet Überstunden (Plus-Saldo) an einem regulären Arbeitstag", () => {
        const day = new DayLog();
        day.dateKey = "2026-12-01"; // Dienstag
        day.targetWorkMinutes = 480;
        day.targetWorkDays = ["Mo.", "Di.", "Mi.", "Do.", "Fr."];
        const log = new SingleLog();
        log.durationMinutes = 510; // 8h 30m
        day.addSingleLog(log);
        mockStorageLoggs.push(day);
        sumSaldo();
        expect(mockSaldoHour.textContent).toBe("+00");
        expect(mockSaldoMinute.textContent).toBe("30");
    });
    it("berechnet Minusstunden an einem regulären Arbeitstag", () => {
        const day = new DayLog();
        day.dateKey = "2026-12-01"; // Dienstag
        day.targetWorkMinutes = 480;
        day.targetWorkDays = ["Mo.", "Di.", "Mi.", "Do.", "Fr."];
        const log = new SingleLog();
        log.durationMinutes = 360; // 6h
        day.addSingleLog(log);
        mockStorageLoggs.push(day);
        sumSaldo();
        expect(mockSaldoHour.textContent).toBe("-02");
        expect(mockSaldoMinute.textContent).toBe("00");
    });
    it("zieht bei einem Abwesenheitstag (Urlaub/Krank) keine Soll-Minuten ab", () => {
        const day = new DayLog();
        day.dateKey = "2026-12-01"; // Dienstag
        day.targetWorkMinutes = 480;
        day.targetWorkDays = ["Mo.", "Di.", "Mi.", "Do.", "Fr."];
        day.logReason = "Krank";
        mockStorageLoggs.push(day);
        sumSaldo();
        expect(mockSaldoHour.textContent).toBe("+00");
        expect(mockSaldoMinute.textContent).toBe("00");
    });
});
describe("work-over-midnight (resolveOpenLogs)", () => {
    beforeEach(() => {
        mockStorageLoggs.length = 0;
    });
    it("schließt einen verwaisten offenen Log ohne Neustart, wenn bereits ein neuerer Log existiert", () => {
        const oldDay = new DayLog();
        oldDay.dateKey = "2026-12-01";
        const orphanedLog = new SingleLog();
        orphanedLog.timeStampStart = new Date(2026, 11, 1, 22, 0, 0).getTime();
        orphanedLog.timeStampEnd = null;
        oldDay.addSingleLog(orphanedLog);
        const newDay = new DayLog();
        newDay.dateKey = "2026-12-03";
        const newerLog = new SingleLog();
        newerLog.timeStampStart = new Date(2026, 11, 3, 8, 0, 0).getTime();
        newerLog.timeStampEnd = new Date(2026, 11, 3, 10, 0, 0).getTime();
        newDay.addSingleLog(newerLog);
        mockStorageLoggs.push(oldDay, newDay);
        const result = resolveOpenLogs(mockStorageLoggs, "2026-12-03");
        expect(orphanedLog.timeStampEnd).toBe(new Date(2026, 11, 2, 0, 0, 0, 0).getTime());
        expect(orphanedLog.durationMinutes).toBe(120);
        expect(result.activeSingleLog).toBeUndefined();
        expect(mockStorageLoggs.length).toBe(2);
    });
});
