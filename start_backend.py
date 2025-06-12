#!/usr/bin/env python3
"""
Startup script for the Remodeling Estimation Tool Backend
"""

import os
import sys
import subprocess

def check_dependencies():
    """Check if required packages are installed"""
    try:
        import flask
        import flask_sqlalchemy
        import flask_cors
        print("✓ All dependencies are installed")
        return True
    except ImportError as e:
        print(f"✗ Missing dependency: {e}")
        print("\nTo install dependencies, run:")
        print("pip install -r requirements-backend.txt")
        return False

def initialize_database():
    """Initialize the database with sample data"""
    print("Initializing database...")
    from app import app, db
    
    with app.app_context():
        db.create_all()
        print("✓ Database initialized")

def main():
    print("🔨 Remodeling Estimation Tool - Backend Launcher")
    print("=" * 50)
    
    # Check dependencies
    if not check_dependencies():
        sys.exit(1)
    
    # Initialize database
    try:
        initialize_database()
    except Exception as e:
        print(f"✗ Database initialization failed: {e}")
        sys.exit(1)
    
    print("\n🚀 Starting Flask server...")
    print("Frontend will be available at: http://localhost:5000")
    print("API endpoints available at: http://localhost:5000/api/")
    print("\nPress Ctrl+C to stop the server")
    print("-" * 50)
    
    # Start the Flask app
    try:
        from app import app
        app.run(debug=True, host='0.0.0.0', port=5000)
    except KeyboardInterrupt:
        print("\n\n👋 Server stopped. Goodbye!")
    except Exception as e:
        print(f"\n✗ Server failed to start: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main() 