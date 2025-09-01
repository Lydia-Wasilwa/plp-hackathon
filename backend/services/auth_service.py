from models import db, User
from utils.security import hash_password

class AuthService:
    def create_user(self, data):
        # Check if email already exists
        existing_user = User.query.filter_by(email=data['email']).first()
        if existing_user:
            return None

        # Create new user
        new_user = User(
            name=data['name'],
            email=data['email'],
            password=hash_password(data['password']),
            subscription_type="free"  # default
        )

        # Save to DB
        db.session.add(new_user)
        db.session.commit()   

        return new_user

    def authenticate_user(self, email, password):
        user = User.query.filter_by(email=email).first()
        if user and user.password == hash_password(password):  # adjust if using check_password_hash
            return user
        return None




# from models import db
# from models.user import User
# from utils.security import hash_password, check_password
# from sqlalchemy.exc import IntegrityError

# class AuthService:
#     def create_user(self, data):
#         try:
#             user = User(
#                 name=data['name'],
#                 email=data['email'],
#                 password_hash=hash_password(data['password'])
#             )
#             db.session.add(user)
#             db.session.commit()
#             return user
#         except IntegrityError:
#             db.session.rollback()
#             return None

#     def authenticate_user(self, email, password):
#         user = User.query.filter_by(email=email).first()
#         if user and check_password(password, user.password_hash):
#             return user
#         return None
