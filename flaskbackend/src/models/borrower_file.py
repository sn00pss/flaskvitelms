# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\models\borrower_file.py
from src.models.base import BaseModel
from src.extensions import db


class BorrowerFile(BaseModel):
    """
    A file attached to a borrower — either their profile photo or a document.
    Files are stored on disk at UPLOAD_FOLDER/borrowers/{borrower_id}/{stored_filename}.
    """
    __tablename__ = "borrower_files"

    borrower_id = db.Column(db.Integer, db.ForeignKey("borrowers.id"), nullable=False, index=True)
    filename = db.Column(db.String(255), nullable=False)          # original client filename
    stored_filename = db.Column(db.String(255), nullable=False)   # safe on-disk name (uuid + ext)
    mime_type = db.Column(db.String(120), nullable=False)
    size_bytes = db.Column(db.Integer, nullable=False, default=0)
    purpose = db.Column(db.String(20), nullable=False, default="document", index=True)
    # ^ "photo" | "document"
    uploaded_by = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)

    borrower = db.relationship("Borrower", back_populates="files")
    uploader = db.relationship("User", foreign_keys=[uploaded_by])

    def to_dict(self, include_download_url=True):
        data = super().to_dict()
        uploader = self.uploader
        data.update({
            "borrower_id": self.borrower_id,
            "filename": self.filename,
            "mime_type": self.mime_type,
            "size_bytes": self.size_bytes,
            "purpose": self.purpose,
            "uploaded_by": self.uploaded_by,
            "uploader_name": uploader.name if uploader else None,
        })
        if include_download_url:
            data["download_url"] = f"/api/borrowers/{self.borrower_id}/files/{self.id}/download"
        return data

    def __repr__(self):
        return f"<BorrowerFile {self.id} borrower={self.borrower_id} {self.purpose} {self.filename}>"