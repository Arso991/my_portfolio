/** Heavy images may come ahead of time, unless the visitor asked the browser to save data. */
export const shouldPreload = (nav: { connection?: { saveData?: boolean } }): boolean => !nav.connection?.saveData;
