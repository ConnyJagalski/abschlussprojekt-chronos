import { findLastLog, toggleStartStop, stopRunningInterval } from "./helper.js";
import { storeFullLog } from "./storage-data-methods.js";
import { runningHour, runningMinute, runningSecond, runningTitle } from "./dom-elements.js";
import { renderDayLogContainer } from "./render-loggs.js";
import { sumSaldo } from "./saldo.js";
export function stop() {
    const log = findLastLog();
    if (!log) {
        return;
    }
    ;
    log.stopLog();
    log.calcDurationMinutes();
    stopRunningInterval();
    toggleStartStop();
    storeFullLog();
    runningHour.textContent = "";
    runningMinute.textContent = "";
    runningSecond.textContent = "";
    runningTitle.hidden = true;
    renderDayLogContainer();
    sumSaldo();
}
;
