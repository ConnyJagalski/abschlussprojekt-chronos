import { SingleLog } from "./classes.js";
import { storeFullLog } from "./storage-data-methods.js";
import { initLogs, findLastLog } from "./helper.js";
import { existingLoggs, todayKey, todayLog } from "./helper.js";
import { renderDayLogContainer } from "./render-loggs.js";


export function start() {
    initLogs();

    const singleStamp = new SingleLog();
    
    if(!existingLoggs.find(log => log.dateKey === todayKey)) {
        existingLoggs.push(todayLog);
    };

    todayLog.addSingleLog(singleStamp);

    findLastLog();

    storeFullLog();

    renderDayLogContainer();
}