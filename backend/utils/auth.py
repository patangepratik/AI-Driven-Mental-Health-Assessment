import os
import datetime
from functools import wraps
from flask import request, jsonify
from flask_jwt_extended import create_access_token, decode_token

def generate_token(user_id):
    """
    Generates a JWT token for a user.
    """
    return create_access_token(identity=str(user_id))

def token_required(f):
    """
    Decorator to protect routes with JWT.
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            token = request.headers['Authorization'].split(" ")[1]
        
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        
        try:
            data = decode_token(token)
            # Add user logic here if needed
        except Exception as e:
            return jsonify({'message': 'Token is invalid!', 'error': str(e)}), 401
            
        return f(*args, **kwargs)
    
    return decorated
