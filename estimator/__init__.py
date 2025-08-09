from flask import Flask, render_template_string
from flask_cors import CORS
from .models import db, Material
from .routes import materials_bp, projects_bp, n8n_bp, analytics_bp, media_bp, tasks_bp, crew_bp
import os


def create_app():
    app = Flask(__name__, 
                static_folder='../frontend/dist',
                static_url_path='')
    
    # Create upload directories
    os.makedirs(os.path.join('uploads', 'photos'), exist_ok=True)
    os.makedirs(os.path.join('uploads', 'documents'), exist_ok=True)

    # Configuration
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///remodeling_estimates.db'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Enable CORS for development
    CORS(app, resources={r"/api/*": {"origins": ["http://localhost:5173", "http://localhost:5174"]}})
    
    # Initialize extensions
    db.init_app(app)
    
    # Register blueprints
    app.register_blueprint(projects_bp, url_prefix='/api')
    app.register_blueprint(materials_bp, url_prefix='/api')
    app.register_blueprint(n8n_bp, url_prefix='/api/n8n')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    app.register_blueprint(media_bp, url_prefix='/api')
    app.register_blueprint(tasks_bp, url_prefix='/api')
    app.register_blueprint(crew_bp, url_prefix='/api')
    
    # Serve React app
    @app.route('/')
    @app.route('/<path:path>')
    def serve_react_app(path=''):
        # In production, serve the built React app
        if os.path.exists(os.path.join(app.static_folder, 'index.html')):
            return app.send_static_file('index.html')
        # In development, show a message
        return '''
        <div style="text-align: center; padding: 50px; font-family: Arial;">
            <h1>React Frontend Not Built</h1>
            <p>To build the React frontend, run:</p>
            <pre style="background: #f0f0f0; padding: 10px; display: inline-block;">
cd frontend
npm install
npm run build
            </pre>
            <p>For development, run the React dev server:</p>
            <pre style="background: #f0f0f0; padding: 10px; display: inline-block;">
cd frontend
npm install
npm run dev
            </pre>
        </div>
        '''

    @app.route('/styles.css')
    def styles():
        return app.response_class(response=open('styles.css').read(), status=200, mimetype='text/css')

    @app.route('/script.js')
    def scripts():
        return app.response_class(response=open('script.js').read(), status=200, mimetype='application/javascript')

    return app


def initialize_database():
    db.create_all()
    if Material.query.count() == 0:
        sample_materials = [
            Material(name='2x4 Lumber', category='lumber', unit='linear ft', current_price=3.50, supplier='Home Depot'),
            Material(name='Drywall 1/2"', category='drywall', unit='sq ft', current_price=1.25, supplier='Lowes'),
            Material(name='Hardwood Flooring', category='flooring', unit='sq ft', current_price=8.50, supplier='Floor & Decor'),
            Material(name='Kitchen Cabinet', category='cabinets', unit='linear ft', current_price=250.00, supplier='Cabinet Plus'),
            Material(name='Quartz Countertop', category='countertops', unit='sq ft', current_price=75.00, supplier='Stone Works'),
            Material(name='Ceramic Tile', category='tile', unit='sq ft', current_price=4.25, supplier='Tile Shop'),
            Material(name='Interior Paint', category='paint', unit='gallon', current_price=45.00, supplier='Sherwin Williams'),
            Material(name='Plumbing Fixtures', category='plumbing', unit='each', current_price=350.00, supplier='Ferguson')
        ]
        for m in sample_materials:
            db.session.add(m)
        db.session.commit()

