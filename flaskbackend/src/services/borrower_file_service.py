# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\services\borrower_file_service.py
import os
import uuid
import logging
from werkzeug.utils import secure_filename
from flask import current_app

from src.extensions import db
from src.models.borrower_file import BorrowerFile

logger = logging.getLogger(__name__)

# ---------- Config ----------

PHOTO_MIMES = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
}

DOCUMENT_MIMES = {
    "application/pdf": "pdf",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "text/plain": "txt",
}

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB per file


def _borrower_dir(borrower_id):
    """Return (and create) the upload directory for a borrower."""
    root = current_app.config.get("UPLOAD_FOLDER") or os.path.join(current_app.instance_path, "uploads")
    path = os.path.join(root, "borrowers", str(borrower_id))
    os.makedirs(path, exist_ok=True)
    return path


def _allowed_ext_for_purpose(mime_type, purpose):
    m = (mime_type or "").lower()
    if purpose == "photo":
        return PHOTO_MIMES.get(m)
    return DOCUMENT_MIMES.get(m)


def save_file(borrower_id, file_storage, purpose="document", uploaded_by=None):
    """
    Save an uploaded file to disk + create a BorrowerFile row.
    Returns (BorrowerFile, error_message).
    """
    if file_storage is None:
        return None, "No file provided"

    filename = file_storage.filename or "unnamed"
    mime_type = (file_storage.mimetype or "").lower()

    ext = _allowed_ext_for_purpose(mime_type, purpose)
    if not ext:
        return None, f"Unsupported file type for {purpose}: {mime_type or 'unknown'}"

    # Size check — seek to end to measure, then back to start
    file_storage.stream.seek(0, os.SEEK_END)
    size = file_storage.stream.tell()
    file_storage.stream.seek(0)
    if size > MAX_FILE_SIZE:
        return None, f"File too large ({size} bytes) — max {MAX_FILE_SIZE // (1024*1024)} MB"
    if size == 0:
        return None, "File is empty"

    # Photo: delete existing photo first (only one photo per borrower)
    if purpose == "photo":
        old = BorrowerFile.query.filter_by(borrower_id=borrower_id, purpose="photo").all()
        for f in old:
            _delete_from_disk(borrower_id, f.stored_filename)
            db.session.delete(f)
        db.session.flush()

    stored_name = f"{purpose}-{uuid.uuid4().hex}.{ext}"
    dest_dir = _borrower_dir(borrower_id)
    dest_path = os.path.join(dest_dir, stored_name)

    file_storage.save(dest_path)

    try:
        record = BorrowerFile(
            borrower_id=borrower_id,
            filename=secure_filename(filename) or filename,
            stored_filename=stored_name,
            mime_type=mime_type,
            size_bytes=size,
            purpose=purpose,
            uploaded_by=uploaded_by,
        )
        db.session.add(record)
        db.session.commit()
        logger.info(f"Saved {purpose} for borrower {borrower_id}: {record.id} {record.filename} ({size} bytes)")
        return record, None
    except Exception as e:
        db.session.rollback()
        # Clean up the file from disk if DB insert fails
        try:
            os.remove(dest_path)
        except OSError:
            pass
        logger.error(f"Failed to create BorrowerFile row: {e}", exc_info=True)
        return None, "Database error while saving file"


def _delete_from_disk(borrower_id, stored_filename):
    dest_dir = _borrower_dir(borrower_id)
    path = os.path.join(dest_dir, stored_filename)
    try:
        if os.path.exists(path):
            os.remove(path)
    except OSError as e:
        logger.warning(f"Could not remove file {path}: {e}")


def delete_file(borrower_id, file_id):
    """Delete a BorrowerFile row + the on-disk file. Returns True/False."""
    record = BorrowerFile.query.filter_by(id=file_id, borrower_id=borrower_id).first()
    if not record:
        return False
    _delete_from_disk(borrower_id, record.stored_filename)
    db.session.delete(record)
    db.session.commit()
    return True


def get_photo(borrower_id):
    """Return the current photo BorrowerFile or None."""
    return BorrowerFile.query.filter_by(borrower_id=borrower_id, purpose="photo").first()


def get_photo_path(record):
    """Return the full disk path for a BorrowerFile record."""
    return os.path.join(_borrower_dir(record.borrower_id), record.stored_filename)


def list_documents(borrower_id):
    return (
        BorrowerFile.query
        .filter_by(borrower_id=borrower_id, purpose="document")
        .order_by(BorrowerFile.created_at.desc())
        .all()
    )