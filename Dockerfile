FROM node:20-alpine

# Set the working directory to /app
WORKDIR /app

# Copy package.json and package-lock.json to /app
COPY . .
RUN npm install -g @angular/cli
# Install dependencies
#RUN npm install -g npm@10.2.4
RUN npm install --legacy-peer-deps
# Copy the remaining app files to /app
#COPY . .
RUN npm i -g serve
# Build the app
RUN ng build  --prod
# Expose port 3000 for the container
EXPOSE 3000
# Start the app
CMD ["serve","-s","dist/triplover-backend"]