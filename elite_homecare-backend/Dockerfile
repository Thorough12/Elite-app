# Use the official Python image
FROM python:3.13

# Set the working directory
WORKDIR /app

# Install system dependencies for GDAL and other tools
RUN apt-get update && apt-get install -y \
    gdal-bin \
    libgdal-dev \
    postgresql-client \
    pdftk \
    poppler-utils \
    && rm -rf /var/lib/apt/lists/*

    
# Copy only requirements first (to leverage Docker caching)
COPY requirements.txt /app/

# Install Python dependencies
RUN pip install --upgrade pip && pip install -r requirements.txt

# Copy the rest of the project (excluding local files using .dockerignore)
COPY . /app/

# Expose port for Django
EXPOSE 8080

# Default command to run the Django server
CMD ["gunicorn", "--bind", "0.0.0.0:8080", "config.wsgi:application"]

# Set environment variable for unbuffered output
ENV PYTHONUNBUFFERED=1

