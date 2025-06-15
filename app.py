from flask import Flask, request, jsonify, render_template_string
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime
import json
import os
import requests

app = Flask(__name__, static_folder='frontend/dist', static_url_path='/app')
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///remodeling_estimates.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
CORS(app)

db = SQLAlchemy(app)

# Database Models
class Material(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), nullable=False)  # 'lumber', 'flooring', 'fixtures', etc.
    unit = db.Column(db.String(20), nullable=False)  # 'sq ft', 'each', 'linear ft', etc.
    current_price = db.Column(db.Float, nullable=False)
    supplier = db.Column(db.String(100))
    description = db.Column(db.Text)
    last_updated = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'category': self.category,
            'unit': self.unit,
            'current_price': self.current_price,
            'supplier': self.supplier,
            'description': self.description,
            'last_updated': self.last_updated.isoformat()
        }

class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    client_name = db.Column(db.String(100))
    client_email = db.Column(db.String(100))
    client_phone = db.Column(db.String(20))
    project_type = db.Column(db.String(50), nullable=False)
    square_footage = db.Column(db.Float)
    estimated_timeline = db.Column(db.Integer)  # weeks
    actual_timeline = db.Column(db.Integer)  # weeks
    status = db.Column(db.String(20), default='estimated')  # 'estimated', 'approved', 'in_progress', 'completed'
    estimated_total = db.Column(db.Float)
    actual_total = db.Column(db.Float)
    created_date = db.Column(db.DateTime, default=datetime.utcnow)
    start_date = db.Column(db.DateTime)
    completion_date = db.Column(db.DateTime)
    notes = db.Column(db.Text)
    
    # Relationships
    line_items = db.relationship('ProjectLineItem', backref='project', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'client_name': self.client_name,
            'client_email': self.client_email,
            'client_phone': self.client_phone,
            'project_type': self.project_type,
            'square_footage': self.square_footage,
            'estimated_timeline': self.estimated_timeline,
            'actual_timeline': self.actual_timeline,
            'status': self.status,
            'estimated_total': self.estimated_total,
            'actual_total': self.actual_total,
            'created_date': self.created_date.isoformat(),
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'completion_date': self.completion_date.isoformat() if self.completion_date else None,
            'notes': self.notes,
            'line_items': [item.to_dict() for item in self.line_items]
        }

class ProjectLineItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable=False)
    category = db.Column(db.String(20), nullable=False)  # 'materials', 'labor', 'equipment'
    description = db.Column(db.String(200), nullable=False)
    quantity = db.Column(db.Float, nullable=False)
    unit_price = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    material_id = db.Column(db.Integer, db.ForeignKey('material.id'))  # Optional link to materials table
    
    def to_dict(self):
        return {
            'id': self.id,
            'category': self.category,
            'description': self.description,
            'quantity': self.quantity,
            'unit_price': self.unit_price,
            'total_price': self.total_price,
            'material_id': self.material_id
        }

