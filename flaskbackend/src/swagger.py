from flask import Blueprint
from flask_swagger_ui import get_swaggerui_blueprint
from flask_jwt_extended import jwt_required
from src import APIConfig
from src.utils.decorators import admin_required

SWAGGER_URL = '/api/docs'
API_URL = '/static/swagger.json'


def create_swagger_blueprint(protect: bool = False):
    """
    Create the Swagger UI blueprint.

    Args:
        protect: If True, wrap all Swagger UI routes with @jwt_required() + @admin_required.
                 Use this in production if you don't want public API docs.
                 Keep False in development so you can browse docs in a browser.
    """
    bp = get_swaggerui_blueprint(
        SWAGGER_URL,
        API_URL,
        config={
            'app_name': getattr(APIConfig, 'TITLE', 'SIX3ZERO LMS API'),
            'layout': 'StandaloneLayout',
            'deepLinking': True,
            'persistAuthorization': True,
        }
    )

    if protect:
        for view_name, view_func in list(bp.view_functions.items()):
            # Order: jwt_required runs first, then admin_required
            bp.view_functions[view_name] = jwt_required()(admin_required(view_func))

    return bp


def register_swagger_commands(app):
    @app.cli.command("generate-swagger")
    def generate_swagger():
        """Generate a minimal swagger.json file"""
        import json
        import os

        spec = {
            "openapi": "3.0.3",
            "info": {
                "title": getattr(APIConfig, 'TITLE', 'SIX3ZERO LMS API'),
                "version": getattr(APIConfig, 'VERSION', '1.0.0'),
                "description": "SIX3ZERO Loan Management System API",
            },
            "paths": {},
            "components": {
                "securitySchemes": {
                    "bearerAuth": {
                        "type": "http",
                        "scheme": "bearer",
                        "bearerFormat": "JWT",
                    }
                }
            },
        }

        static_folder = app.static_folder or os.path.join(app.root_path, 'static')
        os.makedirs(static_folder, exist_ok=True)
        path = os.path.join(static_folder, 'swagger.json')

        with open(path, 'w', encoding='utf-8') as f:
            json.dump(spec, f, indent=2)

        # ASCII "->" to avoid Windows CP1252 UnicodeEncodeError
        print(f"Swagger JSON generated -> {path}")