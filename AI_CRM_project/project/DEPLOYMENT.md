# Deployment Guide

## 🌐 Deploy to GitHub Pages

1. **Build the project**
```bash
npm run build
```

2. **Deploy to GitHub Pages**
```bash
# Install gh-pages if not already installed
npm install -g gh-pages

# Deploy
gh-pages -d dist
```

## 🚀 Deploy to Vercel

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Deploy**
```bash
vercel --prod
```

## 📦 Deploy to Netlify

1. **Build the project**
```bash
npm run build
```

2. **Drag and drop the `dist` folder** to Netlify's deploy interface

## 🐳 Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "3000"]
```

## Environment Variables

No environment variables required - the app uses mock data and client-side AI algorithms.