import { padTwo } from "./helper.js";
const dateElement = document.getElementById("current-date");
const hourElement = document.getElementById("current-hour");
const minuteElement = document.getElementById("current-minute");
const secondElement = document.getElementById("current-second");
let lastDateString = "";
function updateClock() {
    const now = new Date();
    const currentDate = now.toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
    if (dateElement && currentDate !== lastDateString) {
        dateElement.textContent = currentDate;
        lastDateString = currentDate;
    }
    if (hourElement)
        hourElement.textContent = padTwo(now.getHours());
    if (minuteElement)
        minuteElement.textContent = padTwo(now.getMinutes());
    if (secondElement)
        secondElement.textContent = padTwo(now.getSeconds());
}
;
export function initClock() {
    updateClock();
    setInterval(updateClock, 1000);
}
;
