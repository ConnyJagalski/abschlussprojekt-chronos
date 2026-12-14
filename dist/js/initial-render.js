import { timeElement, workdayCheckboxes } from "./dom-elements.js";
import { currentAppState } from "./script.js";
import { findLastLog, toggleStartStop } from "./helper.js";
import { renderDayLogContainer } from "./render-loggs.js";
import { sumSaldo } from "./saldo.js";
export function initialRender() {
    const config = currentAppState.currentUserConfig;
    timeElement.value = String(config.workMinutes / 60);
    workdayCheckboxes.forEach((checkbox) => {
        checkbox.checked = config.workDays.includes(checkbox.value);
    });
    findLastLog();
    renderDayLogContainer();
    sumSaldo();
    toggleStartStop();
}
;
