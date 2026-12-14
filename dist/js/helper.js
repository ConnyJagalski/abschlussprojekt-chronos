import { startButton, stopButton, runningTitle, runningHour, runningMinute, runningSecond, } from "./dom-elements.js";
import { currentAppState } from "./script.js";
import { DayLog, SingleLog } from "./classes.js";
import { storeFullLog } from "./storage-data-methods.js";
import { renderDayLogContainer } from "./render-loggs.js";
import { sumSaldo } from "./saldo.js";
import { handleMidnightSplit, resolveOpenLogs } from "./work-over-midnight.js";
// Global Variables
export let existingLoggs;
export let todayKey;
export let todayLog;
export let lastLog;
let runningIntervalID;
// format
export function padTwo(value) {
    return String(Math.floor(value)).padStart(2, "0");
}
;
export function formatDateKey(date = new Date()) {
    return date.toLocaleDateString("sv-SE");
}
;
export function formatFromMinutes(totalMinutes) {
    const hours = padTwo(totalMinutes / 60);
    const minutes = padTwo(totalMinutes % 60);
    return { hours, minutes };
}
;
export function formatFromSeconds(totalSeconds) {
    const hours = padTwo(totalSeconds / 3600);
    const minutes = padTwo((totalSeconds / 60) % 60);
    const seconds = padTwo(totalSeconds % 60);
    return { hours, minutes, seconds };
}
;
export function formatTimeStamp(timestamp) {
    return new Date(timestamp).toLocaleTimeString("de-DE", {
        hour: "2-digit",
        minute: "2-digit"
    });
}
;
// DOM-render
export function createElement(tag, className, textContent) {
    const element = document.createElement(tag);
    if (className)
        element.classList.add(className);
    if (textContent !== undefined)
        element.textContent = textContent;
    return element;
}
;
export function toggleStartStop() {
    if (lastLog && lastLog.timeStampEnd === null) {
        startButton.disabled = true;
        stopButton.disabled = false;
    }
    else {
        startButton.disabled = false;
        stopButton.disabled = true;
    }
    ;
}
;
// central sequence
export function saveAndUpdate() {
    storeFullLog();
    renderDayLogContainer();
    sumSaldo();
}
;
// intervals
export function stopRunningInterval() {
    if (runningIntervalID !== undefined) {
        clearInterval(runningIntervalID);
        runningIntervalID = undefined;
    }
    ;
}
;
function startRunningInterval() {
    stopRunningInterval();
    calcRunningWorkTime();
    runningIntervalID = window.setInterval(calcRunningWorkTime, 1000);
}
;
// logs
export function initLogs() {
    existingLoggs = currentAppState.currentStorageLoggs;
    todayKey = formatDateKey();
    const exist = existingLoggs.find((dayLog) => dayLog.dateKey === todayKey);
    if (exist) {
        todayLog = exist;
    }
    else {
        todayLog = new DayLog();
        todayLog.targetWorkMinutes = currentAppState.currentUserConfig.workMinutes;
        todayLog.targetWorkDays = [...currentAppState.currentUserConfig.workDays];
    }
    ;
}
;
export function findLastLog() {
    initLogs();
    const { activeDayLog, activeSingleLog } = resolveOpenLogs(existingLoggs, todayKey);
    if (activeDayLog && activeDayLog.dateKey === todayKey) {
        todayLog = activeDayLog;
    }
    ;
    lastLog = activeSingleLog;
    if (lastLog) {
        startRunningInterval();
        runningTitle.hidden = false;
    }
    ;
    toggleStartStop();
    return lastLog;
}
;
// ________________________________________________________
export function calcRunningWorkTime() {
    const currentKey = formatDateKey();
    if (lastLog && currentKey !== todayKey) {
        const splitResult = handleMidnightSplit(todayLog, lastLog, existingLoggs);
        todayKey = splitResult.currentTodayKey;
        todayLog = splitResult.activeDayLog;
        lastLog = splitResult.activeSingleLog;
    }
    const now = Date.now();
    const start = lastLog?.timeStampStart;
    if (start !== undefined) {
        const total = Math.floor((now - start) / 1000);
        const { hours, minutes, seconds } = formatFromSeconds(total);
        if (runningHour)
            runningHour.textContent = `${hours}:`;
        if (runningMinute)
            runningMinute.textContent = `${minutes}:`;
        if (runningSecond)
            runningSecond.textContent = `${seconds}`;
    }
    ;
}
;
export function changeLogReason(dayLog, value) {
    dayLog.logReason = value;
    saveAndUpdate();
}
;
