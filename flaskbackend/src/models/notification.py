from src.extensions import db
from src.models.base import BaseModel
from src.enums import NotificationStatus
from sqlalchemy import Enum


class Notification(BaseModel):
    __tablename__ = 'notifications'

    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    message = db.Column(db.String(255), nullable=False)
    status = db.Column(
        Enum(NotificationStatus, values_callable=lambda x: [e.value for e in x]),
        default=NotificationStatus.UNREAD,
        nullable=False,
    )

    user = db.relationship('User', backref='notifications', lazy=True)

    def to_dict(self):
        data = super().to_dict()
        data.update({
            "user_id": self.user_id,
            "message": self.message,
            "status": self.status.value if self.status else None,
        })
        return data

    def __repr__(self):
        return f"<Notification {self.id} | User {self.user_id} | {self.status.value if self.status else 'Unknown'}>"