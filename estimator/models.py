from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

# SQLAlchemy instance will be initialized in app factory
db = SQLAlchemy()

class Material(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    unit = db.Column(db.String(20), nullable=False)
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
    estimated_timeline = db.Column(db.Integer)
    actual_timeline = db.Column(db.Integer)
    status = db.Column(db.String(20), default='estimated')
    estimated_total = db.Column(db.Float)
    actual_total = db.Column(db.Float)
    created_date = db.Column(db.DateTime, default=datetime.utcnow)
    start_date = db.Column(db.DateTime)
    completion_date = db.Column(db.DateTime)
    notes = db.Column(db.Text)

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
    category = db.Column(db.String(20), nullable=False)
    description = db.Column(db.String(200), nullable=False)
    quantity = db.Column(db.Float, nullable=False)
    unit_price = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    material_id = db.Column(db.Integer, db.ForeignKey('material.id'))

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
