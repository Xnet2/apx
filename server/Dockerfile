# שירות שמציג את מסך הטלפון בדפדפן (ws-scrcpy) ולוח בעברית להתקנת אפליקציות
FROM node:16-bullseye
RUN apt-get update && apt-get install -y --no-install-recommends adb aapt unzip git python3 make g++ && rm -rf /var/lib/apt/lists/*
RUN git clone --depth 1 https://github.com/NetrisTV/ws-scrcpy.git /opt/ws-scrcpy \
 && cd /opt/ws-scrcpy && npm install && npm run dist && cd dist && npm install --omit=dev
COPY panel /opt/panel
COPY start.sh /opt/start.sh
CMD ["bash", "/opt/start.sh"]
