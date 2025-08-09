from flask import Blueprint, request, jsonify
from ..models import db, CrewMember
import json
from datetime import datetime

crew_bp = Blueprint('crew', __name__)

@crew_bp.route('/crew', methods=['GET'])
def get_crew_members():
    members = CrewMember.query.filter_by(is_active=True).order_by(CrewMember.last_name).all()
    return jsonify([member.to_dict() for member in members])

@crew_bp.route('/crew', methods=['POST'])
def create_crew_member():
    data = request.json
    if not data or not data.get('first_name') or not data.get('last_name'):
        return jsonify({'error': 'First and last name are required'}), 400

    new_member = CrewMember(
        first_name=data['first_name'],
        last_name=data['last_name'],
        email=data.get('email'),
        phone=data.get('phone'),
        primary_trade=data.get('primary_trade'),
        hourly_rate=data.get('hourly_rate'),
        skills=json.dumps(data.get('skills', [])),
    )
    db.session.add(new_member)
    db.session.commit()
    return jsonify(new_member.to_dict()), 201

@crew_bp.route('/crew/<int:member_id>', methods=['GET'])
def get_crew_member(member_id):
    member = CrewMember.query.get_or_404(member_id)
    return jsonify(member.to_dict())

@crew_bp.route('/crew/<int:member_id>', methods=['PUT'])
def update_crew_member(member_id):
    member = CrewMember.query.get_or_404(member_id)
    data = request.json

    member.first_name = data.get('first_name', member.first_name)
    member.last_name = data.get('last_name', member.last_name)
    member.email = data.get('email', member.email)
    member.phone = data.get('phone', member.phone)
    member.primary_trade = data.get('primary_trade', member.primary_trade)
    member.hourly_rate = data.get('hourly_rate', member.hourly_rate)
    member.is_active = data.get('is_active', member.is_active)

    if 'skills' in data:
        member.skills = json.dumps(data.get('skills', []))

    member.last_updated = datetime.utcnow()

    db.session.commit()
    return jsonify(member.to_dict())

@crew_bp.route('/crew/<int:member_id>', methods=['DELETE'])
def delete_crew_member(member_id):
    member = CrewMember.query.get_or_404(member_id)
    # Instead of deleting, we can mark as inactive
    member.is_active = False
    member.last_updated = datetime.utcnow()
    db.session.commit()
    return jsonify({'message': 'Crew member marked as inactive'})
