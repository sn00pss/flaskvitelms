# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\models\borrower_note.py
from src.models.base import BaseModel
from src.extensions import db


class BorrowerNote(BaseModel):
    __tablename__ = "borrower_notes"

    borrower_id = db.Column(db.Integer, db.ForeignKey("borrowers.id"), nullable=False, index=True)
    author_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    text = db.Column(db.Text, nullable=False)

    borrower = db.relationship("Borrower", back_populates="notes")
    author = db.relationship("User", foreign_keys=[author_id])

    def to_dict(self):
        data = super().to_dict()
        author = self.author
        data.update({
            "borrower_id": self.borrower_id,
            "author_id": self.author_id,
            "author_name": author.name if author else "System",
            "author_email": author.email if author else None,
            "text": self.text,
        })
        return data

    def __repr__(self):
        return f"<BorrowerNote {self.id} | borrower={self.borrower_id}>"