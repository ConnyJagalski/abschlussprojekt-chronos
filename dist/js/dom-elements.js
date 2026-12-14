import { start } from "./start.js";
import { storeRegularWorkDays, storeRegularWorkTime, } from "./storage-data-methods.js";
import { stop } from "./stop.js";
// Buttons
export const startButton = document.getElementById("start-button");
export const stopButton = document.getElementById("stop-button");
export const regularWorkTimeButton = document.getElementById("regular-work-time-button");
export const regularWorkDaysButton = document.getElementById("regular-work-days-button");
// Event-Listener
regularWorkTimeButton?.addEventListener("click", storeRegularWorkTime);
regularWorkDaysButton?.addEventListener("click", storeRegularWorkDays);
startButton.addEventListener("click", start);
stopButton.addEventListener("click", stop);
// Inputs
export const workdayCheckboxes = document.querySelectorAll('input[type="checkbox"][name="work-days"]');
export const timeElement = document.getElementById("regular-work-time");
// Time-Elements
export const runningHour = document.getElementById("now-running-time-hour");
export const runningMinute = document.getElementById("now-running-time-minute");
export const runningSecond = document.getElementById("now-running-time-second");
export const saldoHour = document.getElementById("saldo-hour");
export const saldoMinute = document.getElementById("saldo-minute");
// Others
export const runningTitle = document.getElementById("now-running-title");
// Log-Elements
export const logContainer = document.getElementById("log-container");
