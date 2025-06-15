# Complete Estimator Tool

A professional remodeling estimation and project management tool combining a robust Flask backend with a modern React frontend.

## Features

### Core Estimation
- Project Estimation: Create detailed project estimates with line items
- Material Cost Tracking: Track and update material prices with history
- Cost Variance Analysis: Compare estimated vs actual costs
- Real-time Dashboard: KPIs, trends, and project analytics

### Workflow Management
- Photo Management: Upload and organize project photos by phase
- Document Storage: Store permits, contracts, warranties with OCR
- Task Scheduling: Create and track project tasks with dependencies
- Crew Management: Manage crew members, skills, and schedules
- GPS Check-in/out: Track crew location and hours

### Integration
- n8n Workflow: Integrate with n8n for advanced automation
- API-First Design: RESTful API for all operations
- Real-time Updates: Modern React frontend with live data

## Tech Stack

- Backend: Python Flask, SQLAlchemy, SQLite
- Frontend: React, TypeScript, Tailwind CSS, shadcn/ui
- Charts: Recharts for data visualization
- State Management: TanStack Query (React Query)

## Quick Start

### Option 1: Automated Setup (Recommended)
```bash
# Make the script executable
chmod +x setup_and_run.sh

# Run the setup script
./setup_and_run.sh
```

This will:
1. Install all dependencies
2. Start the Flask backend on http://localhost:5002
3. Start the React frontend on http://localhost:5173

### Option 2: Manual Setup

#### Backend Setup
```bash
# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements-backend.txt

# Run the backend
python app.py
```

#### Frontend Setup
```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:5002" > .env

# Run the development server
npm run dev
```

## API Endpoints

### Projects
- GET /api/projects - List all projects
- POST /api/projects - Create new project
- GET /api/projects/:id - Get project details
- PUT /api/projects/:id - Update project

### Materials
- GET /api/materials - List all materials
- POST /api/materials - Add new material
- PUT /api/materials/:id - Update material/price

### Analytics
- GET /api/dashboard - Dashboard statistics
- GET /api/analytics/cost-accuracy - Cost variance analysis

### n8n Integration
- POST /api/n8n/trigger-estimate - Trigger estimation workflow
- POST /api/n8n/estimate - Receive completed estimate
- POST /api/n8n/material-prices - Update material prices 