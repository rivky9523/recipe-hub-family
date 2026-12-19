# שלב 1: בניית אפליקציית React
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json ./
# בסביבות עם proxy ארגוני (self-signed CA) ה-container לא סומך על התעודה.
# מכבים אימות TLS ל-npm רק בשלב הבנייה כדי לאפשר הורדת חבילות.
RUN npm config set strict-ssl false && npm install
COPY . .
RUN npm run build

# שלב 2: הגשה סטטית עם nginx (שגם מעביר /api ו-/auth ל-security-service)
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
