# Task List: Contractor Workflow Management Suite

Generated from: `prd-contractor-workflow-management.md`

## Relevant Files

- `app.py` - Main Flask application file, contains existing models and routes that need extension ✅ UPDATED: Added 5 new models + relationships (Project↔Photos/Documents/Tasks/Schedules, CrewMember↔Tasks/Schedules, Task↔Schedules)
- `requirements-backend.txt` - Backend dependencies, may need additional packages for file handling
- `index.html` - Main frontend template, needs new sections for dashboard and management features
- `script.js` - Frontend JavaScript logic, requires significant extensions for new functionality
- `styles.css` - CSS styling, needs new styles for dashboard widgets and mobile interfaces
- `models/analytics.py` - New file for analytics-related database models
- `models/media.py` - New file for photo and document management models  
- `models/crew.py` - New file for scheduling and crew management models
- `routes/analytics.py` - New API routes for analytics dashboard functionality
- `routes/media.py` - New API routes for photo/document upload and management
- `routes/crew.py` - New API routes for scheduling and crew management
- `static/js/dashboard.js` - New JavaScript for analytics dashboard functionality
- `static/js/media.js` - New JavaScript for photo/document management
- `static/js/scheduling.js` - New JavaScript for crew scheduling features
- `static/css/dashboard.css` - New CSS for analytics dashboard styling
- `static/css/mobile.css` - New CSS for mobile-optimized interfaces
- `templates/dashboard.html` - New template for analytics dashboard
- `templates/mobile/crew.html` - New mobile template for crew management
- `utils/file_handler.py` - New utility for handling file uploads and processing
- `utils/analytics_calculator.py` - New utility for analytics calculations
- `config/aws_config.py` - New configuration for AWS S3 integration
- `migrations/` - Database migration scripts for schema changes

### Notes

- Focus on extending existing Flask structure rather than rebuilding
- Prioritize mobile-first design for field worker interfaces
- Ensure backward compatibility with existing estimation functionality
- Test each feature independently before integration

## Tasks

- [ ] 1.0 **Database Schema & Backend Extensions**
  - [x] 1.1 Create new database models for analytics data (Photo, Document, CrewMember, Task, Schedule)
  - [x] 1.2 Add foreign key relationships between existing Project model and new models
  - [ ] 1.3 Create database migration scripts to upgrade existing database schema
  - [ ] 1.4 Add new API endpoints to app.py for analytics, media, and crew management
  - [ ] 1.5 Implement file upload handling with AWS S3 integration
  - [ ] 1.6 Add authentication/authorization for different user roles (owner, manager, crew)
  - [ ] 1.7 Create utility functions for data calculations and analytics processing
  - [ ] 1.8 Update requirements-backend.txt with new dependencies (boto3, pillow, etc.)

- [ ] 2.0 **Analytics Dashboard Implementation**
  - [ ] 2.1 Build backend analytics calculation functions (profit margins, cost variance, trends)
  - [ ] 2.2 Create REST API endpoints for dashboard data (/api/analytics/*)
  - [ ] 2.3 Design responsive dashboard HTML template with card-based layout
  - [ ] 2.4 Implement JavaScript charting library integration (Chart.js or similar)
  - [ ] 2.5 Create dashboard CSS with mobile-first responsive design
  - [ ] 2.6 Build profit margin analysis widgets with visual indicators
  - [ ] 2.7 Implement project performance comparison tools
  - [ ] 2.8 Add material cost trend analysis and alerting system
  - [ ] 2.9 Create exportable reports functionality (PDF/Excel)
  - [ ] 2.10 Implement dashboard data refresh and caching mechanisms

- [ ] 3.0 **Photo & Document Management System**
  - [ ] 3.1 Set up AWS S3 bucket configuration and access credentials
  - [ ] 3.2 Create Photo and Document database models with metadata fields
  - [ ] 3.3 Implement secure file upload API endpoints with validation
  - [ ] 3.4 Build mobile-optimized photo upload interface with GPS tagging
  - [ ] 3.5 Create photo organization system (by project, date, room, phase)
  - [ ] 3.6 Implement automatic photo resizing and thumbnail generation
  - [ ] 3.7 Build client-facing photo gallery with privacy controls
  - [ ] 3.8 Create document categorization system with OCR integration
  - [ ] 3.9 Implement search functionality for photos and documents
  - [ ] 3.10 Add automated client email notifications with photo updates
  - [ ] 3.11 Create before/after photo comparison interface
  - [ ] 3.12 Implement bulk photo upload and batch processing

- [ ] 4.0 **Material Management Enhancements**
  - [ ] 4.1 Extend Material model with inventory tracking fields
  - [ ] 4.2 Create MaterialUsage model to track actual vs estimated consumption
  - [ ] 4.3 Implement supplier API integration (Home Depot/Lowes) for real-time pricing
  - [ ] 4.4 Build material waste tracking and reporting system
  - [ ] 4.5 Create consolidated shopping list generator across multiple projects
  - [ ] 4.6 Implement material price change alerts and notifications
  - [ ] 4.7 Build supplier comparison and bulk purchase recommendation engine
  - [ ] 4.8 Create mobile-friendly material checklist and scanning interface
  - [ ] 4.9 Implement automatic estimate updates when material costs change
  - [ ] 4.10 Add material delivery scheduling and tracking features
  - [ ] 4.11 Create material cost trend analysis and forecasting
  - [ ] 4.12 Build inventory management dashboard with low-stock alerts

- [ ] 5.0 **Scheduling & Crew Management System**
  - [ ] 5.1 Create CrewMember, Task, and Schedule database models
  - [ ] 5.2 Build visual calendar interface for crew scheduling
  - [ ] 5.3 Implement task dependency management (prerequisite tasks)
  - [ ] 5.4 Create skill-based crew assignment system
  - [ ] 5.5 Build mobile crew app interface for schedule viewing
  - [ ] 5.6 Implement GPS-based crew check-in and location tracking
  - [ ] 5.7 Create automated client notification system for schedule changes
  - [ ] 5.8 Build task completion tracking with photo verification
  - [ ] 5.9 Implement equipment scheduling to prevent double-booking
  - [ ] 5.10 Create daily/weekly crew reporting and timesheet functionality
  - [ ] 5.11 Add weather integration for outdoor task rescheduling
  - [ ] 5.12 Build crew performance analytics and efficiency tracking
  - [ ] 5.13 Implement push notifications for mobile crew updates
  - [ ] 5.14 Create project timeline visualization with critical path analysis 