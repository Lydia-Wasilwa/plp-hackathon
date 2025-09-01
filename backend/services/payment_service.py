import requests
from config import Config

class PaymentService:
    def __init__(self):
        self.api_key = Config.INSTASEND_API_KEY
        self.token = Config.INSTASEND_TOKEN
        self.base_url = "https://sandbox.intasend.com/api/v1"  # Use production URL for live
    
    def create_payment_link(self, amount, email, reference):
        try:
            headers = {
                'Authorization': f'Bearer {self.token}',
                'Content-Type': 'application/json'
            }
            
            payload = {
                'amount': amount,
                'currency': 'USD',
                'email': email,
                'reference': reference,
                'redirect_url': 'https://quizai.com/payment/success',#app
                'api_ref': reference
            }
            
            response = requests.post(
                f'{self.base_url}/payment/collection/',
                headers=headers,
                json=payload
            )
            
            if response.status_code == 201:
                return response.json()
            else:
                raise Exception('Payment link creation failed')
                
        except Exception as e:
            raise Exception(f"Payment processing error: {str(e)}")
    
    def verify_payment(self, reference):
        try:
            headers = {
                'Authorization': f'Bearer {self.token}',
                'Content-Type': 'application/json'
            }
            
            response = requests.get(
                f'{self.base_url}/payment/status/{reference}/',
                headers=headers
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                return None
                
        except Exception as e:
            return None