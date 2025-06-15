from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
import json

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
    photos = db.relationship('Photo', backref='project', lazy=True, cascade='all, delete-orphan', order_by='Photo.uploaded_date.desc()')
    documents = db.relationship('Document', backref='project', lazy=True, cascade='all, delete-orphan', order_by='Document.uploaded_date.desc()')
    tasks = db.relationship('Task', backref='project', lazy=True, cascade='all, delete-orphan', order_by='Task.created_date.asc()')
    schedules = db.relationship('Schedule', backref='project', lazy=True, cascade='all, delete-orphan', order_by='Schedule.schedule_date.desc()')

    def to_dict(self, include_details=False):
        base_data = {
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
        
        if include_details:
            base_data.update({
                'photos': [photo.to_dict() for photo in self.photos],
                'documents': [doc.to_dict() for doc in self.documents],
                'tasks': [task.to_dict() for task in self.tasks],
                'schedules': [schedule.to_dict() for schedule in self.schedules],
                
                'summary_counts': {
                    'total_photos': len(self.photos),
                    'client_visible_photos': len([p for p in self.photos if p.is_client_visible]),
                    'total_documents': len(self.documents),
                    'active_tasks': len([t for t in self.tasks if t.status in ['pending', 'in_progress']]),
                    'completed_tasks': len([t for t in self.tasks if t.status == 'completed']),
                    'upcoming_schedules': len([s for s in self.schedules if s.status == 'scheduled'])
                }
            })
        else:
            base_data['summary_counts'] = {
                'total_photos': len(self.photos),
                'total_documents': len(self.documents),
                'total_tasks': len(self.tasks),
                'total_schedules': len(self.schedules)
            }
        
        return base_data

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

class Photo(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable=False)
    filename = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    file_url = db.Column(db.String(500), nullable=False)
    thumbnail_url = db.Column(db.String(500))
    file_size = db.Column(db.Integer)
    mime_type = db.Column(db.String(100))
    
    caption = db.Column(db.Text)
    room_area = db.Column(db.String(100))
    project_phase = db.Column(db.String(50))
    gps_latitude = db.Column(db.Float)
    gps_longitude = db.Column(db.Float)
    
    uploaded_date = db.Column(db.DateTime, default=datetime.utcnow)
    photo_taken_date = db.Column(db.DateTime)
    
    is_client_visible = db.Column(db.Boolean, default=True)
    is_featured = db.Column(db.Boolean, default=False)
    tags = db.Column(db.String(500))
    
    def to_dict(self):
        return {
            'id': self.id,
            'project_id': self.project_id,
            'filename': self.filename,
            'original_filename': self.original_filename,
            'file_url': self.file_url,
            'thumbnail_url': self.thumbnail_url,
            'file_size': self.file_size,
            'mime_type': self.mime_type,
            'caption': self.caption,
            'room_area': self.room_area,
            'project_phase': self.project_phase,
            'gps_latitude': self.gps_latitude,
            'gps_longitude': self.gps_longitude,
            'uploaded_date': self.uploaded_date.isoformat(),
            'photo_taken_date': self.photo_taken_date.isoformat() if self.photo_taken_date else None,
            'is_client_visible': self.is_client_visible,
            'is_featured': self.is_featured,
            'tags': self.tags.split(',') if self.tags else []
        }

class Document(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable=False)
    filename = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    file_url = db.Column(db.String(500), nullable=False)
    file_size = db.Column(db.Integer)
    mime_type = db.Column(db.String(100))
    
    document_type = db.Column(db.String(50), nullable=False)
    title = db.Column(db.String(200))
    description = db.Column(db.Text)
    
    extracted_text = db.Column(db.Text)
    
    uploaded_date = db.Column(db.DateTime, default=datetime.utcnow)
    document_date = db.Column(db.DateTime)
    expiry_date = db.Column(db.DateTime)
    
    is_client_visible = db.Column(db.Boolean, default=False)
    requires_signature = db.Column(db.Boolean, default=False)
    
    version = db.Column(db.Integer, default=1)
    parent_document_id = db.Column(db.Integer, db.ForeignKey('document.id'))
    
    def to_dict(self):
        return {
            'id': self.id,
            'project_id': self.project_id,
            'filename': self.filename,
            'original_filename': self.original_filename,
            'file_url': self.file_url,
            'file_size': self.file_size,
            'mime_type': self.mime_type,
            'document_type': self.document_type,
            'title': self.title,
            'description': self.description,
            'extracted_text': self.extracted_text,
            'uploaded_date': self.uploaded_date.isoformat(),
            'document_date': self.document_date.isoformat() if self.document_date else None,
            'expiry_date': self.expiry_date.isoformat() if self.expiry_date else None,
            'is_client_visible': self.is_client_visible,
            'requires_signature': self.requires_signature,
            'version': self.version,
            'parent_document_id': self.parent_document_id
        }

class CrewMember(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    
    first_name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(150), unique=True)
    phone = db.Column(db.String(20))
    
    employee_id = db.Column(db.String(50), unique=True)
    hire_date = db.Column(db.DateTime)
    hourly_rate = db.Column(db.Float)
    is_active = db.Column(db.Boolean, default=True)
    
    primary_trade = db.Column(db.String(100))
    skills = db.Column(db.Text)
    certifications = db.Column(db.Text)
    
    max_hours_per_week = db.Column(db.Integer, default=40)
    availability_notes = db.Column(db.Text)
    
    performance_rating = db.Column(db.Float)
    total_projects_completed = db.Column(db.Integer, default=0)
    
    created_date = db.Column(db.DateTime, default=datetime.utcnow)
    last_updated = db.Column(db.DateTime, default=datetime.utcnow)
    
    tasks = db.relationship('Task', backref='assigned_crew_member', lazy=True)
    schedules = db.relationship('Schedule', backref='crew_member', lazy=True, order_by='Schedule.schedule_date.desc()')
    
    def to_dict(self):
        return {
            'id': self.id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'full_name': f"{self.first_name} {self.last_name}",
            'email': self.email,
            'phone': self.phone,
            'employee_id': self.employee_id,
            'hire_date': self.hire_date.isoformat() if self.hire_date else None,
            'hourly_rate': self.hourly_rate,
            'is_active': self.is_active,
            'primary_trade': self.primary_trade,
            'skills': json.loads(self.skills) if self.skills else [],
            'certifications': json.loads(self.certifications) if self.certifications else [],
            'max_hours_per_week': self.max_hours_per_week,
            'availability_notes': self.availability_notes,
            'performance_rating': self.performance_rating,
            'total_projects_completed': self.total_projects_completed,
            'created_date': self.created_date.isoformat(),
            'last_updated': self.last_updated.isoformat()
        }

class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable=False)
    crew_member_id = db.Column(db.Integer, db.ForeignKey('crew_member.id'))
    
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    task_type = db.Column(db.String(50), nullable=False)
    
    scheduled_start_date = db.Column(db.DateTime)
    scheduled_end_date = db.Column(db.DateTime)
    actual_start_date = db.Column(db.DateTime)
    actual_end_date = db.Column(db.DateTime)
    estimated_hours = db.Column(db.Float)
    actual_hours = db.Column(db.Float)
    
    status = db.Column(db.String(20), default='pending')
    priority = db.Column(db.String(10), default='medium')
    
    prerequisite_task_ids = db.Column(db.Text)
    blocks_task_ids = db.Column(db.Text)
    
    is_weather_dependent = db.Column(db.Boolean, default=False)
    room_area = db.Column(db.String(100))
    
    completion_percentage = db.Column(db.Integer, default=0)
    completion_notes = db.Column(db.Text)
    completion_photo_id = db.Column(db.Integer, db.ForeignKey('photo.id'))
    
    created_date = db.Column(db.DateTime, default=datetime.utcnow)
    last_updated = db.Column(db.DateTime, default=datetime.utcnow)
    
    schedules = db.relationship('Schedule', backref='task', lazy=True, order_by='Schedule.schedule_date.desc()')
    
    def to_dict(self):
        return {
            'id': self.id,
            'project_id': self.project_id,
            'crew_member_id': self.crew_member_id,
            'title': self.title,
            'description': self.description,
            'task_type': self.task_type,
            'scheduled_start_date': self.scheduled_start_date.isoformat() if self.scheduled_start_date else None,
            'scheduled_end_date': self.scheduled_end_date.isoformat() if self.scheduled_end_date else None,
            'actual_start_date': self.actual_start_date.isoformat() if self.actual_start_date else None,
            'actual_end_date': self.actual_end_date.isoformat() if self.actual_end_date else None,
            'estimated_hours': self.estimated_hours,
            'actual_hours': self.actual_hours,
            'status': self.status,
            'priority': self.priority,
            'prerequisite_task_ids': json.loads(self.prerequisite_task_ids) if self.prerequisite_task_ids else [],
            'blocks_task_ids': json.loads(self.blocks_task_ids) if self.blocks_task_ids else [],
            'is_weather_dependent': self.is_weather_dependent,
            'room_area': self.room_area,
            'completion_percentage': self.completion_percentage,
            'completion_notes': self.completion_notes,
            'completion_photo_id': self.completion_photo_id,
            'created_date': self.created_date.isoformat(),
            'last_updated': self.last_updated.isoformat()
        }

