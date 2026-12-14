import { initClock } from "./initial-date-time.js";
import * as data from "./classes.js";
import { initialRender } from "./initial-render.js";



initClock();

export const currentAppState = new data.AppState();

initialRender();