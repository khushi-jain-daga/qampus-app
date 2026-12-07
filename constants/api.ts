// Local development is the safe default; set EXPO_PUBLIC_QAMPUS_API_URL explicitly on a device.
const DEFAULT_API_URL = "http://127.0.0.1:8000";
export const QAMPUS_API_URL=(process.env.EXPO_PUBLIC_QAMPUS_API_URL||DEFAULT_API_URL).replace(/\/$/,"");
export function qampusApiUrl(path:string){return QAMPUS_API_URL+(path.startsWith("/")?path:"/"+path)}
export const qampusApiHeaders:Record<string,string>={"Content-Type":"application/json",...(/\.loca\.lt(?:\/|$)/i.test(QAMPUS_API_URL)?{"Bypass-Tunnel-Reminder":"true"}:{})};
