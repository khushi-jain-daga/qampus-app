FROM python:3.12-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 QAMPUS_ENABLE_LOCAL_ACCOUNTS=0 QAMPUS_ENABLE_GENERATIVE_AI=false
COPY backend/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt && useradd --create-home --uid 10001 qampus
COPY --chown=qampus:qampus backend /app/backend
USER qampus
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD ["python","-c","import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health',timeout=3).close()"]
CMD ["python","-m","uvicorn","backend.main:app","--host","0.0.0.0","--port","8000","--no-proxy-headers"]
