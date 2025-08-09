from flask import Blueprint, jsonify
from sqlalchemy import func, case
from ..models import db, Project, PriceHistory, Task, Material
from datetime import datetime, timedelta

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/dashboard', methods=['GET'])
def get_dashboard():
    # Get summary statistics
    total_projects = Project.query.count()
    active_projects = Project.query.filter(Project.status.in_(['approved', 'in_progress'])).count()
    completed_projects_query = Project.query.filter_by(status='completed')
    completed_projects = completed_projects_query.count()
    
    # --- Enhanced Analytics ---

    # 1. Profitability Analysis
    total_estimated = db.session.query(func.sum(Project.estimated_total)).filter(Project.status == 'completed').scalar() or 0
    total_actual = db.session.query(func.sum(Project.actual_total)).filter(Project.status == 'completed').scalar() or 0
    avg_profit_margin = ((total_estimated - total_actual) / total_estimated * 100) if total_estimated > 0 else 0

    # 2. Timeline Accuracy
    total_estimated_timeline = db.session.query(func.sum(Project.estimated_timeline)).filter(Project.status == 'completed').scalar() or 0
    total_actual_timeline = db.session.query(func.sum(Project.actual_timeline)).filter(Project.status == 'completed').scalar() or 0
    avg_timeline_accuracy = ((total_estimated_timeline - total_actual_timeline) / total_estimated_timeline * 100) if total_estimated_timeline > 0 else 0

    # 3. Labor Efficiency (requires tasks with hour estimates)
    completed_project_ids = [p.id for p in completed_projects_query.all()]
    total_estimated_hours = db.session.query(func.sum(Task.estimated_hours)).filter(Task.project_id.in_(completed_project_ids)).scalar() or 0
    total_actual_hours = db.session.query(func.sum(Task.actual_hours)).filter(Task.project_id.in_(completed_project_ids)).scalar() or 0
    labor_efficiency = ((total_estimated_hours - total_actual_hours) / total_estimated_hours * 100) if total_estimated_hours > 0 else 0

    # Calculate average project values
    avg_estimate = db.session.query(func.avg(Project.estimated_total)).scalar() or 0
    
    # Get recent projects
    recent_projects = Project.query.order_by(Project.created_date.desc()).limit(5).all()
    
    return jsonify({
        'total_projects': total_projects,
        'active_projects': active_projects,
        'completed_projects': completed_projects,
        'average_estimate': round(avg_estimate, 2),
        'recent_projects': [project.to_dict() for project in recent_projects],
        'enhanced_analytics': {
            'avg_profit_margin': round(avg_profit_margin, 2),
            'avg_timeline_accuracy': round(avg_timeline_accuracy, 2),
            'labor_efficiency': round(labor_efficiency, 2),
        }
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

@analytics_bp.route('/profitability_by_type', methods=['GET'])
def get_profitability_by_type():
    """Returns profitability data grouped by project type."""
    profitability_data = db.session.query(
        Project.project_type,
        func.avg(Project.estimated_total).label('average_estimated'),
        func.avg(Project.actual_total).label('average_actual')
    ).filter(
        Project.status == 'completed',
        Project.estimated_total.isnot(None),
        Project.actual_total.isnot(None)
    ).group_by(Project.project_type).all()

    result = [
        {
            'type': row.project_type,
            'estimated': round(row.average_estimated, 2),
            'actual': round(row.average_actual, 2)
        }
        for row in profitability_data
    ]
    return jsonify(result)

@analytics_bp.route('/material_cost_trends', methods=['GET'])
def get_material_cost_trends():
    """Returns price history for a specific material to power trend charts."""
    # For demonstration, we track a common material. This could be parameterized.
    material_name = '2x4 Lumber'
    material = Material.query.filter_by(name=material_name).first()

    if not material:
        return jsonify({'error': f'Material "{material_name}" not found'}), 404

    # Get price history from the last 12 months
    one_year_ago = datetime.utcnow() - timedelta(days=365)
    price_history = db.session.query(
        PriceHistory.date_recorded,
        PriceHistory.price
    ).filter(
        PriceHistory.material_id == material.id,
        PriceHistory.date_recorded >= one_year_ago
    ).order_by(PriceHistory.date_recorded.asc()).all()

    # Also include the current price as the latest data point
    trend_data = [{'date': p.date_recorded.strftime('%Y-%m-%d'), 'price': p.price} for p in price_history]
    trend_data.append({'date': material.last_updated.strftime('%Y-%m-%d'), 'price': material.current_price})

    # Deduplicate and sort
    trend_data = sorted(
        list({p['date']: p for p in trend_data}.values()),
        key=lambda x: x['date']
    )

    return jsonify(trend_data)
