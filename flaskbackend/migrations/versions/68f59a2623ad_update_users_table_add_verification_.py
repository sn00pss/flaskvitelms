from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '68f59a2623ad'
down_revision = '87b70fa20716'
branch_labels = None
depends_on = None

def upgrade():
    # Create a new table with the updated schema
    op.create_table(
        'users_new',
        sa.Column('id', sa.Integer, primary_key=True),
        sa.Column('email', sa.String(120), nullable=False, unique=True),
        sa.Column('password_hash', sa.String(255), nullable=False),
        sa.Column('name', sa.String(100), nullable=False),
        sa.Column('role', sa.String(20), nullable=False, default='user'),
        sa.Column('is_verified', sa.Boolean, nullable=False, default=False),
        sa.Column('is_active', sa.Boolean, nullable=False, default=True),
        sa.Column('verification_token', sa.String(36), nullable=True),
        sa.Column('verification_token_expires_at', sa.DateTime, nullable=True),
        sa.Column('reset_token', sa.String(36), nullable=True),
        sa.Column('reset_token_expires_at', sa.DateTime, nullable=True),
        sa.Column('last_login', sa.DateTime, nullable=True),
        sa.Column('created_at', sa.DateTime, nullable=False),
        sa.Column('updated_at', sa.DateTime, nullable=False)
    )

    # Create indexes for email and role
    op.create_index('ix_users_email', 'users_new', ['email'], unique=True)
    op.create_index('ix_users_role', 'users_new', ['role'], unique=False)

    # Copy data from old users table to new table
    op.execute('''
        INSERT INTO users_new (
            id, email, password_hash, name, role, is_verified, is_active,
            verification_token, reset_token, last_login, created_at, updated_at
        )
        SELECT id, email, password_hash, name, role, is_verified, is_active,
               verification_token, reset_token, last_login, created_at, updated_at
        FROM users
    ''')

    # Drop the old users table
    op.drop_table('users')

    # Rename the new table to users
    op.rename_table('users_new', 'users')

def downgrade():
    # Create a new table with the old schema
    op.create_table(
        'users_old',
        sa.Column('id', sa.Integer, primary_key=True),
        sa.Column('email', sa.String(120), nullable=False, unique=True),
        sa.Column('password_hash', sa.String(255), nullable=False),
        sa.Column('name', sa.String(50), nullable=False),
        sa.Column('role', sa.String(20), nullable=False, default='user'),
        sa.Column('is_verified', sa.Boolean, nullable=False, default=False),
        sa.Column('is_active', sa.Boolean, nullable=False, default=True),
        sa.Column('verification_token', sa.String(36), nullable=True),
        sa.Column('reset_token', sa.String(36), nullable=True),
        sa.Column('last_login', sa.DateTime, nullable=True),
        sa.Column('created_at', sa.DateTime, nullable=False),
        sa.Column('updated_at', sa.DateTime, nullable=False)
    )

    # Copy data from users to old schema
    op.execute('''
        INSERT INTO users_old (
            id, email, password_hash, name, role, is_verified, is_active,
            verification_token, reset_token, last_login, created_at, updated_at
        )
        SELECT id, email, password_hash, SUBSTR(name, 1, 50), role, is_verified, is_active,
               verification_token, reset_token, last_login, created_at, updated_at
        FROM users
    ''')

    # Drop the current users table
    op.drop_table('users')

    # Rename the old table to users
    op.rename_table('users_old', 'users')