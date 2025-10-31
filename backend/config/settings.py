"""
Configuration settings for the Travel Planner AI application.
"""
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


class Settings:
    """Application settings loaded from environment variables."""

    # API Configuration
    GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', '')

    # Application Settings
    APP_NAME = os.getenv('APP_NAME', 'Travel Planner AI')
    DEBUG = os.getenv('DEBUG', 'False').lower() == 'true'

    # Gemini Model Configuration
    GEMINI_MODEL = os.getenv('GEMINI_MODEL', 'gemini-2.0-flash-exp')
    GEMINI_TEMPERATURE = 0.7
    GEMINI_MAX_OUTPUT_TOKENS = 8192
    GEMINI_CHUNKED = os.getenv('GEMINI_CHUNKED', 'true').lower() == 'true'
    GEMINI_DAYS_PER_CALL = int(os.getenv('GEMINI_DAYS_PER_CALL', '2'))
    GEMINI_MAX_WORKERS = int(os.getenv('GEMINI_MAX_WORKERS', '3'))

    # Currency settings
    USD_ARS_RATE = float(os.getenv('USD_ARS_RATE', '1000'))

    # UI Configuration
    WINDOW_WIDTH = 900
    WINDOW_HEIGHT = 700
    THEME = "dark-blue"

    # Output Configuration
    OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'output')

    @classmethod
    def validate(cls):
        """Validate that required settings are present."""
        if not cls.GEMINI_API_KEY or cls.GEMINI_API_KEY == 'your_api_key_here':
            raise ValueError(
                "GEMINI_API_KEY not configured. Please set it in the .env file."
            )

    @classmethod
    def ensure_output_dir(cls):
        """Ensure output directory exists."""
        os.makedirs(cls.OUTPUT_DIR, exist_ok=True)


settings = Settings()
