// Old V1.0 saves did not distinguish manual and automatic appearance. Adopt the
// requested device-following default without changing any other stored settings.
export const THEMES=['system','light','dark'];
export function migrateSettings(settings={}) {
  const {dark,...rest}=settings;
  return {...rest,theme:THEMES.includes(rest.theme)?rest.theme:'system'};
}
export function resolveTheme(preference,deviceDark) {
  return preference==='dark'||(preference!=='light'&&deviceDark)?'dark':'light';
}
