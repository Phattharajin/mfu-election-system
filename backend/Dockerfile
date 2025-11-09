# -------- Build stage (install deps) --------
FROM node:20-alpine AS deps
WORKDIR /app
# ติดตั้ง dependency แบบ reproducible
COPY package*.json ./
RUN npm ci --only=production

# -------- Runtime stage --------
FROM node:20-alpine AS runner
ENV NODE_ENV=production
WORKDIR /app
# คัดลอก node_modules ที่ติดตั้งแล้ว
COPY --from=deps /app/node_modules ./node_modules
# คัดลอกซอร์สทั้งหมด (ปรับให้ตรงกับโปรเจ็กต์)
COPY . .
# เปิดพอร์ตแอป (ภายในคอนเทนเนอร์)
EXPOSE 8020
# เริ่มแอป (ปรับคำสั่งถ้าใช้ไฟล์อื่นแทน server.js)
CMD ["node", "server.js"]
