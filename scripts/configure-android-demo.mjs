import {readFileSync,writeFileSync} from "node:fs";
const path="android/app/src/main/AndroidManifest.xml";
const original=readFileSync(path,"utf8");
if(!/<application\b/.test(original))throw Error("Android application manifest missing");
// This standalone prototype intentionally supports a private, trusted Wi-Fi backend.
// Do not use cleartext HTTP for real student records or production deployments.
const patched=original.replace(/<application\b([^>]*?)>/s,(_,attrs)=>"<application"+attrs.replace(/\s+android:usesCleartextTraffic="[^"]*"/g,"")+' android:usesCleartextTraffic="true">');
writeFileSync(path,patched);
console.log("Configured trusted-LAN HTTP demo access in Android manifest");