class Schedule(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable=False)
    crew_member_id = db.Column(db.Integer, db.ForeignKey('crew_member.id'), nullable=False)
    task_id = db.Column(db.Integer, db.ForeignKey('task.id'))
    
    schedule_date = db.Column(db.Date, nullable=False)
    start_time = db.Column(db.Time)
    end_time = db.Column(db.Time)
    hours_scheduled = db.Column(db.Float)
    
    status = db.Column(db.String(20), default='scheduled')
    
    check_in_time = db.Column(db.DateTime)
    check_out_time = db.Column(db.DateTime)
    check_in_location_lat = db.Column(db.Float)
    check_in_location_lng = db.Column(db.Float)
    check_out_location_lat = db.Column(db.Float)
    check_out_location_lng = db.Column(db.Float)
    
    notes = db.Column(db.Text)
    daily_report = db.Column(db.Text)
    issues_encountered = db.Column(db.Text)
    
    weather_conditions = db.Column(db.String(100))
    weather_impact = db.Column(db.String(20))
    
    created_date = db.Column(db.DateTime, default=datetime.utcnow)
    last_updated = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'project_id': self.project_id,
            'crew_member_id': self.crew_member_id,
            'task_id': self.task_id,
            'schedule_date': self.schedule_date.isoformat(),
            'start_time': self.start_time.isoformat() if self.start_time else None,
            'end_time': self.end_time.isoformat() if self.end_time else None,
            'hours_scheduled': self.hours_scheduled,
            'status': self.status,
            'check_in_time': self.check_in_time.isoformat() if self.check_in_time else None,
            'check_out_time': self.check_out_time.isoformat() if self.check_out_time else None,
            'check_in_location': {
                'lat': self.check_in_location_lat,
                'lng': self.check_in_location_lng
            } if self.check_in_location_lat else None,
            'check_out_location': {
                'lat': self.check_out_location_lat,
                'lng': self.check_out_location_lng
            } if self.check_out_location_lat else None,
            'notes': self.notes,
            'daily_report': self.daily_report,
            'issues_encountered': self.issues_encountered,
            'weather_conditions': self.weather_conditions,
            'weather_impact': self.weather_impact,
            'created_date': self.created_date.isoformat(),
            'last_updated': self.last_updated.isoformat()
        }
