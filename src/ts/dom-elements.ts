import { start } from "./start.js";
import {
  storeRegularWorkDays,
  storeRegularWorkTime,
} from "./storage-data-methods.js";
import { stop } from "./stop.js";


// Buttons

export const startButton = document.getElementById(
  "start-button",
) as HTMLButtonElement;
export const stopButton = document.getElementById(
  "stop-button",
) as HTMLButtonElement;
export const regularWorkTimeButton = document.getElementById(
  "regular-work-time-button",
) as HTMLButtonElement;
export const regularWorkDaysButton = document.getElementById(
  "regular-work-days-button",
) as HTMLButtonElement;


// Event-Listener

regularWorkTimeButton?.addEventListener("click", storeRegularWorkTime);
regularWorkDaysButton?.addEventListener("click", storeRegularWorkDays);
startButton.addEventListener("click", start);
stopButton.addEventListener("click", stop);


// Inputs

export const workdayCheckboxes = document.querySelectorAll<HTMLInputElement>(
  'input[type="checkbox"][name="work-days"]',
);
export const timeElement = document.getElementById(
  "regular-work-time",
) as HTMLInputElement;


// Time-Elements

export const runningHour = document.getElementById("now-running-time-hour") as HTMLElement;
export const runningMinute = document.getElementById("now-running-time-minute") as HTMLElement;
export const runningSecond = document.getElementById("now-running-time-second") as HTMLElement;

export const saldoHour = document.getElementById("saldo-hour") as HTMLElement;
export const saldoMinute = document.getElementById("saldo-minute") as HTMLElement;


// Others

export const runningTitle = document.getElementById(
  "now-running-title",
) as HTMLElement;


// Log-Elements

export const logContainer = document.getElementById("log-container");