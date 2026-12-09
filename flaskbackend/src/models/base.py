from sqlalchemy import func
from src.extensions import db
from datetime import datetime
import logging
from sqlalchemy.exc import IntegrityError, DatabaseError

logger = logging.getLogger(__name__)


class BaseModel(db.Model):
    __abstract__ = True

    id = db.Column(db.Integer, primary_key=True)

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        server_default=func.now(),
        nullable=False,
    )

    updated_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        server_default=func.now(),
        nullable=False,
    )

    def validate(self):
        """Override in child classes for specific validation."""
        pass

    def save(self):
        """Save the model instance to the database."""
        try:
            self.validate()
            self.updated_at = datetime.utcnow()
            db.session.add(self)
            db.session.flush()
            db.session.commit()
            logger.debug(f"Saved {self.__class__.__name__} with ID: {self.id}")
        except IntegrityError as e:
            db.session.rollback()
            logger.error(f"Integrity error saving {self.__class__.__name__} (ID: {self.id or 'new'}): {str(e)}", exc_info=True)
            raise ValueError(f"Database constraint violated: {str(e)}") from e
        except DatabaseError as e:
            db.session.rollback()
            logger.error(f"Database error saving {self.__class__.__name__} (ID: {self.id or 'new'}): {str(e)}", exc_info=True)
            raise RuntimeError(f"Database error: {str(e)}") from e
        except Exception as e:
            db.session.rollback()
            logger.error(f"Unexpected error saving {self.__class__.__name__} (ID: {self.id or 'new'}): {str(e)}", exc_info=True)
            raise

    def delete(self):
        """Delete the model instance from the database."""
        try:
            db.session.delete(self)
            db.session.flush()
            db.session.commit()
            logger.debug(f"Deleted {self.__class__.__name__} with ID: {self.id}")
        except IntegrityError as e:
            db.session.rollback()
            logger.error(f"Integrity error deleting {self.__class__.__name__} with ID: {self.id}: {str(e)}", exc_info=True)
            raise ValueError(f"Cannot delete due to database constraint: {str(e)}") from e
        except DatabaseError as e:
            db.session.rollback()
            logger.error(f"Database error deleting {self.__class__.__name__} with ID: {self.id}: {str(e)}", exc_info=True)
            raise RuntimeError(f"Database error: {str(e)}") from e
        except Exception as e:
            db.session.rollback()
            logger.error(f"Unexpected error deleting {self.__class__.__name__} with ID: {self.id}: {str(e)}", exc_info=True)
            raise

    def to_dict(self):
        """Base dictionary representation of the model."""
        return {
            'id': self.id,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f'<{self.__class__.__name__} ID: {self.id}>'