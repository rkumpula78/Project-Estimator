from flask import Blueprint, request, jsonify
from ..models import db, Task, Project
from datetime import datetime

tasks_bp = Blueprint('tasks', __name__)

@tasks_bp.route('/projects/<int:project_id>/tasks', methods=['GET'])
def get_project_tasks(project_id):
    project = Project.query.get_or_404(project_id)
    return jsonify([task.to_dict() for task in project.tasks])

@tasks_bp.route('/projects/<int:project_id>/tasks', methods=['POST'])
def create_task(project_id):
    data = request.json
    if not data or not data.get('title'):
        return jsonify({'error': 'Task title is required'}), 400

    new_task = Task(
        project_id=project_id,
        title=data['title'],
        description=data.get('description'),
        task_type=data.get('task_type', 'general'),
        status='pending',
        priority=data.get('priority', 'medium'),
        estimated_hours=data.get('estimated_hours')
    )
    db.session.add(new_task)
    db.session.commit()
    return jsonify(new_task.to_dict()), 201

@tasks_bp.route('/tasks/<int:task_id>', methods=['GET'])
def get_task(task_id):
    task = Task.query.get_or_404(task_id)
    return jsonify(task.to_dict())

@tasks_bp.route('/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    task = Task.query.get_or_404(task_id)
    data = request.json

    task.title = data.get('title', task.title)
    task.description = data.get('description', task.description)
    task.task_type = data.get('task_type', task.task_type)
    task.status = data.get('status', task.status)
    task.priority = data.get('priority', task.priority)
    task.estimated_hours = data.get('estimated_hours', task.estimated_hours)
    task.actual_hours = data.get('actual_hours', task.actual_hours)
    task.crew_member_id = data.get('crew_member_id', task.crew_member_id)

    if data.get('scheduled_start_date'):
        task.scheduled_start_date = datetime.fromisoformat(data['scheduled_start_date'])
    if data.get('scheduled_end_date'):
        task.scheduled_end_date = datetime.fromisoformat(data['scheduled_end_date'])

    task.last_updated = datetime.utcnow()

    db.session.commit()
    return jsonify(task.to_dict())

@tasks_bp.route('/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    task = Task.query.get_or_404(task_id)
    db.session.delete(task)
    db.session.commit()
    return jsonify({'message': 'Task deleted successfully'})

@tasks_bp.route('/tasks/<int:task_id>/assign_crew', methods=['PUT'])
def assign_crew_to_task(task_id):
    task = Task.query.get_or_404(task_id)
    data = request.json

    crew_member_id = data.get('crew_member_id')
    if not crew_member_id:
        return jsonify({'error': 'crew_member_id is required'}), 400

    task.crew_member_id = crew_member_id
    task.last_updated = datetime.utcnow()

    db.session.commit()
    return jsonify(task.to_dict())
