from flask import Blueprint, jsonify
from sqlalchemy import func
from ..models import db, Project

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/dashboard', methods=['GET'])
def get_dashboard():
    # Get summary statistics
    total_projects = Project.query.count()
    active_projects = Project.query.filter(Project.status.in_(['approved', 'in_progress'])).count()
    completed_projects = Project.query.filter_by(status='completed').count()
    
    # Calculate average project values
    avg_estimate = db.session.query(func.avg(Project.estimated_total)).scalar() or 0
    
    # Get recent projects
    recent_projects = Project.query.order_by(Project.created_date.desc()).limit(5).all()
    
    return jsonify({
        'total_projects': total_projects,
        'active_projects': active_projects,
        'completed_projects': completed_projects,
        'average_estimate': round(avg_estimate, 2),
        'recent_projects': [project.to_dict() for project in recent_projects]
    })

@analytics_bp.route('/cost-accuracy', methods=['GET'])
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
