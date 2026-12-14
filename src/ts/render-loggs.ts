import { logContainer } from "./dom-elements.js";
import { currentAppState } from "./script.js";
import { DayLog, type LogCategory } from "./classes.js";
import { LOG_CATEGORIES } from "./classes.js";
import { changeLogReason, createElement, formatDateKey, formatFromMinutes, formatTimeStamp } from "./helper.js";


// local helpers

function createDurationSpans(totalMinutes: number, hourClass: string, minuteClass: string): [HTMLSpanElement, HTMLSpanElement] {
    const { hours, minutes } = formatFromMinutes(totalMinutes);
    const hourSpan = createElement("span", hourClass, `${hours}:`);
    const minuteSpan = createElement("span", minuteClass, minutes);
    return [hourSpan, minuteSpan];
};

function createOption(value: string, text: string, selected: boolean, disabled: boolean = false): HTMLOptionElement {
    const option = createElement("option", undefined, text);
    option.value = value;
    option.selected = selected;
    option.disabled = disabled;
    return option;
};

function calcTotalPauseMinutes(dayLog: DayLog): number {
    let pause = 0;

    for(let i = 0; i < dayLog.dailyLoggs.length - 1; i++) {
        const curr = dayLog.dailyLoggs[i];
        const prev = dayLog.dailyLoggs[i + 1];

        if(prev && curr && prev.timeStampEnd !== null) {
            pause += curr.timeStampStart - prev.timeStampEnd;
        };
    };

    return Math.floor(pause / 60000);
};

function createChevronSvg(): SVGSVGElement {
    const svgNS = "http://www.w3.org/2000/svg";

    const svg = document.createElementNS(svgNS, "svg");
    svg.classList.add("chevron");
    svg.setAttribute("width", "12");
    svg.setAttribute("height", "12");
    svg.setAttribute("viewBox", "0 0 12 12");
    svg.setAttribute("aria-hidden", "true");

    const polygon = document.createElementNS(svgNS, "polygon");
    polygon.setAttribute("points", "3,2 10,6 3,10");
    polygon.setAttribute("fill", "currentColor");

    svg.append(polygon);
    return svg;
};



// render functions

function renderHeaderTimes(header: HTMLElement, dayLog: DayLog) {
    const workMin = dayLog.dailyLoggs.reduce((sum, element) => sum + element.durationMinutes, 0);
    
    const pauseMin = calcTotalPauseMinutes(dayLog);

    const [hour, minute] = createDurationSpans(workMin, "log-head-work-hour", "log-head-work-minute");
    const pauseTitle = createElement("span", "log-head-pause", "Pause: ");
    const [pHour, pMinute] = createDurationSpans(pauseMin, "log-head-pause-hour", "log-head-pause-minute");

    header.append(hour, minute, " / ", pauseTitle, pHour, pMinute);
};


function renderHeader(summary: HTMLElement, dayLog: DayLog) {
    const header = createElement("header");
    let logHead = createElement("span", "log-head-work", `${dayLog.logReason} `)
    
    header.append(logHead);
    summary.append(header, createChevronSvg());

    if(dayLog.logReason === "Arbeit") {
        renderHeaderTimes(header, dayLog);
    };
};


function renderLogFooter(details: HTMLElement, dayLog: DayLog) {
    const footerContainer = createElement("footer", "log-footer");

    // select

    const logReasonSelect = createElement(
      "select",
      "logging-reason-dropdown",
    );
    logReasonSelect.setAttribute("aria-label", "Loggrund auswählen");
    logReasonSelect.setAttribute("name", "logging-reason");

    // placeholder

    const hasValidReason = LOG_CATEGORIES.includes(dayLog.logReason as LogCategory);

    logReasonSelect.append(createOption("", "Loggrund wählen: ", !hasValidReason, true))

    // options

    for(const category of LOG_CATEGORIES) {
        logReasonSelect.append(createOption(category, category, category === dayLog.logReason));
    };

    // log-category-button

    const reasonButton = createElement("button", undefined, "speichern");
    reasonButton.setAttribute("type", "button");
    reasonButton.addEventListener("click", () => {
        const selectedValue = logReasonSelect.value as LogCategory;
        if(!LOG_CATEGORIES.includes(selectedValue)) {
            return;
        };
        changeLogReason(dayLog, selectedValue);
    });

    footerContainer.append(logReasonSelect, reasonButton);
    details.append(footerContainer);
};


function renderLogMain(details: HTMLElement, dayLog: DayLog) {
    const logBody = createElement("main", "log-body");

    for(let i = 0; i < dayLog.dailyLoggs.length; i++) {
        const currentLog = dayLog.dailyLoggs[i];
        const followingLog = dayLog.dailyLoggs[i + 1];

        if(!currentLog) continue;

        const singleLogContainer = createElement("section", "single-log");
        const title = createElement("span", "single-log-reason", "Arbeit");
        const timeContainer = createElement("span", "single-log-time-container");

        const startTime = createElement("span", "single-log-time-start", `${formatTimeStamp(currentLog.timeStampStart)} - `);
        const stopText = currentLog.timeStampEnd ? `${formatTimeStamp(currentLog.timeStampEnd)} = ` : "laufend = ";
        const stopTime = createElement("span", "single-log-time-stop", stopText);
        const { hours, minutes } = formatFromMinutes(currentLog.durationMinutes);
        const timeDiff = createElement("span", "single-log-time-diff", `${hours}:${minutes}`);

        timeContainer.append(startTime, stopTime, timeDiff);
        singleLogContainer.append(title, timeContainer);
        logBody.append(singleLogContainer);

        if(followingLog?.timeStampEnd) {
            const pauseMinutes = Math.floor((currentLog.timeStampStart - followingLog.timeStampEnd) / 60000);
            const pauseDuration = formatFromMinutes(pauseMinutes);
            const pauseLog = createElement("section", "single-log");
            const pauseLogReason = createElement("span", undefined, "Pause");
            const pauseTime = createElement(
              "span",
              undefined,
              `${pauseDuration.hours}:${pauseDuration.minutes}`,
            );

            pauseLog.append(pauseLogReason, pauseTime);
            logBody.append(pauseLog);
        };
    };

    details.append(logBody);
};


export function renderDayLogContainer() {
    if(!logContainer) return;
    logContainer.textContent = "";

    const todayKey = formatDateKey();

    currentAppState.currentStorageLoggs.forEach((dayLog) => {
        const details = createElement("details", "day-log");
        const isToday = dayLog.dateKey === todayKey;

        const summary = createElement("summary", "log-head", isToday ? "Heute: " : dayLog.dateKey);

        if(isToday) details.open = true;

        details.append(summary);

        renderHeader(summary, dayLog);
        renderLogMain(details, dayLog);
        renderLogFooter(details, dayLog);

        logContainer?.append(details);
    })
};