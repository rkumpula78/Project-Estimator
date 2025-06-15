#!/bin/bash

echo "🏗️  Setting up the Complete Estimator Tool"
echo "========================================"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo -e "${BLUE}Checking prerequisites...${NC}"

if ! command_exists python3; then
    echo -e "${RED}❌ Python 3 is not installed${NC}"
    exit 1
fi

if ! command_exists npm; then
    echo -e "${RED}❌ npm is not installed. Please install Node.js${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Prerequisites checked${NC}"

# Setup backend
echo -e "\n${BLUE}Setting up Flask backend...${NC}"
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi

source venv/bin/activate
pip install -r requirements-backend.txt
echo -e "${GREEN}✅ Backend dependencies installed${NC}"

# Setup frontend
echo -e "\n${BLUE}Setting up React frontend...${NC}"
cd frontend
npm install
echo -e "${GREEN}✅ Frontend dependencies installed${NC}"

# Create .env file for React if it doesn't exist
if [ ! -f ".env" ]; then
    echo "VITE_API_URL=http://localhost:5002" > .env
    echo -e "${GREEN}✅ Created frontend .env file${NC}"
fi

cd ..

# Start both servers
echo -e "\n${GREEN}🚀 Starting the application...${NC}"
echo -e "${BLUE}Backend will run on: http://localhost:5002${NC}"
echo -e "${BLUE}Frontend will run on: http://localhost:5173${NC}"
echo -e "\n${BLUE}Press Ctrl+C to stop both servers${NC}\n"

# Function to kill both processes on exit
cleanup() {
    echo -e "\n${BLUE}Stopping servers...${NC}"
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit
}

trap cleanup INT

# Start backend
source venv/bin/activate
python app.py &
BACKEND_PID=$!

# Wait a bit for backend to start
sleep 3

# Start frontend
cd frontend
npm run dev &
FRONTEND_PID=$!

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID 