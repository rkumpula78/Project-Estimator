from flask import Blueprint, request, jsonify
from ..models import db, Project, ProjectLineItem
from datetime import datetime

projects_bp = Blueprint('projects', __name__)

@projects_bp.route('/projects', methods=['GET'])
def get_projects():
    projects = Project.query.order_by(Project.created_date.desc()).all()
    return jsonify([project.to_dict() for project in projects])

@projects_bp.route('/projects', methods=['POST'])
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

@projects_bp.route('/projects/<int:project_id>', methods=['GET'])
def get_project(project_id):
    project = Project.query.get_or_404(project_id)
    include_details = request.args.get('include_details', 'false').lower() == 'true'
    return jsonify(project.to_dict(include_details=include_details))

@projects_bp.route('/projects/<int:project_id>', methods=['PUT'])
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
    
    # Handle line items update
    if 'line_items' in data:
        # Delete existing line items
        ProjectLineItem.query.filter_by(project_id=project.id).delete()
        
        # Add new line items
        for item_data in data['line_items']:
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
    
    db.session.commit()
    return jsonify(project.to_dict())

@projects_bp.route('/projects/<int:project_id>', methods=['DELETE'])
def delete_project(project_id):
    """Delete a project and all related line items"""
    project = Project.query.get_or_404(project_id)
    db.session.delete(project)
    db.session.commit()
    return jsonify({'message': 'Project deleted'})
