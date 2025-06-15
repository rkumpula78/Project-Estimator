from flask import Blueprint, request, jsonify
from ..models import db, Material, PriceHistory
from datetime import datetime

materials_bp = Blueprint('materials', __name__)

@materials_bp.route('/materials', methods=['GET'])
def get_materials():
    materials = Material.query.all()
    return jsonify([material.to_dict() for material in materials])

@materials_bp.route('/materials', methods=['POST'])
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

@materials_bp.route('/materials/<int:material_id>', methods=['PUT'])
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
