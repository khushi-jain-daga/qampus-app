"""Serve only the owner-provided campus video from ignored local data."""
from pathlib import Path
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, HTMLResponse

router = APIRouter()
MEDIA = Path(__file__).resolve().parent.parent / "local_data" / "campus-loop.mp4"

@router.get("/api/media/campus")
def campus_media_status():
    return {"available": MEDIA.is_file(), "format": "video/mp4"}

@router.get("/api/media/campus-loop.mp4")
def campus_video():
    if not MEDIA.is_file():
        raise HTTPException(404, "Local campus film not configured")
    return FileResponse(MEDIA, media_type="video/mp4", headers={"Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff"})

@router.get("/api/media/campus-player", response_class=HTMLResponse)
def campus_player():
    if not MEDIA.is_file():
        raise HTTPException(404, "Local campus film not configured")
    return HTMLResponse("""<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;overflow:hidden;background:#101724}video{width:100%;height:100%;object-fit:cover;display:block}</style></head><body><video id="film" muted autoplay loop playsinline preload="metadata" src="/api/media/campus-loop.mp4"></video><script>const v=document.getElementById('film');v.muted=true;v.play().catch(()=>{});v.addEventListener('error',()=>window.ReactNativeWebView?.postMessage('media-error'));document.addEventListener('visibilitychange',()=>{if(document.hidden)v.pause();else v.play().catch(()=>{})})</script></body></html>""", headers={"Cache-Control":"no-store","Content-Security-Policy":"default-src 'none'; media-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'none'","X-Content-Type-Options":"nosniff"})
