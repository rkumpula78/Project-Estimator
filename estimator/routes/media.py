from flask import Blueprint, request, jsonify, send_from_directory
from ..models import db, Project, Photo, Document
from werkzeug.utils import secure_filename
import os
from datetime import datetime

media_bp = Blueprint('media', __name__)

# Configuration for uploads
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'pdf', 'doc', 'docx', 'txt'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@media_bp.before_app_first_request
def setup_upload_folders():
    os.makedirs(os.path.join(UPLOAD_FOLDER, 'photos'), exist_ok=True)
    os.makedirs(os.path.join(UPLOAD_FOLDER, 'documents'), exist_ok=True)

@media_bp.route('/projects/<int:project_id>/photos', methods=['POST'])
def upload_photo(project_id):
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        # To avoid overwrites, add a timestamp
        timestamp_filename = f"{datetime.utcnow().strftime('%Y%m%d%H%M%S')}_{filename}"

        upload_path = os.path.join(UPLOAD_FOLDER, 'photos')
        file.save(os.path.join(upload_path, timestamp_filename))

        new_photo = Photo(
            project_id=project_id,
            filename=timestamp_filename,
            original_filename=filename,
            file_url=f'/api/media/photos/{timestamp_filename}',
            mime_type=file.mimetype,
            caption=request.form.get('caption', ''),
            room_area=request.form.get('room_area', ''),
            project_phase=request.form.get('project_phase', '')
        )
        db.session.add(new_photo)
        db.session.commit()
        return jsonify(new_photo.to_dict()), 201
    return jsonify({'error': 'File type not allowed'}), 400

@media_bp.route('/media/photos/<filename>', methods=['GET'])
def get_photo(filename):
    return send_from_directory(os.path.join(UPLOAD_FOLDER, 'photos'), filename)

@media_bp.route('/projects/<int:project_id>/photos', methods=['GET'])
def get_project_photos(project_id):
    project = Project.query.get_or_404(project_id)
    return jsonify([photo.to_dict() for photo in project.photos])

@media_bp.route('/photos/<int:photo_id>', methods=['DELETE'])
def delete_photo(photo_id):
    photo = Photo.query.get_or_404(photo_id)

    # Delete the file from the filesystem
    try:
        os.remove(os.path.join(UPLOAD_FOLDER, 'photos', photo.filename))
    except OSError as e:
        # Log the error, but don't block the DB delete
        print(f"Error deleting file {photo.filename}: {e}")

    db.session.delete(photo)
    db.session.commit()
    return jsonify({'message': 'Photo deleted successfully'})

@media_bp.route('/projects/<int:project_id>/documents', methods=['POST'])
def upload_document(project_id):
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        timestamp_filename = f"{datetime.utcnow().strftime('%Y%m%d%H%M%S')}_{filename}"

        upload_path = os.path.join(UPLOAD_FOLDER, 'documents')
        file.save(os.path.join(upload_path, timestamp_filename))

        new_doc = Document(
            project_id=project_id,
            filename=timestamp_filename,
            original_filename=filename,
            file_url=f'/api/media/documents/{timestamp_filename}',
            mime_type=file.mimetype,
            title=request.form.get('title', filename),
            document_type=request.form.get('document_type', 'general')
        )
        db.session.add(new_doc)
        db.session.commit()
        return jsonify(new_doc.to_dict()), 201
    return jsonify({'error': 'File type not allowed'}), 400

@media_bp.route('/media/documents/<filename>', methods=['GET'])
def get_document(filename):
    return send_from_directory(os.path.join(UPLOAD_FOLDER, 'documents'), filename, as_attachment=True)
