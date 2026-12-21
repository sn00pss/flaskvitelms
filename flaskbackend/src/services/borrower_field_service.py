# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\services\borrower_field_service.py
from src.extensions import db
from src.models.borrower_field import BorrowerFieldDefinition, BorrowerFieldValue


def list_definitions(include_inactive=False):
    q = BorrowerFieldDefinition.query
    if not include_inactive:
        q = q.filter_by(is_active=True)
    return q.order_by(BorrowerFieldDefinition.order.asc(), BorrowerFieldDefinition.id.asc()).all()


def get_definitions_map():
    """Return {key: definition} for all active definitions."""
    return {d.key: d for d in list_definitions()}


def get_borrower_field_values_map(borrower_id):
    """
    Return {key: value_str} for a borrower.
    Uses a join to avoid N+1 queries.
    """
    rows = (
        db.session.query(BorrowerFieldValue, BorrowerFieldDefinition)
        .join(BorrowerFieldDefinition, BorrowerFieldValue.field_definition_id == BorrowerFieldDefinition.id)
        .filter(BorrowerFieldValue.borrower_id == borrower_id)
        .all()
    )
    return {definition.key: value.value for value, definition in rows}


def set_borrower_field_values(borrower_id, values_dict):
    """
    Upsert custom field values for a borrower.
    values_dict: {key: value}
    - If a value is None or "" and the definition is not required, skip (delete old)
    - Otherwise insert/update
    - Ignores unknown keys silently (or log)
    """
    definitions = get_definitions_map()
    for key, val in values_dict.items():
        defn = definitions.get(key)
        if not defn:
            continue
        existing = BorrowerFieldValue.query.filter_by(
            borrower_id=borrower_id, field_definition_id=defn.id
        ).first()

        # Normalize
        if val is None:
            val_str = None
        elif isinstance(val, bool):
            val_str = "true" if val else "false"
        else:
            val_str = str(val).strip() or None

        if existing:
            existing.value = val_str
        else:
            db.session.add(BorrowerFieldValue(
                borrower_id=borrower_id,
                field_definition_id=defn.id,
                value=val_str,
            ))

    db.session.commit()