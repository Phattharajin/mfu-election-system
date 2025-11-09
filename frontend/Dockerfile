# -------- Build stage --------
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# สร้างไฟล์โปรดักชัน
RUN npm run build

# -------- Serve stage --------
FROM nginx:alpine
# คัดลอกไฟล์ build ไปยัง root ของ nginx
COPY --from=build /app/dist /usr/share/nginx/html
# คอนฟิก nginx (ด้านล่าง)
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
