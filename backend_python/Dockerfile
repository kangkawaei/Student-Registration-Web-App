FROM python:3.12-slim

WORKDIR /app

# Copy requirements
COPY backend_python/requirements.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code
COPY backend_python/ .

# Expose port
EXPOSE 8000

# Run server
CMD ["python", "main.py"]