class PriceHistory(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    material_id = db.Column(db.Integer, db.ForeignKey('material.id'), nullable=False)
    price = db.Column(db.Float, nullable=False)
    date_recorded = db.Column(db.DateTime, default=datetime.utcnow)
    supplier = db.Column(db.String(100))
    
    def to_dict(self):
        return {
            'id': self.id,
            'material_id': self.material_id,
            'price': self.price,
            'date_recorded': self.date_recorded.isoformat(),
            'supplier': self.supplier
        }

# Static file routes
@app.route('/')
def index():
    return render_template_string(open('index.html').read())

@app.route('/styles.css')
def styles():
    response = app.response_class(
        response=open('styles.css').read(),
        status=200,
        mimetype='text/css'
    )
    return response

@app.route('/script.js')
def scripts():
    response = app.response_class(
        response=open('script.js').read(),
        status=200,
        mimetype='application/javascript'
    )
    return response

# Serve React app
@app.route('/app/')
@app.route('/app/<path:path>')
def serve_react(path='index.html'):
    return app.send_static_file(path)

@app.route('/api/materials', methods=['GET'])
def get_materials():
    materials = Material.query.all()
    return jsonify([material.to_dict() for material in materials])

@app.route('/api/materials', methods=['POST'])
def create_material():
    data = request.json
    material = Material(
        name=data['name'],
        category=data['category'],
        unit=data['unit'],
        current_price=data['current_price'],
        supplier=data.get('supplier'),
        description=data.get('description')
    )
    db.session.add(material)
    db.session.commit()
    return jsonify(material.to_dict()), 201

@app.route('/api/materials/<int:material_id>', methods=['PUT'])
def update_material(material_id):
    material = Material.query.get_or_404(material_id)
    data = request.json
    
    # Store price history if price changed
    if material.current_price != data.get('current_price', material.current_price):
        price_history = PriceHistory(
            material_id=material.id,
            price=material.current_price,
            supplier=material.supplier
        )
        db.session.add(price_history)
    
    # Update material
    material.name = data.get('name', material.name)
    material.category = data.get('category', material.category)
    material.unit = data.get('unit', material.unit)
    material.current_price = data.get('current_price', material.current_price)
    material.supplier = data.get('supplier', material.supplier)
    material.description = data.get('description', material.description)
    material.last_updated = datetime.utcnow()
    
    db.session.commit()
    return jsonify(material.to_dict())

@app.route('/api/projects', methods=['GET'])
def get_projects():
    projects = Project.query.order_by(Project.created_date.desc()).all()
    return jsonify([project.to_dict() for project in projects])

@app.route('/api/projects', methods=['POST'])
def create_project():
    try:
        data = request.json
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Validate required fields
        if not data.get('name'):
            return jsonify({'error': 'Project name is required'}), 400
        if not data.get('project_type'):
            return jsonify({'error': 'Project type is required'}), 400
        
        project = Project(
            name=data['name'],
            client_name=data.get('client_name'),
            client_email=data.get('client_email'),
            client_phone=data.get('client_phone'),
            project_type=data['project_type'],
            square_footage=data.get('square_footage'),
            estimated_timeline=data.get('estimated_timeline'),
            estimated_total=data.get('estimated_total'),
            notes=data.get('notes')
        )
        
        db.session.add(project)
        db.session.flush()  # Get the project ID
        
        # Add line items
        line_items_data = data.get('line_items', [])
        for i, item_data in enumerate(line_items_data):
            try:
                # Handle both 'price' and 'unit_price' field names for compatibility
                unit_price = item_data.get('unit_price', item_data.get('price', 0))
                quantity = item_data.get('quantity', 0)
                
                line_item = ProjectLineItem(
                    project_id=project.id,
                    category=item_data.get('category', 'materials'),
                    description=item_data.get('description', ''),
                    quantity=quantity,
                    unit_price=unit_price,
                    total_price=quantity * unit_price,
                    material_id=item_data.get('material_id')
                )
                db.session.add(line_item)
            except Exception as e:
                db.session.rollback()
                return jsonify({'error': f'Error processing line item {i+1}: {str(e)}'}), 400
        
        db.session.commit()
        return jsonify(project.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to create project: {str(e)}'}), 500

@app.route('/api/projects/<int:project_id>', methods=['GET'])
def get_project(project_id):
    project = Project.query.get_or_404(project_id)
    return jsonify(project.to_dict())

@app.route('/api/projects/<int:project_id>', methods=['PUT'])
def update_project(project_id):
    project = Project.query.get_or_404(project_id)
    data = request.json
    
    # Update project fields
    for field in ['name', 'client_name', 'client_email', 'client_phone', 'project_type', 
                  'square_footage', 'estimated_timeline', 'actual_timeline', 'status', 
                  'estimated_total', 'actual_total', 'notes']:
        if field in data:
            setattr(project, field, data[field])
    
    # Update dates
    if 'start_date' in data and data['start_date']:
        project.start_date = datetime.fromisoformat(data['start_date'])
    if 'completion_date' in data and data['completion_date']:
        project.completion_date = datetime.fromisoformat(data['completion_date'])
    
    db.session.commit()
    return jsonify(project.to_dict())

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    # Get summary statistics
    total_projects = Project.query.count()
    active_projects = Project.query.filter(Project.status.in_(['approved', 'in_progress'])).count()
    completed_projects = Project.query.filter_by(status='completed').count()
    
    # Calculate average project values
    avg_estimate = db.session.query(db.func.avg(Project.estimated_total)).scalar() or 0
    
    # Get recent projects
    recent_projects = Project.query.order_by(Project.created_date.desc()).limit(5).all()
    
    return jsonify({
        'total_projects': total_projects,
        'active_projects': active_projects,
        'completed_projects': completed_projects,
        'average_estimate': round(avg_estimate, 2),
        'recent_projects': [project.to_dict() for project in recent_projects]
    })

# N8N WORKFLOW INTEGRATION ENDPOINTS

@app.route('/api/n8n/estimate', methods=['POST'])
def receive_n8n_estimate():
    """Receive completed estimate from n8n workflow"""
    try:
        data = request.json
        
        # Extract estimate data from n8n workflow
        estimate_data = data.get('estimate', {})
        project_details = estimate_data.get('projectDetails', {})
        cost_breakdown = estimate_data.get('costBreakdown', {})
        totals = estimate_data.get('totals', {})
        
        # Create project in our database
        project = Project(
            name=f"{project_details.get('projectType', 'Unknown')} - {project_details.get('clientName', 'Client')}",
            client_name=project_details.get('clientName'),
            client_email=project_details.get('clientEmail'),
            client_phone=project_details.get('clientPhone'),
            project_type=project_details.get('projectType'),
            square_footage=project_details.get('squareFootage'),
            estimated_timeline=estimate_data.get('timeline', {}).get('estimatedWeeks'),
            estimated_total=totals.get('finalTotal'),
            status='n8n_generated',
            notes=f"Generated by n8n workflow. Estimation ID: {estimate_data.get('estimationId')}"
        )
        
        db.session.add(project)
        db.session.flush()
        
        # Add detailed line items from n8n breakdown
        # Materials
        materials = cost_breakdown.get('materials', {})
        for material_type, cost in materials.items():
            if cost > 0:
                line_item = ProjectLineItem(
                    project_id=project.id,
                    category='materials',
                    description=f"{material_type.title()} Materials",
                    quantity=1,
                    unit_price=cost,
                    total_price=cost
                )
                db.session.add(line_item)
        
        # Labor
        labor = cost_breakdown.get('labor', {})
        if labor.get('total', 0) > 0:
            line_item = ProjectLineItem(
                project_id=project.id,
                category='labor',
                description=f"Labor ({labor.get('hours', 0)} hours)",
                quantity=labor.get('hours', 0),
                unit_price=labor.get('rate', 0),
                total_price=labor.get('total', 0)
            )
            db.session.add(line_item)
        
        # Equipment
        if cost_breakdown.get('equipment', 0) > 0:
            line_item = ProjectLineItem(
                project_id=project.id,
                category='equipment',
                description="Equipment & Tools",
                quantity=1,
                unit_price=cost_breakdown.get('equipment', 0),
                total_price=cost_breakdown.get('equipment', 0)
            )
            db.session.add(line_item)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'project_id': project.id,
            'message': 'Estimate successfully imported from n8n workflow'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to import n8n estimate: {str(e)}'}), 500

@app.route('/api/n8n/material-prices', methods=['POST'])
def update_material_prices():
    """Receive material price updates from n8n workflow"""
    try:
        data = request.json
        prices = data.get('prices', {})
        
        updated_count = 0
        for material_name, price_info in prices.items():
            # Find existing material or create new one
            material = Material.query.filter_by(name=material_name).first()
            
            if material:
                # Store price history
                if material.current_price != price_info.get('price'):
                    price_history = PriceHistory(
                        material_id=material.id,
                        price=material.current_price,
                        supplier=material.supplier
                    )
                    db.session.add(price_history)
                
                # Update current price
                material.current_price = price_info.get('price')
                material.supplier = price_info.get('supplier', material.supplier)
                material.last_updated = datetime.utcnow()
                updated_count += 1
            else:
                # Create new material
                material = Material(
                    name=material_name,
                    category=price_info.get('category', 'general'),
                    unit=price_info.get('unit', 'each'),
                    current_price=price_info.get('price'),
                    supplier=price_info.get('supplier'),
                    description=f"Auto-imported from n8n workflow"
                )
                db.session.add(material)
                updated_count += 1
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'updated_materials': updated_count,
            'message': 'Material prices updated successfully'
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to update material prices: {str(e)}'}), 500

@app.route('/api/n8n/project-completion', methods=['POST'])
def record_project_completion():
    """Receive project completion data for historical analysis"""
    try:
        data = request.json
        
        project_id = data.get('project_id')
        actual_costs = data.get('actual_costs', {})
        actual_timeline = data.get('actual_timeline_weeks')
        
        project = Project.query.get(project_id)
        if not project:
            return jsonify({'error': 'Project not found'}), 404
        
        # Update project with actual data
        project.actual_total = actual_costs.get('total')
        project.actual_timeline = actual_timeline
        project.status = 'completed'
        project.completion_date = datetime.utcnow()
        
        # Store detailed actual costs as notes for analysis
        project.notes = (project.notes or '') + f"\n\nActual Costs: {json.dumps(actual_costs)}"
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Project completion data recorded'
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to record completion: {str(e)}'}), 500

@app.route('/api/n8n/trigger-estimate', methods=['POST'])
def trigger_n8n_estimate():
    """Trigger n8n workflow with project data from our frontend"""
    try:
        data = request.json
        
        # Your n8n webhook URL (replace with actual URL)
        n8n_webhook_url = "https://your-n8n-instance.com/webhook/estimation-request"
        
        # Format data for n8n workflow
        workflow_data = {
            'projectType': data.get('project_type'),
            'squareFootage': data.get('square_footage'),
            'clientName': data.get('client_name', 'Manual Entry'),
            'clientEmail': data.get('client_email'),
            'address': data.get('address'),
            'timeline': data.get('estimated_timeline'),
            'preferences': data.get('material_preferences', {}),
            'source': 'frontend_tool'
        }
        
        # Send to n8n workflow
        response = requests.post(n8n_webhook_url, json=workflow_data, timeout=30)
        
        if response.status_code == 200:
            return jsonify({
                'success': True,
                'message': 'Advanced estimation workflow triggered',
                'workflow_response': response.json()
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Failed to trigger n8n workflow'
            }), 500
            
    except Exception as e:
        return jsonify({'error': f'Failed to trigger workflow: {str(e)}'}), 500

# ENHANCED ANALYTICS FOR N8N INTEGRATION

@app.route('/api/analytics/cost-accuracy', methods=['GET'])
def get_cost_accuracy():
    """Analyze estimation accuracy for n8n workflow improvement"""
    completed_projects = Project.query.filter(
        Project.status == 'completed',
        Project.estimated_total.isnot(None),
        Project.actual_total.isnot(None)
    ).all()
    
    accuracy_data = []
    for project in completed_projects:
        variance = ((project.actual_total - project.estimated_total) / project.estimated_total) * 100
        accuracy_data.append({
            'project_type': project.project_type,
            'estimated': project.estimated_total,
            'actual': project.actual_total,
            'variance_percent': round(variance, 2),
            'square_footage': project.square_footage
        })
    
    # Calculate averages by project type
    type_averages = {}
    for project in accuracy_data:
        proj_type = project['project_type']
        if proj_type not in type_averages:
            type_averages[proj_type] = {'variances': [], 'count': 0}
        type_averages[proj_type]['variances'].append(project['variance_percent'])
        type_averages[proj_type]['count'] += 1
    
    for proj_type in type_averages:
        variances = type_averages[proj_type]['variances']
        type_averages[proj_type]['avg_variance'] = sum(variances) / len(variances) if variances else 0
        type_averages[proj_type]['accuracy_trend'] = 'improving' if len(variances) > 2 and variances[-1] < variances[0] else 'stable'
    
    return jsonify({
        'projects_analyzed': len(accuracy_data),
        'individual_projects': accuracy_data,
        'type_averages': type_averages,
        'overall_avg_variance': sum([p['variance_percent'] for p in accuracy_data]) / len(accuracy_data) if accuracy_data else 0
    })

# Initialize database function
def initialize_database():
    """Initialize database and add sample data if needed"""
    db.create_all()
    
    # Add sample materials if database is empty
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
        
        for material in sample_materials:
            db.session.add(material)
        db.session.commit()
        print("✅ Sample materials added to database")

if __name__ == '__main__':
    with app.app_context():
        initialize_database()
        print("🚀 Starting Flask server on http://localhost:5001")
    app.run(debug=True, host='0.0.0.0', port=5001) 